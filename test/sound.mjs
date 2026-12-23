// 声音回归测试：解锁、静音、滑块、踏板持续音、切后台恢复。
// 几个页面同时抢声卡要等两秒，所以一个接一个跑，约二十秒。node test/sound.mjs
import { serve, launch } from '../tools/chrome.mjs';

const must = (good, why) => {
  if (!good) throw Error(why);
};
const q = JSON.stringify;
const ready = mode => `DW.G.mode===${q(mode)}&&!DW.G.busy`;
const PHONE = { w: 390, h: 844, dpr: 2, mobile: true };

// 注入音频探头：统计发声次数，挂 AnalyserNode 测输出峰值
const PROBE = `(() => {
  window.taps = [];
  window.hits = 0;
  const conn = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...rest) {
    const r = conn.call(this, dest, ...rest);
    if (dest && dest === this.context?.destination && !this._tapped) {
      this._tapped = true;
      const a = this.context.createAnalyser();
      a.fftSize = 2048;
      conn.call(this, a);
      window.taps.push(a);
    }
    return r;
  };
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...a) {
    window.hits++;
    return start.apply(this, a);
  };
  window.level = () => {
    let peak = 0;
    for (const a of window.taps) {
      const buf = new Float32Array(a.fftSize);
      a.getFloatTimeDomainData(buf);
      for (let i = 0; i < buf.length; i++) {
        const v = Math.abs(buf[i]);
        if (v > peak) peak = v;
      }
    }
    return peak;
  };
})();`;

// 模拟切后台和切回来
const HIDE_HOOK = `(() => {
  window.away = false;
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.away });
  window.setAway = v => {
    window.away = v;
    document.dispatchEvent(new Event('visibilitychange'));
  };
})();`;

// 有声音才谈得上静音
async function loud(p) {
  await p.key('ArrowUp');
  await p.until('window.level()>0.005', 1500);
}
async function peakWhileWalking(p) {
  let max = 0;
  const end = Date.now() + 1000;
  let stepped = 0;
  while (Date.now() < end) {
    if (stepped === 0) {
      await p.key('ArrowUp');
      stepped = 1;
    } else if (stepped === 1 && end - Date.now() < 600) {
      await p.key('ArrowRight');
      stepped = 2;
    }
    const lv = await p.ev('window.level()');
    if (lv > max) max = lv;
    await p.sleep(50);
  }
  return max;
}

const cases = [
  [
    '标题第一下右键就出声',
    {},
    async p => {
      await p.key('ArrowRight');
      await p.until('window.hits>0', 700);
    },
  ],
  [
    '手机标题滑一下就出声',
    PHONE,
    async p => {
      await p.swipe(195, 500, 80, 0);
      await p.until('window.hits>0', 700);
    },
  ],
  [
    '音乐和音效都拉到零就没声音',
    { at: 3 },
    async p => {
      await loud(p);
      await p.ev(`for (const id of ['o-music', 'o-fx']) {
        const el = document.getElementById(id);
        el.value = '0';
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }`);
      await p.sleep(1500);
      const max = await peakWhileWalking(p);
      must(max < 0.0005, `静音后仍有输出：${max}`);
    },
  ],
  [
    '按 m 静音没声音，拨动音量滑块取消静音',
    { at: 3 },
    async p => {
      await loud(p);
      await p.key('m');
      await p.sleep(1500);
      const max = await peakWhileWalking(p);
      must(max < 0.0005, `按 m 静音后仍有输出：${max}`);
      await p.ev(`const el = document.getElementById('o-music');
        el.value = '0.5';
        el.dispatchEvent(new Event('input', { bubbles: true }));`);
      must((await p.ev('DW.G.mute')) === false, '拨动音乐滑块后仍是静音');
    },
  ],
  [
    '踩上踏板有持续音，打开海报墙后停掉',
    { at: 3 },
    async p => {
      await p.key('ArrowUp'); // 走得比声卡醒得快，醒来也要补上
      await p.until('DW.S.t===1', 1000);
      await p.key('ArrowRight');
      await p.until('DW.S.t===2', 1000);
      await p.until('DW.audio.droning>0', 2000);
      await p.ev('DW.wall();1');
      await p.until('DW.G.mode==="wall"', 3000);
      must((await p.ev('DW.audio.droning')) === 0, '进海报墙后踏板持续音还没停');
    },
  ],
  [
    '快速切走切回后还有声音',
    { at: 1 },
    async p => {
      await p.key('ArrowUp');
      await p.until('DW.S.t===1', 3000);
      await p.ev(HIDE_HOOK);
      await p.ev('window.setAway(true)');
      await p.sleep(300);
      await p.ev('window.setAway(false)');
      await p.sleep(20);
      await p.ev('window.setAway(true)');
      await p.sleep(300);
      await p.ev('window.setAway(false)');
      await p.until('DW.audio.on', 1000);
    },
  ],
  [
    '连起来听刚开始就切走，回来照样有声音',
    {},
    async p => {
      await p.key('ArrowRight');
      await p.sleep(200);
      await p.ev(`['c1','c2'].forEach(id => {
        const l = DW.LEVELS.find(x => x.id === id);
        DW.store.solve(id, DW.solveLevel(l).path);
      });1`);
      await p.ev(HIDE_HOOK);
      await p.ev('DW.suite();1');
      await p.sleep(1100);
      await p.ev('window.setAway(true)');
      await p.sleep(2000);
      await p.ev('window.setAway(false)');
      await p.until('DW.audio.playing', 5000);
      await p.until('DW.U.k>=0', 3000); // 换纸声的余音也过得了 0.1，先等第一首真的开始
      must((await p.ev('DW.U.k')) === 0, '回来以后不是从第一首响起的');
      await p.until('window.level()>0.1', 4000);
    },
  ],
];

const s = await serve();
const b = await launch({ args: ['--autoplay-policy=document-user-activation-required'] });
let bad = 0;
try {
  // 声卡服务第一次启动要半秒，先让它醒一次，免得算到游戏头上
  const warm = await b.page(s.url + 'index.html', {});
  await warm.until(ready('title'));
  await warm.key('ArrowRight');
  await warm.until('DW.audio.on', 5000);
  await warm.close();
  for (const [name, { at, ...opt }, body] of cases) {
    let p;
    try {
      p = await b.page(s.url + 'index.html' + (at ? `?level=${at}` : ''), { ...opt, before: PROBE });
      await p.until(ready(at ? 'play' : 'title'));
      await body(p);
      console.log(`✓ ${name}`);
    } catch (e) {
      bad++;
      console.log(`✗ ${name}：${e.message}`);
    } finally {
      await p?.close().catch(() => {});
    }
  }
} finally {
  await b.close().catch(() => {});
  s.close();
}
console.log(`通过 ${cases.length - bad} 项，失败 ${bad} 项`);
process.exit(bad ? 1 : 0);
