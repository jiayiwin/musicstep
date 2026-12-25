// 真机体检：官方文档没写明的，全在真手机上量一遍，结果排成一页，截个图发回来就能看懂。
// 每量一步就存一次：万一把小游戏带崩了，重新打开还能看到断在哪一步。
import { audio, press, layout } from './view.js';
import { G, go, $ } from './state.js';
import { document, leaf } from './dom.js';
import { compose as lay, drop, tally } from './glass.js';
import { cost, scales, still, sheet, drain, gauge } from './bench.js';
import { text, wide, wrap, box, button, clear, settle, shown, hit } from './ui.js';
import { P, ears, awake, now, share, stay, size, disk, risky, rouse, hear, makeCanvas, blank, attempt, blends, remark, remarks, trouble, troubles } from './plat.js';
import { spent } from './host.js';
import { deaf } from './hand.js';
import { DAY } from './dress.js';
import { LEVELS } from './course.js';
import { pieceOf } from './piece.js';
import { act } from './play.js';
import { menu } from './screens.js';
import { given, distrust } from './ramp.js';
import { tank } from './tank.js';
import { stat, waiting, thin } from './notes.js';
import { VOICES } from './synth.js';
import { store } from './store.js';
import { REFS } from './refs.js';

// ---------- 盖在游戏上面的一整页 ----------
export const E = { on: false, asking: '', rows: null, review: null }; // 体检开着没有、正在问哪句、做完的那一页怎么再翻出来
const node = Object.assign(leaf(null), { hidden: true });
node.id = 'exam';
node.poke = (x, y) => {
  const b = hit(x, y);
  if (!b) return;
  audio.unlock();
  b.f();
};
document.body.append(node);
// 画一页。画布一直用同一张，窗口变了才换大小，照着最近那一页重画
let latest = null;
function paper(f) {
  latest = f;
  const c = (node.pic ??= makeCanvas());
  const [w, h] = [P.W, P.H].map(v => Math.round(v * P.dpr));
  if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
  const g = c.getContext('2d');
  g.setTransform(P.dpr, 0, 0, P.dpr, 0, 0);
  f(g);
  node.stain();
  return c;
}
hear('resize', () => E.on && latest && paper(latest));
const open = on => {
  E.on = on;
  node.hidden = !on;
  deaf.now = false;
};
export const seen = () => E.on && shown(); // 每一帧盖好以后叫一声：新的一页真的上了屏幕，才开始收点击
const leaveTo = f => () => {
  open(false);
  layout();
  f();
};
const home = leaveTo(() => go.title());
E.leave = home;
const third = leaveTo(() => go.open(LEVELS[2], { card: false, first: [] }));

// 做到一半不想测了：这次的不留
const quit = () => {
  keep = null;
  disk.removeItem(LAST);
  stay(false);
  home();
};

const LAST = 'duiwei.exam'; // 最近一次体检存在这里：{ build, rows, at 做到哪一步, out 切到后台去了, bad 当时报过的错 }，做完了 at 是空的
const read = () => {
  const d = attempt('读上次的体检', () => JSON.parse(disk.getItem(LAST)));
  return d?.build === BUILD && d.rows.length ? d : null; // 换了包就不算
};
let keep = null; // 正在做的那次怎么存。切出去、回来都要记：没做完是自己走开了，还是崩了，要分得清
let gone = false; // 现在在不在后台
hear('hide', () => ((gone = true), keep?.()));
hear('show', () => ((gone = false), keep?.()));
attempt('监听内存', () =>
  wx.onMemoryWarning(e => {
    remark(`内存告急 ${e?.level ?? ''}`);
    keep?.(); // 马上就存：接下来可能就被关掉了
    if (G.mode !== 'suite') attempt('扔掉用不着的音', thin); // 连播时一整卷的音都还要用
    attempt('收内存', () => wx.triggerGC()); // 官方说 iPhone 五秒里连着告急两次就会关掉小游戏
  }),
);
// 报过的错和内存告急。平时排在最后一页底下；做到一半被关掉的，下次打开靠它看出为什么
const why = () => [...troubles, ...remarks.filter(t => t.startsWith('内存告急'))].map(t => t.replace(/\s+/g, ' ').slice(0, 120)).join('；');
const frames = n => new Promise(ok => (function f() { n-- > 0 ? requestAnimationFrame(f) : ok(); })());
const sleep = ms => new Promise(ok => setTimeout(ok, ms));
const mean = a => a.reduce((s, x) => s + x, 0) / (a.length || 1);
const words = e => String(e?.message ?? e?.errMsg ?? e).slice(0, 60);
const round = (x, n = 1) => +x.toFixed(n);

