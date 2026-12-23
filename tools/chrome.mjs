// 无依赖的 Chrome 驱动：自带静态服务，用调试协议开页面、按键、截图。
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, mkdtempSync, rmSync, existsSync, writeFileSync } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const EXE = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find(p => p && existsSync(p));
const MIME = {
  '.html': 'text/html;charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
};
export function serve(root = ROOT) {
  return new Promise(res => {
    const s = createServer((q, r) => {
      const p = join(root, decodeURIComponent(q.url.split('?')[0]));
      let b;
      try {
        b = readFileSync(p);
      } catch {
        r.writeHead(404);
        return r.end();
      }
      r.writeHead(200, { 'content-type': MIME[extname(p)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
      r.end(b);
    }).listen(0, '127.0.0.1', () => res({ url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() }));
  });
}
export async function launch({ w = 1280, h = 800, dpr = 1, args = [], gpu = true } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'duiwei-'));
  const p = spawn(
    EXE,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${dir}`,
      `--window-size=${w},${h}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--hide-scrollbars',
      '--mute-audio',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
      '--disable-background-timer-throttling',
      '--disable-features=CalculateNativeWinOcclusion',
      '--autoplay-policy=no-user-gesture-required',
      ...(gpu
        ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu']
        : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']),
      ...args,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
  const limit = setTimeout(
    () => {
      console.error('超过总时限，强制收尾');
      try {
        p.kill();
      } catch {}
      process.exit(2);
    },
    Number(process.env.LIMIT ?? 75) * 1000,
  );
  limit.unref?.();
  const ws = await new Promise((res, rej) => {
    let b = '';
    p.stderr.on('data', d => {
      b += d;
      const m = b.match(/ws:\/\/\S+/);
      if (m) res(m[0]);
    });
    p.on('exit', () => rej(Error('Chrome 没起来 ' + b.slice(-300))));
    setTimeout(() => rej(Error('Chrome 启动超时')), 15000).unref();
  });
  const sock = new WebSocket(ws);
  await new Promise(r => (sock.onopen = r));
  let id = 0;
  const wait = new Map();
  const subs = [];
  sock.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id) {
      const [r, j] = wait.get(d.id);
      wait.delete(d.id);
      d.error ? j(Error(d.error.message)) : r(d.result);
    } else subs.forEach(f => f(d));
  };
  const send = (method, params = {}, sessionId) =>
    new Promise((r, j) => {
      if (sock.readyState !== 1) {
        j(Error('浏览器已断开'));
        return;
      }
      wait.set(++id, [r, j]);
      sock.send(JSON.stringify({ id, method, params, ...(sessionId && { sessionId }) }));
    });
  sock.onclose = () => {
    for (const [, j] of wait.values()) j(Error('浏览器已断开'));
    wait.clear();
  };
  const close = async () => {
    clearTimeout(limit);
    try {
      await Promise.race([send('Browser.close'), new Promise(r => setTimeout(r, 1500))]);
    } catch {}
    if (p.exitCode === null) {
      await new Promise(r => {
        p.on('exit', r);
        setTimeout(() => {
          p.kill();
          r();
        }, 2000);
      });
    }
    for (let i = 0; i < 5; i++)
      try {
        rmSync(dir, { recursive: true, force: true });
        break;
      } catch {
        await new Promise(r => setTimeout(r, 200));
      }
  };
  // 系统可能关着动画（比如连着远程桌面），测试不跟着它变：没说就当开着
  const LIVELY = [{ name: 'prefers-reduced-motion', value: 'no-preference' }];
  async function page(url, { w: W = w, h: H = h, dpr: D = dpr, mobile = false, media = LIVELY, before = '' } = {}) {
    const { browserContextId } = await send('Target.createBrowserContext');
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true, browserContextId });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, a) => send(m, a, sessionId);
    const logs = [];
    subs.push(d => {
      if (d.sessionId !== sessionId) return;
      if (d.method === 'Runtime.consoleAPICalled')
        logs.push(`${d.params.type}: ${d.params.args.map(a => a.value ?? a.description ?? '').join(' ')}`);
      if (d.method === 'Runtime.exceptionThrown')
        logs.push('异常: ' + (d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text));
      if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error' && !d.params.entry.url?.endsWith('.ico'))
        logs.push('日志: ' + d.params.entry.text + ' ' + (d.params.entry.url ?? ''));
    });
    await Promise.all([S('Page.enable'), S('Runtime.enable'), S('Log.enable')]);
    const size = (W, H, D = 1, mobile = false) =>
      S('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: D, mobile });
    await size(W, H, D, mobile);
    if (mobile) await S('Emulation.setTouchEmulationEnabled', { enabled: true });
    await S('Emulation.setEmulatedMedia', { features: media });
    if (before) await S('Page.addScriptToEvaluateOnNewDocument', { source: before });
    await S('Page.navigate', { url });
    const ev = async e => {
      const r = await S('Runtime.evaluate', {
        expression: e,
        awaitPromise: true,
        returnByValue: true,
        userGesture: true,
      });
      if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    };
    // 页面开得多的时候，无头浏览器偶尔会忘了给某一页发帧，画面就停在那儿。截一个像素能把它叫醒
    const wake = () =>
      S('Page.captureScreenshot', { format: 'jpeg', quality: 1, clip: { x: 0, y: 0, width: 1, height: 1, scale: 1 } });
    const until = async (e, ms = 15000) => {
      const t = Date.now();
      let poke = t + 700;
      for (;;) {
        if (Date.now() > poke) {
          await wake().catch(() => {});
          poke = Date.now() + 700;
        }
        try {
          const v = await ev(e);
          if (v) return v;
        } catch {}
        if (Date.now() - t > ms) throw Error('等不到：' + e + '\n' + logs.slice(-5).join('\n'));
        await new Promise(r => setTimeout(r, 40));
      }
    };
    const K = { ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, ArrowLeft: 37, Enter: 13, Escape: 27, Space: 32, Tab: 9 };
    const key = async (k, mod = 0) => {
      const code = K[k] ?? k.toUpperCase().charCodeAt(0);
      const c = {
        key: k === 'Space' ? ' ' : k,
        code: K[k] ? k : 'Key' + k.toUpperCase(),
        windowsVirtualKeyCode: code,
        modifiers: mod,
      };
      await S('Input.dispatchKeyEvent', {
        type: 'keyDown',
        ...c,
        ...(k === 'Enter' && { text: '\r' }),
        ...(k === 'Space' && { text: ' ' }),
      });
      await S('Input.dispatchKeyEvent', { type: 'keyUp', ...c });
    };
    const shot = async (file, clip) => {
      const { data } = await S('Page.captureScreenshot', {
        format: 'png',
        ...(clip && { clip: { ...clip, scale: 1 } }),
      });
      writeFileSync(file, Buffer.from(data, 'base64'));
      return file;
    };
    // 点坐标，或者点某个元素的正中
    const click = async (x, y) => {
      if (typeof x === 'string')
        [x, y] = await ev(
          `(r=>[r.x+r.width/2,r.y+r.height/2])(document.querySelector(${JSON.stringify(x)}).getBoundingClientRect())`,
        );
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased'])
        await S('Input.dispatchMouseEvent', {
          type,
          x,
          y,
          button: type === 'mouseMoved' ? 'none' : 'left',
          clickCount: 1,
        });
    };
    const swipe = async (x, y, dx, dy) => {
      await S('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      for (let i = 1; i <= 4; i++)
        await S('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x: x + (dx * i) / 4, y: y + (dy * i) / 4 }],
        });
      await S('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    return {
      S,
      ev,
      until,
      key,
      shot,
      click,
      swipe,
      size,
      logs,
      sleep: ms => new Promise(r => setTimeout(r, ms)),
      close: () => send('Target.disposeBrowserContext', { browserContextId }),
    };
  }
  return { page, close };
}
// 命令行：node tools/chrome.mjs <路径或网址> <输出.png> [宽x高] [dpr] [等待表达式]
if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) === join(process.argv[1]).replace(/^([a-z]):/, (m, d) => d.toUpperCase() + ':')
) {
  const [, , urls, out, size = '1280x800', dpr = '1', cond = "document.title.startsWith('ready')"] = process.argv;
  const [w, h] = size.split('x').map(Number);
  const s = await serve();
  const b = await launch({ w, h, dpr: +dpr });
  try {
    await Promise.all(
      urls.split(',').map(async (u, i) => {
        const p = await b.page(u.startsWith('http') ? u : s.url + u);
        const f = urls.includes(',') ? out.replace('.png', `.${i}.png`) : out;
        try {
          await p.until(cond, 12000);
        } catch (e) {
          console.log(String(e.message).slice(0, 1500));
        }
        await p.shot(f);
        console.log(f, await p.ev('document.title'), p.logs.slice(0, 6).join('\n'));
      }),
    );
  } finally {
    await b.close();
    s.close();
  }
}
