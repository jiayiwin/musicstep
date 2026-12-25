// 微信小游戏的入口：先量显卡、定下画多细，再把网页版的入口原样跑起来，最后接上微信才有的几件事：手指、前后台、来电、掉显卡、真机体检。
import { P, fire, hear, letGo, comeBack, now, attempt, trouble, remarks, born, makeCanvas, trial, onResize, remeasure } from './plat.js';
import { drain, gauge } from './bench.js';
import './app.js';
import { probe, tail, spent } from './host.js';
import { document, live, stir } from './dom.js';
import { layers } from './box.js';
import { tally, fine } from './glass.js';
import { audio, press } from './view.js';
import { reprint } from './suite.js';
import { G } from './state.js';
import { listen, letAllGo, deaf } from './hand.js';
import { start, look, done, seen, E, grid, SHOTS, still, sheet, cost } from './check.js';
import { where as spotted } from './ui.js';

const $ = id => document.getElementById(id);

// 声音里哪一处抛错，都不能拦住走步和过关：记一笔，照常往下走
for (const k in audio) {
  const f = Object.getOwnPropertyDescriptor(audio, k).value;
  if (typeof f === 'function') audio[k] = (...a) => attempt('声音 ' + k, () => f(...a));
}

// 海报印不出来（有的手机写不进像素），给一张白纸，别把后面的事拦住
const { printSheet } = press;
press.printSheet = (art, look, o = {}) =>
  attempt('印海报', () => printSheet(art, look, o)) ??
  (() => {
    const c = Object.assign(makeCanvas(), { width: art.width, height: art.height });
    const g = c.getContext('2d');
    g.fillStyle = look.css.paper;
    g.fillRect(0, 0, c.width, c.height);
    return c;
  })();

// ---------- 手指 ----------
// 声卡只有在手指碰屏幕的那一下里才叫得醒：按下、抬起都叫一声
for (const k of ['pointerdown', 'pointerup']) hear(k, () => audio.unlock());
listen(f => (...a) => {
  try {
    f(...a);
  } catch (e) {
    trouble('操作', e);
  }
});

// ---------- 切出去、回来 ----------
// iPhone 高性能模式、iOS 17.5 以上：退到后台再回来，声卡叫不醒，官方说要关掉重开
const reopen = attempt('读系统', () => {
  const [, a, b] = /iOS (\d+)\.?(\d+)?/i.exec((wx.getDeviceInfo ?? wx.getSystemInfoSync)().system) ?? [];
  return !!GameGlobal.isIOSHighPerformanceMode && +a + +(b ?? 0) / 10 >= 17.5;
}, false);
let away = false;
wx.onHide(() => {
  away = true;
  letAllGo();
  letGo();
  fire('hide');
});
wx.onShow(() => {
  comeBack();
  if (away && reopen) audio.again();
  fire('show');
  if (away) tally.trips = (tally.trips ?? 0) + 1;
  away = false;
  G.dirty = 3;
});
attempt('监听来电', () => wx.onAudioInterruptionEnd(() => audio.suspend(false))); // 不看它报的状态，直接叫醒
// 窗口变了：按新的大小重开画布、重新排版。画多细照旧，用开场量好的那一档
let again = 0;
onResize(() => {
  if (!remeasure()) return;
  letAllGo();
  letGo();
  fine(P.dpr);
  stir.flow = true;
  fire('resize');
  clearTimeout(again); // 电脑版微信能一直拖着窗口边，停下来再印
  again = setTimeout(() => G.mode === 'suite' && reprint(), 300); // 放过的海报缩成了小图，格子变大就糊了
});

// ---------- 每一帧顺便看两眼 ----------
let [beat, lost, mode] = [0, 0, ''];
tail.push(() => {
  audio.idle();
  if (G.mode !== mode) {
    mode = G.mode;
    attempt('收内存', () => wx.triggerGC()); // 官方建议换场景的时候叫一次
  }
  if (tally.boot === undefined && beat === 2) {
    tally.boot = now() - born;
    const [r, g, b] = attempt('读屏幕', drain) ?? [];
    console.log(`第一屏画完了，用了 ${tally.boot} 毫秒，读回来的颜色 ${r},${g},${b}`); // 黑屏时看这里：不是 0,0,0，就是画好了、没显示上去
  }
  // 显卡把画面收走了：屏幕全黑，代码还在跑，不报错也不闪退。连着两次都问到才算
  if (++beat % 60) return;
  lost = press.gl.isContextLost?.() === true ? lost + 1 : 0;
  if (lost === 2) trouble('画面', '显卡把画面收走了，所以是黑的。截完图，把微信从手机后台划掉再打开');
});

// ---------- 真机体检 ----------
// 菜单最底下多两个按钮。给玩家的包里没有：那是给我们自己查手机用的
if (trial) {
  const add = (id, text, f) => {
    const b = Object.assign(document.createElement('button'), { textContent: text, onclick: f });
    b.id = id;
    $('m-reset').up.append(b);
    return b;
  };
  add('m-check', '真机体检', start);
  const old = add('m-seen', '看上次的体检结果', look);
  tail.push(() => {
    if (!$('menu').hidden && old.hidden === done()) old.hidden = !done();
    seen();
  });
}

// ---------- 只给测试用 ----------
// 写着这几个字的按钮现在在屏幕的哪里
const where = t => {
  live.flush();
  if (!$('exam').hidden) return spotted(t);
  let at = null;
  const walk = n => {
    if (at || n.seen !== live.all || n.still) return;
    if ((n.tag === 'button' || n.tag === 'label' || n.onclick) && [n.textContent.trim(), n.attr['aria-label'], n.id].includes(t)) {
      const q = n.getBoundingClientRect();
      at = [q.left + q.width / 2, q.top + q.height / 2];
    }
    n.children.forEach(walk);
  };
  walk(document.body);
  return at;
};
GameGlobal.probe = Object.assign(probe, { G, P, E, deaf, spent, remarks, where, layers, tally, gauge, document, live, $, grid, SHOTS, still, sheet, cost });