// ---------- 画面对不对：分成 18×32 格，每格取平均色，和电脑上画的比。网点怎么落无所谓，少了影子、错了颜色都躲不过 ----------
export const SHOTS = { c3: [1, 2, 1], r1: [], f1: [1], sheet: null };
const NAME = { c3: '第三关', r1: '夜里那关', f1: '三声部', sheet: '海报' };
export function grid({ px, W, H }) {
  const [A, B] = [18, 32];
  const out = [];
  for (let j = 0; j < B; j++)
    for (let i = 0; i < A; i++) {
      const s = [0, 0, 0];
      const [x0, x1] = [Math.floor((i * W) / A), Math.floor(((i + 1) * W) / A)];
      const [y0, y1] = [Math.floor((j * H) / B), Math.floor(((j + 1) * H) / B)];
      for (let y = y0; y < y1; y++)
        for (let x = x0, k = (y * W + x0) * 4; x < x1; x++, k += 4) {
          s[0] += px[k];
          s[1] += px[k + 1];
          s[2] += px[k + 2];
        }
      for (const v of s) out.push(Math.round(v / ((x1 - x0) * (y1 - y0))));
    }
  return out;
}
// 平均差、最大差、差得多（超过 16）的有几处
export function differ(a, hex) {
  let [sum, top, far] = [0, 0, 0];
  a.forEach((v, i) => {
    const d = Math.abs(v - parseInt(hex.slice(i * 2, i * 2 + 2), 16));
    sum += d;
    if (d > top) top = d;
    if (d > 16) far++;
  });
  return [sum / a.length, top, far];
}

// 读回来的像素变回一张小画布。显卡读出来的上下是倒的
function picture({ px, W, H }, upside) {
  const c = makeCanvas();
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  const im = blank(x, W, H);
  for (let y = 0; y < H; y++) im.data.set(px.subarray(y * W * 4, (y + 1) * W * 4), (upside ? H - 1 - y : y) * W * 4);
  x.putImageData(im, 0, 0);
  return c;
}

// ---------- 报告那一页。rows 有几条画几条：[名字, 结果, 1 好 / -1 要处理 / 0 只是记下来] ----------
const CUTS = [400, 160, 130, 110, 95, 85, 75, 66, 58, 50, 44, 38];
function report(rows, wrong) {
  const css = DAY;
  const look = { ink: css.ink, sheet: css.paper };
  const from = {}; // 上一页用到多小的字，下一页接着往小找，不用从头试
  let made = null;
  // 排版：一条一行，长的折行，相邻两条短的并排，太长的截到 cut 个字。返回每条的位置和一共多高
  const plan = (g, size, cut) => {
    const col = (P.W - 32) / 2;
    const at = [];
    let y = size / 2;
    let half = -1; // 上一条短的在哪一行，右边还空着
    for (const [n, v, ok] of rows) {
      const lines = wrap(g, `${n}：${v.length > cut && n !== '手机' ? v.slice(0, cut) + '……' : v}`, size, P.W - 48, ok < 0); // 机型和微信版本不能截
      const short = lines.length === 1 && wide(g, lines[0], size, ok < 0) < col - 20;
      if (short && half >= 0) {
        at.push([ok, lines, col, half]);
        half = -1;
        continue;
      }
      at.push([ok, lines, 0, y]);
      half = short ? y : -1;
      y += lines.length * size * 1.36 + size * 0.34;
    }
    return [at, y - size / 2];
  };
  // doing = 正在做什么，做完了就不写；extra 在底下另画一块（提问用）；head = 做完以后标题下面写什么；again = 上次没做完的，请他重做
  return (doing, extra, head = '做完了，把这一页截图发回来', again = false) =>
    (made = paper(g => {
      clear('page');
      box(g, 0, 0, P.W, P.H, 0, css.paper);
      text(g, '真机体检', 18, P.top + 12, { size: 20, color: css.ink });
      if (doing) button(g, 'page', 112, P.top - 4, 74, 32, '不测了', quit, { ...look, size: 13 });
      const say = doing ?? head;
      let fit = 12;
      while (fit > 9 && wide(g, say, fit, false) > P.W - 34) fit -= 0.5; // 这一行不折，窄屏上写小一点
      text(g, say, 18, P.top + 41, { size: fit, bold: false, color: css.ink });
      const top = Math.max(P.under, P.top + 49) + 6;
      const room = P.H - P.foot - top - (extra ? 206 : doing ? 14 : 88);
      const pics = !doing && wrong.length > 0;
      const pw = Math.min(72, (P.W - 66) / 4);
      const kind = extra ? 'ask' : doing ? 'doing' : 'done';
      let size = from[kind] ?? 13;
      let cut = CUTS[0];
      while (size > 8.5 && plan(g, size, cut)[1] > room - (pics ? pw * 1.7 + 8 : 0)) size -= 0.5;
      for (cut of CUTS) if (plan(g, size, cut)[1] <= room) break; // 字不能再小了，就把长的截短，底下的几条不能被挤没
      from[kind] = size;
      const [at, used] = plan(g, size, cut);
      for (const [ok, lines, dx, dy] of at) {
        const y = top + dy;
        if (dy + (lines.length - 0.5) * size * 1.36 > room + 6) break; // 答题的时候放不下的先不画，最后一页都有
        if (ok > 0) {
          g.beginPath();
          g.arc(dx + 20, y, 3.4, 0, Math.PI * 2);
          g.fillStyle = css.b;
          g.fill();
        } else if (ok < 0) box(g, dx + 15.5, y - 4.5, 9, 9, 0, css.a);
        lines.forEach((s, i) => text(g, s, dx + 32, y + i * size * 1.36, { size, bold: ok < 0, color: css.ink }));
      }
      extra?.(g);
      const h = Math.min(pw * 1.7, room - used - 8); // 剩多少地方画多大，太小就不画
      if (pics && h > 36) {
        wrong.forEach((c, i) => g.drawImage(c, 18 + i * (h / 1.7 + 10), top + room - h, h / 1.7, h));
      }
      if (doing) return;
      const b = P.H - P.foot - 58;
      text(g, again ? '先截下这一页，再点「重做一遍」' : '再点「看第三关」截一张棋盘，一起发回来', P.W / 2, b - 14, { size: 12, bold: false, color: css.ink, align: 'center' });
      const w = (P.W - 52) / 3;
      button(g, 'page', 16, b, w, 46, '发给自己', () => share(made), { ...look, big: true });
      again ? button(g, 'page', 26 + w, b, w, 46, '重做一遍', start, look) : button(g, 'page', 26 + w, b, w, 46, '看第三关', third, look);
      button(g, 'page', 36 + w * 2, b, w, 46, '回标题', home, look);
    }));
}
// 上次体检留下的：做到一半断掉的，或者做完没来得及截图的
export { still, sheet, cost };
function kept() {
  const last = read();
  if (!last) return null;
  if (!last.at) return report(last.rows, []);
  const show = report(last.bad ? [...last.rows, ['当时报过', last.bad, -1]] : last.rows, []);
  return () => show(null, null, `上次到「${last.at}」${last.out ? '切出去了' : '就断了'}，没做完`, true);
}

const BACK = '退出去再回来';
// 从菜单里进来：有做过的就先翻出来看，没有就开始做
export function start() {
  menu(false);
  open(true);
  examine().catch(e => E.on && trouble('体检', e)); // 半路走开的不算出错
}
export function look() {
  menu(false);
  open(true);
  (E.review ?? kept() ?? start)();
}
export const done = () => !!E.review || !!read();
async function examine() {
  const { gl } = press;
  const rows = [];
  const wrong = []; // 和电脑对不上的画面，附在报告底下
  const page = report(rows, wrong);
  const cut = read(); // 上次没做完的，下面马上就要盖掉它，先记住断在哪
  let at = ''; // 做到哪一步
  const left = []; // 机器自己量的时候切出去过，那几步的数不算
  gone = false; // 刚点了按钮，人肯定在。有的手机可能只报切出去、不报回来
  const save = () => {
    if (!E.on) return; // 已经走开了
    if (gone && at && !E.asking && !left.includes(at)) left.push(at);
    disk.setItem(LAST, JSON.stringify({ build: BUILD, rows, at, out: gone, bad: why() }));
  };
  keep = () => at && save();
  const show = (doing, extra) => {
    if (!E.on) return;
    save();
    page(doing, extra);
  };
  const put = (n, v, ok = 0) => (rows.push([n, v, ok]), save()); // 量出一条存一条
  const step = async (name, f) => {
    if (!E.on) throw Error('中途离开了');
    at = name;
    E.asking = '';
    show(`正在测：${name}……`);
    await frames(2);
    try {
      await f();
    } catch (e) {
      put(name, '没测成，' + words(e), -1);
    }
  };
  const ask = (name, q, answers) =>
    new Promise(ok => {
      at = name;
      E.asking = q;
      show('还有几个问题要你回答', g => {
        const y = P.H - P.foot - 196;
        box(g, 12, y, P.W - 24, 184, 4, css.ink);
        const size = wrap(g, q, 17, P.W - 64).length > 3 ? 15 : 17;
        wrap(g, q, size, P.W - 64).forEach((l, i) => text(g, l, 32, y + 34 + i * (size + 9), { size, color: css.paper }));
        const w = (P.W - 64 - (answers.length - 1) * 10) / answers.length;
        answers.forEach((a, i) => button(g, 'page', 32 + i * (w + 10), y + 114, w, 50, a, () => ok(a), { ink: css.paper, sheet: css.ink, big: true, size: 16 }));
      });
    });
  const css = DAY;
  stay(true);

  await step('手机', async () => {
    const d = (wx.getDeviceInfo ?? wx.getSystemInfoSync)();
    const a = (wx.getAppBaseInfo ?? wx.getSystemInfoSync)();
    const power = await new Promise(ok => {
      setTimeout(ok, 600);
      attempt('读电量', () => wx.getBatteryInfo({ success: ok, fail: () => ok() }));
    });
    const model = String(d.model ?? '');
    const more = [
      d.memorySize > 0 && `内存 ${round(d.memorySize / 1024)} GB`,
      d.cpuType,
      d.benchmarkLevel > 0 && `性能分 ${d.benchmarkLevel}`,
      power?.isLowPowerModeEnabled && '开着省电模式，帧数可能被压低',
      a.enableDebug && '开着调试',
    ].filter(Boolean);
    put('手机', [`${model.toLowerCase().includes(String(d.brand).toLowerCase()) ? '' : `${d.brand ?? ''} `}${model}`, d.system ?? '', `微信 ${a.version}`, `基础库 ${a.SDKVersion}`, ...more].join('，'));
    if (cut?.at) put('上次体检', `到「${cut.at}」${cut.out ? '时切到后台，没再回来' : '就断了'}${cut.bad ? `；当时报过：${cut.bad}` : ''}`, cut.out && cut.at !== BACK && !cut.bad ? 0 : -1);
    const s = size();
    const moved = s.windowWidth !== P.W || s.windowHeight !== P.H; // 刚启动时读到的不一定准
    put('屏幕', `${P.W}×${P.H}，${round(P.ratio, 2)} 倍${moved ? `，现在变成 ${s.windowWidth}×${s.windowHeight}` : ''}；编号 ${BUILD}；胶囊 ${Math.round(P.top)}～${Math.round(P.under - 8)}，底边留 ${Math.round(P.foot)}；画成 ${round(P.dpr, 2)} 倍`, moved ? -1 : 0);
    put('启动', `从第一行代码到标题画出来 ${tally.boot} 毫秒，开场量显卡一帧 ${round(gauge.ms)} 毫秒`, tally.boot < 2500 ? 1 : -1);
    const t = now();
    for (let i = 0; i < 3; i++) VOICES.celesta(48000, 72 + i);
    const ms = (now() - t) / 3;
    const hot = GameGlobal.isIOSHighPerformanceMode;
    put('脚本', `现算一个音 ${Math.round(ms)} 毫秒${hot === undefined ? '' : hot ? '，高性能模式开着' : '，高性能模式没开'}`);
    disk.setItem('probe', 'ok');
    const back = disk.getItem('probe') === 'ok';
    disk.removeItem('probe');
    const t1 = now();
    for (let i = 0; i < 4; i++) pieceOf(LEVELS[2], [0, 1, 2, 1, 3, 2]);
    put('存档', `一共 ${LEVELS.length} 关，过了 ${Object.keys(store.data.solved).length} 关，存档${back ? '读得回来' : '读不回来'}，排一首曲子 ${round((now() - t1) / 4)} 毫秒`, back ? 1 : -1);
  });

  await step('二维画布', () => {
    const c = makeCanvas();
    c.width = c.height = 8;
    const x = c.getContext('2d');
    const lack = ['roundRect', 'setLineDash', 'createImageData'].filter(k => typeof x[k] !== 'function');
    // 大画布：在最远的角上点一笔，再读回来。游戏自己最高只开到 2900 多，不往上试：官方说开得太大，有的安卓会闪退
    const far = [2048, 3000].filter(n =>
      attempt('大画布', () => {
        const b = makeCanvas();
        b.width = Math.min(n, 1500);
        b.height = n;
        const q = b.getContext('2d');
        q.fillStyle = 'rgb(255,0,0)';
        q.fillRect(b.width - 2, n - 2, 2, 2);
        const ok = q.getImageData(b.width - 1, n - 1, 1, 1).data[0] > 200;
        drop(b);
        return ok;
      }, false),
    );
    put('二维画布', `叠印用 ${blends[0] ?? '哪种都不行'}（能用的：${blends.join('、') || '无'}）；缺 ${lack.join('、') || '无'}；画布高到 ${far[far.length - 1] ?? '不到 2048'}`, blends.length && far.length ? 1 : -1);
  });

  await step('写字', () => {
    const w = writing();
    put('写字', `粗体${w.bold ? '有效' : '没效果'}，上下偏 ${w.off} 像素（40 号字），小数字号${w.fine ? '有效' : '会取整'}，圆边${w.smooth ? '平滑' : '有毛边'}${w.whole ? '' : '，整圆画不全'}`, w.bold && Math.abs(w.off) <= 5 && w.fine && w.smooth && w.whole ? 1 : -1);
  });

  await step('显卡', () => {
    const p = gl.getShaderPrecisionFormat?.(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    const early = gl.getError(); // 从开场到现在出过的错，先读出来
    const real = attempt('问显卡型号', () => gl.getExtension('WEBGL_debug_renderer_info') && gl.getParameter(37446)); // UNMASKED_RENDERER_WEBGL
    gl.getError(); // 不给问型号的手机会记一笔错，不算数
    put('显卡', `${real || gl.getParameter(gl.RENDERER)}；贴图上限 ${gl.getParameter(gl.MAX_TEXTURE_SIZE)}，精度 ${p?.precision ?? '没给'}${early ? `；开场报错 ${early}` : ''}`, early || p?.precision < 23 ? -1 : p ? 1 : 0);
  });

  await step('画面', async () => {
    const out = [];
    let ok = 1;
    for (const id in SHOTS) {
      const t = now();
      let shot = null;
      try {
        shot = id === 'sheet' ? sheet() : still(id, SHOTS[id]);
      } catch (e) {
        out.push(`${NAME[id]} 没画成，${words(e)}`); // 一幅画不出来，别的照样比
        ok = -1;
        continue;
      }
      const [avg, top, far] = differ(grid(shot), REFS[id]);
      out.push(`${NAME[id]} 平均差 ${round(avg)}、最大 ${top}${far ? `、差得多的 ${far} 处` : ''}（${now() - t} 毫秒）`);
      if (avg > 2.5 || top > 24 || far > 2) {
        ok = -1;
        attempt('附上画面', () => wrong.push(picture(shot, id !== 'sheet')));
      }
      await frames(1);
    }
    const e = gl.getError();
    if (e) ok = -1;
    put('画面和电脑比', out.join('；') + (e ? `；显卡报错 ${e}` : ''), ok);
  });

  await step('快慢', async () => {
    const ms = [];
    for (const d of scales()) {
      ms.push([d, cost(d, 5)]);
      await frames(1);
    }
    put('画一帧', ms.map(([d, t]) => `${round(d, 2)} 倍 ${round(t)} 毫秒`).join('，'), ms.find(([d]) => d === P.dpr)?.[1] < 16 ? 1 : -1);
    // 界面重画、重传各要多久
    const t0 = now();
    for (let i = 0; i < 3; i++) (page('正在测：快慢……'), lay(press, false), drain());
    put('整屏界面', `重画加重传 ${round((now() - t0) / 3)} 毫秒`);
    // 真的玩起来：第三关自己走三秒，再翻两秒海报墙。这几秒碰屏幕不算，也不动玩家的存档
    const book = JSON.stringify(store.data);
    const keys = [0, 1, 2, 3, 3, 0, 2, 0, 2, 0];
    const watch = async (ms, each) => {
      const gaps = [];
      Object.assign(spent, { js: 0, frames: 0 });
      const from = now();
      let was = from;
      while (now() - from < ms) {
        each(now() - from);
        await frames(1);
        gaps.push(now() - was);
        was = now();
      }
      const slow = gaps.filter(d => d > 25).length;
      const fps = 1000 / mean([...gaps].sort((a, b) => a - b).slice(0, -1)); // 去掉最慢的那一帧，偶然卡一下不算
      return [`平均每秒 ${Math.round(fps)} 帧，${gaps.length} 帧里慢的有 ${slow} 帧，最慢 ${Math.max(...gaps)} 毫秒，脚本每帧 ${round(spent.js / spent.frames)} 毫秒`, fps > 50 && slow < gaps.length * 0.12 ? 1 : -1];
    };
    const settled = async mode => {
      const stop = now() + 4000;
      while ((G.mode !== mode || G.busy) && now() < stop) await frames(1);
    };
    try {
      node.hidden = true;
      deaf.now = true;
      go.open(LEVELS[2], { card: false, first: [] });
      await frames(3);
      await settled('play');
      let i = 0;
      let next = 0;
      const ran = await watch(3200, t => {
        if (t < next) return;
        act(keys[i++ % keys.length]);
        next += 330;
      });
      audio.quiet();
      go.wall();
      await frames(3);
      await settled('wall');
      await sleep(900); // 让它把看得见的先印完
      const flip = await watch(2200, t => ($('wall').scrollTop = 1400 * Math.sin((t / 2200) * Math.PI)));
      put('连着走三秒', ...ran);
      put('翻海报墙', ...flip);
    } finally {
      store.data = JSON.parse(book);
      store.save(true);
      audio.quiet();
      node.hidden = false;
      deaf.now = false;
    }
  });

  // 声音分三步，一步一存：探头、混响要是把手机带崩了，前面量好的还在，也看得出断在哪
  let runs = false; // 声卡的时钟真的在走
  await step('声音', async () => {
    const c = ears();
    if (!c) return put('声音', '声卡没开起来', -1);
    rouse(c);
    for (let i = 0; i < 90 && (waiting() || !awake(c)); i++) await sleep(50);
    const a = c.currentTime;
    const seen = new Set();
    const from = now();
    while (now() - from < 500) {
      await frames(1);
      seen.add(c.currentTime);
    }
    const moved = c.currentTime - a;
    runs = moved > 0.2;
    put('声卡', `${c.sampleRate} Hz，状态 ${c.state ?? '没写'}，时钟半秒走了 ${round(moved, 2)} 秒、跳 ${seen.size} 次`, runs ? 1 : -1);
    const extra = ['createStereoPanner', 'createConvolver', 'createDynamicsCompressor', 'createDelay', 'createBiquadFilter', 'createPeriodicWave', 'createAnalyser'].filter(k => typeof c[k] !== 'function');
    const got = stat.ms.length;
    put('音色', `解开 ${got} 个，每个 ${round(mean(stat.ms), 0)} 毫秒，解不开 ${stat.bad} 个，还剩 ${waiting()} 个；开头空白 ${[...stat.lead].join('、')}；缺 ${extra.map(k => k.slice(6)).join('、') || '无'}`, got && !stat.bad && !waiting() ? 1 : -1);
  });
  if (ears()) {
    let can = { reads: false, sides: true };
    await step('渐变', async () => {
      const has = given(ears().createGain().gain); // 不问信不信得过：做第二遍也要照样重验、照样标红
      if (!runs) return put('渐变', '声卡没走，没法验');
      can = await basics(ears(), has);
      const { reads, dead } = can;
      if (dead.length) distrust();
      put('渐变', !has ? '手机没给，自己算' : !reads ? '自带，没验成：探头读不出数' : dead.length ? `自带，但 ${dead.join('、')} 不管用，改成自己算` : '自带，都管用', dead.length ? -1 : has && reads ? 1 : 0);
    });
    await step('混响', async () => {
      const r = await reverb(ears(), can);
      put('混响', r.text, r.ok);
    });
  }
  if (!E.on) return;
  if (left.length) put('中途切出去过', `正在量${left.map(t => `「${t}」`).join('')}，这几步的数不算，要再做一遍`, -1);

  // ---------- 要人来答的 ----------
  const tune = () => {
    if (ears()) rouse(ears());
    audio.step([{ voice: 0, midi: 60 }]);
    setTimeout(() => audio.step([{ voice: 0, midi: 64 }]), 350);
    setTimeout(() => audio.step([{ voice: 0, midi: 67 }, { voice: 1, midi: 48 }]), 700);
  };
  const heard = async (name, q) => {
    for (;;) {
      tune();
      const a = await ask(name, q, ['听到了', '没有', '再放一遍']);
      if (a !== '再放一遍') return a;
    }
  };
  const eye = await ask('看着', '刚才棋子自己走了三秒，画面看着怎么样？', ['顺', '有点卡', '会闪', '花屏']);
  put('看着', eye, eye === '顺' ? 1 : -1);
  let one = await heard('琴声', '刚才放了三下琴声，听到了吗？');
  if (one === '没有') one = await heard('琴声', '先关掉静音，把音量调到一半以上，再点「再放一遍」。听到了吗？');
  put('琴声', one, one === '听到了' ? 1 : -1);
  const sings = one === '听到了';
  if (sings) {
    const how = await ask('音质', '声音正常吗？有没有爆音、断断续续、发闷？', ['正常', '有杂音', '断续', '发闷']);
    put('音质', how, how === '正常' ? 1 : -1);
    for (let n = 0; ; ) {
      const said = ask('按下到出声', n ? '再点几下「点我」听听：手一碰就响，还是慢半拍？' : '点几下「点我」：手一碰就响，还是慢半拍？', ['点我', '马上就响', '慢半拍']);
      if (n) settle();
      const a = await said;
      if (a !== '点我') {
        put('按下到出声', n ? a : `${a}（没点过「点我」）`, a !== '马上就响' ? -1 : n ? 1 : 0);
        break;
      }
      audio.step([{ voice: 0, midi: [60, 64, 67, 64][n++ % 4] }]);
    }
  }
  // 退到桌面再回来：声音和画面最容易在这里断
  const trips = tally.trips ?? 0;
  if ((await ask(BACK, '回到手机桌面，数三下，再打开微信，回到这个小游戏（没看见就在微信首页往下拉）。回来了就点「回来了」。', ['回来了', '不试了'])) === '回来了') {
    const c = ears();
    const out = (tally.trips ?? 0) - trips;
    const t = c?.currentTime;
    await sleep(500);
    const ran = c ? c.currentTime - t : 0;
    const lost = gl.isContextLost?.();
    const e = gl.getError();
    const yet = sings ? await heard(BACK, '再放一遍琴声，还听得到吗？') : '';
    const said = [
      out ? `出去过 ${out} 次` : '没收到出去和回来的通知',
      yet && (yet === '听到了' ? '声音还在' : '没声音了'),
      c && `声卡 ${c.state ?? '没写状态'}，时钟半秒走 ${round(ran, 2)} 秒`,
      lost && '显卡里的东西丢了',
      e && `显卡报错 ${e}`,
    ];
    put(BACK, said.filter(Boolean).join('，'), yet === '没有' || lost || e ? -1 : out ? 1 : 0);
  } else put(BACK, '没试');
  if (sings && /iOS|iPhone/i.test(rows[0][1])) {
    let mute = '没试';
    if ((await ask('静音时', '把手机调成静音：有拨键就拨，没有就下拉控制中心点铃铛。调好了再点「好了」。', ['好了', '不会调'])) === '好了') {
      mute = await heard('静音时', '静音开着，现在听得到吗？');
      if (mute === '没有') {
        // 官方说这个设置暂时管不到这套声音接口，以后会支持。试试现在行不行
        attempt('静音也放', () => wx.setInnerAudioOption({ obeyMuteSwitch: false, success() {}, fail: e => remark('静音也放', e) }));
        mute = (await heard('静音时', '换了个设置，再放一遍，这回听得到吗？')) === '听到了' ? '没有声音，换个设置就有' : '没有声音，换设置也没用';
      }
    }
    put('静音时', mute);
  }
  if (troubles.length) put('出过的错', troubles.map(t => t.replace(/\s+/g, ' ').slice(0, 160)).join('；'), -1);
  if (remarks.length) put('退了一步的', remarks.join('；'));
  stay(false);
  console.log('体检 ' + JSON.stringify(rows));
  at = '';
  E.asking = '';
  E.rows = rows;
  E.review = () => (left.length ? page(null, null, '量到一半切出去过，请再做一遍', true) : page()); // 回了标题还能再翻出来
  if (!E.on) return;
  save();
  E.review();
}

// 写几个字、画一个圆，读回像素看：粗体有没有变粗、居中偏多少、小数字号认不认、圆边平不平滑、整圆画没画全
function writing() {
  const [W, H] = [120, 80];
  const c = makeCanvas();
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  const ink = f => {
    x.fillStyle = 'rgb(255,255,255)';
    x.fillRect(0, 0, W, H);
    f();
    const { data } = x.getImageData(0, 0, W, H);
    let [sum, gray, top, bottom] = [0, 0, H, 0];
    for (let i = 0; i < W * H; i++) {
      const v = 255 - data[i * 4];
      sum += v;
      if (v > 30 && v < 225) gray++;
      if (v > 100) {
        const y = Math.floor(i / W);
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
    return { sum: sum / 255, gray, off: (top + bottom + 1) / 2 - H / 2 };
  };
  const word = bold => ink(() => text(x, '口国', 10, H / 2, { size: 40, bold, color: 'rgb(0,0,0)' }));
  const thin = word(false);
  const dot = ink(() => {
    x.fillStyle = 'rgb(0,0,0)';
    x.beginPath();
    x.arc(W / 2, H / 2, 20, 0, Math.PI * 2);
    x.fill();
  });
  const [a, b, d] = [11, 11.5, 12].map(n => wide(x, '对位一个人的二重奏啊', n, false));
  return { bold: word(true).sum > thin.sum * 1.06, off: round(thin.off), fine: b > a + 1 && b < d - 1, smooth: dot.gray > 20, whole: Math.abs(dot.sum / (Math.PI * 400) - 1) < 0.04 };
}

// ---------- 声音里官方没写明的事 ----------
const faint = c => {
  const g = c.createGain();
  g.gain.value = 0.25;
  g.connect(c.destination);
  return g;
};
// 一个探头：接上去，随时问它现在多响（分贝）。官方的例子只写了读字节的那种；字节一格是 1/128，往下取整，差一格以内当没声音
function probe(c, out) {
  const ear = c.createAnalyser();
  ear.fftSize = 2048;
  ear.connect(out);
  const float = typeof ear.getFloatTimeDomainData === 'function';
  const data = float ? new Float32Array(2048) : new Uint8Array(2048);
  const loud = () => {
    float ? ear.getFloatTimeDomainData(data) : ear.getByteTimeDomainData(data);
    let e = 0;
    for (const v of data) e += (float ? v : Math.abs(v - 128) < 2 ? 0 : (v - 128) / 128) ** 2;
    return Math.round(10 * Math.log10(e / data.length + 1e-9));
  };
  return { ear, loud, float };
}
// 一小段噪声，side = 左右各多响
function hiss(c, sec, side) {
  const n = Math.round(c.sampleRate * sec);
  const b = c.createBuffer(2, n, c.sampleRate);
  side.forEach((v, k) => {
    const w = Float32Array.from({ length: n }, (_, i) => Math.sin(i * 12.9898 + k) * Math.sin(i * 0.31) * (1 - i / n) * v);
    typeof b.copyToChannel === 'function' ? b.copyToChannel(w, k, 0) : b.getChannelData(k).set(w);
  });
  const s = c.createBufferSource();
  s.buffer = b;
  return s;
}
// 游戏用到的四种渐变，各关一次音量，t + 0.2 秒以前要关严；关不严的就听得见。官方文档一种都没写。
// 留得这么宽，是因为有的声卡一次算四五十毫秒，读到的时钟会落后一截
const SHUT = {
  setValueAtTime: (g, t) => g.setValueAtTime(0, t),
  exponentialRampToValueAtTime: (g, t) => (g.setValueAtTime(1, t), g.exponentialRampToValueAtTime(1e-4, t + 0.02)),
  setTargetAtTime: (g, t) => g.setTargetAtTime(0, t, 0.002),
  cancelScheduledValues: (g, t) => ((g.value = 0), g.setValueAtTime(1, t + 0.21), g.cancelScheduledValues(t + 0.1)),
};
// 三件事一次量完：探头读不读得出数、左右声道分不分得开、哪几种渐变不管用
async function basics(c, has) {
  const out = faint(c);
  const s = hiss(c, 0.25, [0.2, 0]); // 只有左边有声
  const split = c.createChannelSplitter(2);
  s.connect(split);
  const left = probe(c, out);
  const right = probe(c, out);
  split.connect(left.ear, 0);
  split.connect(right.ear, 1);
  const ways = has ? Object.keys(SHUT) : [];
  const all = [left, right];
  const t = c.currentTime;
  for (const k of ways) {
    const g = c.createGain();
    const p = probe(c, out);
    s.connect(g);
    g.connect(p.ear);
    SHUT[k](g.gain, t);
    all.push(p);
  }
  s.start(t + 0.2);
  const top = all.map(() => -90);
  const stop = now() + 2000;
  while (c.currentTime < t + 0.5 && now() < stop) {
    await frames(1);
    all.forEach((p, i) => (top[i] = Math.max(top[i], p.loud())));
  }
  out.disconnect();
  return { reads: top[0] > -60, sides: top[1] < -60, dead: ways.filter((_, i) => top[i + 2] > -60) };
}
// 往混响里丢一声短噪声，隔一会儿听一次还剩多响。官方没说延时线能不能首尾相接，这里量出来
async function reverb(c, { reads, sides }) {
  if (!risky('loop')) return { text: '上次刚接上混响就闪退了（也可能是别的原因），这次没接', ok: -1 };
  if (!reads) return { text: '探头读不出数，量不了', ok: 0 };
  const out = faint(c);
  const room = tank(c);
  const { ear, loud, float } = probe(c, out);
  const s = hiss(c, 0.04, [0.8, 0.8]);
  s.connect(room.input);
  room.output.connect(ear);
  const t = c.currentTime + 0.05;
  s.start(t);
  const db = [];
  for (const at of [0.2, 0.8, 1.6, 2.4]) {
    const stop = now() + at * 1000 + 1500;
    let v = -90;
    do {
      await frames(1);
      v = loud(); // 每一帧都读，留最后一次：有的探头给的可能是上一回的数
    } while (c.currentTime < t + at && now() < stop);
    db.push(v);
  }
  out.disconnect();
  for (const n of room.all) n.disconnect();
  const ok = db[0] > -75 && db[1] < db[0] && db[3] < db[0] - 20;
  return { text: `四个时刻的响度 ${db.join('、')} 分贝${float ? '' : '（读的字节，太轻的算没有）'}${ok ? '，越来越轻，正常' : ''}${sides ? '' : '；左右声道分不开，混响只在一边'}`, ok: ok && sides ? 1 : -1 };
}
