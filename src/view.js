// 画面：版面尺寸、换纸换墨、底图、主循环。
import { createPress, camera } from './press.js';
import { createStrip } from './strip.js';
import { createAudio } from './audio.js';
import { FIELDS, background, plate, ink } from './poster.js';
import { lettering, numeralWidth } from './letter.js';
import { GUIDED } from './guide.js';
import { G, $, clamp, sleep, opts, motion, hand } from './state.js';
import { cv, tape, inked, size, ratio, sharp, rim, steady, loop, present } from './host.js';

export const press = createPress(cv);
if (!press) {
  // 拿不到 WebGL2（很老的浏览器、关掉了显卡加速）：说清楚，别留一张白纸
  $('no-gl').hidden = false;
  throw Error('这个浏览器没有 WebGL2');
}
export const audio = createAudio();
export const strip = createStrip(tape, inked);
export const hooks = { layout: [], frame: [] }; // 别的模块想跟着重排、跟着每一帧，就挂在这里

// ---------- 版面 ----------
const perf = { base: 1 / 60, slow: 0, scale: 1, drew: false, fine: steady };
export const upright = () => G.W < 760 && G.H >= G.W; // 和样式表里的 orientation: portrait 一致
const put = (k, v) => document.documentElement.style.setProperty(k, v + 'px');
// 底下那条纸有多高。练习里拿它说话，要高一点；竖着拿手机时，按钮另排在下面
function bands() {
  const talk = G.mode === 'play' && G.L?.for;
  const lane = Math.round(
    !talk ? clamp(G.H * 0.15, 84, 132) : upright() ? clamp(G.H * 0.25, 150, 200) : clamp(G.H * 0.2, 112, 156),
  );
  G.band = lane + (upright() ? 58 : 0) + rim.foot;
  put('--band', G.band);
  put('--lane', lane);
  strip.size(G.W, lane, ratio());
}
// 左上角的号码占多大地方。三位数印小一点，免得把关名挤没了
export function numberBox() {
  const text = (G.label || '').padStart(2, '0');
  const h = Math.round(clamp(G.W * 0.062, 46, 88) * (text.length > 2 ? 0.8 : 1));
  G.no = {
    x: Math.round(clamp(G.W * 0.03, 18, 44)),
    y: Math.round(Math.max(rim.top, clamp(G.W * 0.026, 16, 36))),
    h,
    w: numeralWidth(text, h),
  };
  put('--nx', G.no.x);
  put('--ny', G.no.y);
  put('--nw', G.no.w);
}
export function layout() {
  [G.W, G.H] = size();
  G.dpr = sharp(perf.scale);
  cv.width = Math.round(G.W * G.dpr);
  cv.height = Math.round(G.H * G.dpr);
  numberBox();
  bands();
  if (G.scene) frameBoard();
  if (G.mode) paintBack();
  for (const f of hooks.layout) f();
  G.dirty = 2;
}
// 把棋盘放进 [左, 上, 右, 下]。要是有哪一格被 walls 里的东西压住，就从四边里选一边让开，留给棋盘最大的那边
function fit(a, walls) {
  const lens = G.scene.fit(G.W, G.H, a);
  const cam = G.scene.camera(G.W, G.H, lens);
  const q = walls.find(q => G.scene.under(cam, q));
  if (!q) return lens;
  const [l, t, r, b] = a;
  return [
    [l, t, Math.min(r, q.left), b],
    [Math.max(l, q.right), t, r, b],
    [l, t, r, Math.min(b, q.top)],
    [l, Math.max(t, q.bottom), r, b],
  ]
    .filter(([l, t, r, b]) => r - l > 40 && b - t > 40)
    .map(c =>
      fit(
        c,
        walls.filter(w => w !== q),
      ),
    )
    .reduce((m, n) => (n.scale > m.scale ? n : m), { ...lens, scale: 0 });
}
let lens = null; // 镜头现在的位置：{ scale, ox, oy }
let aim = 0;
// 棋盘能用的那块地方：避开边框和谱带，再让开规则条和摊开的提示框。glide = 滑过去，不跳
export function frameBoard(glide = false) {
  if (!G.scene) return;
  const low = G.H <= 480 && G.W > G.H; // 横着拿的手机：上下都贴着边放，话写在左边
  const led = GUIDED.includes(G.L.id); // 头三关的话长，多留一两行的地方
  const a = [
    24,
    upright() ? G.no.y + 80 : low ? 14 : 48,
    G.W - 24,
    G.H -
      G.band -
      (low || (upright() && G.H <= 560 && !$('hint').hidden) ? 14 : led && upright() && G.H <= 620 ? 104 : 58),
  ];
  G.middle = [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2];
  const walls = ['slug', 'hint']
    .map($)
    .filter(e => e.offsetWidth)
    .map(e => {
      const q = e.getBoundingClientRect();
      const gap = e.id === 'hint' ? 14 : 6;
      const left = e.id === 'slug' ? G.no.x : q.left; // 关名左边是印在底图上的号码，一起让开
      return { left: left - gap, top: q.top - gap, right: q.right + gap, bottom: q.bottom + gap };
    });
  const foot = G.H - G.band - 4;
  if (low) walls.push({ left: G.no.x - 6, top: foot - (led ? 112 : 78), right: G.no.x + 206, bottom: foot }); // 提醒贴在左下角：地方一直留着，来去都不动棋盘
  let to = fit(a, walls);
  if (!to.scale) to = fit(a, []);
  const from = lens;
  const my = ++aim;
  const set = q => {
    lens = q;
    G.cam = G.scene.camera(G.W, G.H, q);
    G.dirty = 2;
  };
  if (!glide || !from || !motion()) set(to);
  else if (['scale', 'ox', 'oy'].some(k => Math.abs(from[k] - to[k]) > 0.1))
    tween(
      260,
      t => my === aim && set(Object.fromEntries(Object.keys(to).map(k => [k, from[k] + (to[k] - from[k]) * t]))),
      inOut,
    );
}
// 底色上的字：纸色和墨色里挑看得清的；墨色还不够清楚，就再压深一半
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const light = h =>
  rgb(h)
    .map(v => (v <= 10 ? v / 3295 : ((v / 255 + 0.055) / 1.055) ** 2.4))
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0.05);
const gap = (a, b) => Math.max(light(a) / light(b), light(b) / light(a));
const deep = h => '#' + rgb(h).map(v => (v >> 1).toString(16).padStart(2, '0')).join('');
const inkOn = (bg, { ink, paper }) => (gap(paper, bg) > gap(ink, bg) ? paper : gap(ink, bg) < 4.6 ? deep(ink) : ink);
const vary = (k, v) => document.documentElement.style.setProperty(k, v);
const ground = ({ css, night }, field) => (night ? css.paper : css[FIELDS[field].key]);
export function dress(look, field = G.field) {
  // 换纸换墨：页面文字的颜色跟着印刷的颜色走
  G.look = look;
  G.field = field;
  const { css, night } = look;
  const back = ground(look, field);
  vary('--paper', css.paper);
  vary('--a', css.a);
  vary('--b', css.b);
  vary('--ink', css.ink);
  vary('--blend', night ? 'screen' : 'multiply');
  vary('--edge', night ? 'color-mix(in srgb, var(--ink) 45%, transparent)' : 'transparent'); // 黑纸上纸条和底一个颜色，描个边
  vary('--field', back);
  vary('--rim', back);
  vary('--fg', inkOn(back, css));
  G.dirty = 2;
}
const fill = f => {
  const [c, x] = plate(64, 64);
  x.fillStyle = ink(...f);
  x.fillRect(0, 0, 64, 64);
  return c;
};
const DUSK = [0, 0.12, 0]; // 夜里的底色上还要写字，网点只留一点点
export function paintBack() {
  const w = cv.width;
  const h = cv.height;
  const night = G.look.night;
  if (G.mode === 'title') {
    const [c, x] = plate(w, h);
    const p = G.title.place();
    const d = G.dpr;
    lettering(x, p.x * d, p.y * d, p.size * d, ink(1, 0), ink(0, 1), false);
    press.setBackground(c);
  } else if (G.mode === 'card') G.paintCard?.();
  else if (G.mode === 'play') {
    const d = G.dpr;
    const n = G.no;
    const m = Math.ceil(BACK * d);
    press.setBackground(
      background(w + 2 * m, h + 2 * m, {
        ...G.art,
        field: G.field,
        night,
        cx: G.middle[0] * d + m,
        cy: G.middle[1] * d + m,
        unit: (Math.min(G.W, G.H - G.band) / 100) * d * (upright() ? 0.85 : 1),
        plain: opts().clear || !!G.L.for, // 练习里只有棋盘，不拿海报上的大圆大环来抢眼
        aside: G.H <= 480 && G.W > G.H ? [48, 26] : [26, 18], // 弧线从棋盘后面穿过去，会被人当成墙。横拿的手机上棋盘靠右，让得更远
        number: { text: G.label, x: n.x * d + m, y: n.y * d + m, h: n.h * d },
      }),
      m,
    );
  } else if (G.mode === 'suite') press.setBackground(fill(night ? DUSK : [1, 1]));
  else if (G.mode === 'win') press.setBackground(fill(night ? DUSK : FIELDS[G.field].f));
  else press.setBackground(null);
}

// ---------- 动画 ----------
const tweens = new Set();
export const tween = (ms, f, ease = t => t) =>
  new Promise(done => {
    if (ms <= 1) {
      f(1);
      done();
      return;
    }
    const t0 = performance.now();
    const w = now => {
      const t = clamp((now - t0) / ms);
      f(ease(t));
      G.dirty = 2;
      if (t >= 1) {
        tweens.delete(w);
        done();
      }
    };
    tweens.add(w);
  });
const inOut = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

// 错版只说一件事：这个声部在不在自己的标记上。不在，它那块版就错开；站上去，咬合。
// 错多远、朝哪边都是固定的，不跟着距离变：解题常常要先往远处走，画面不能在走对的时候反而更歪。
// 底图错得多，棋盘只错一点点，谱带和文字从不错
const SKEW = [
  [-0.86, 0.5],
  [0.86, -0.5],
  [0.35, 0.94],
];
const BACK = 8;
const BOARD = 1.2;
function skewOf(v) {
  if (opts().clear) return [0, 0];
  if (G.mode === 'title') return G.title.skew(v);
  if (G.mode !== 'play' || !G.S || G.won) return [0, 0];
  const who = G.skin.indexOf(v); // 哪个声部用这块版
  if (who < 0 || who >= G.S.pos.length || G.S.pos[who] === G.C.mark[who]) return [0, 0];
  return SKEW[v].map(q => q * BACK);
}
function springs(dt) {
  const snap = G.won || G.mode !== 'play';
  const k = snap ? 620 : 240;
  const c = snap ? 30 : 25;
  G.spring.forEach((s, v) => {
    const [tx, ty] = skewOf(v);
    if (Math.abs(s.x - tx) + Math.abs(s.y - ty) + Math.abs(s.vx) + Math.abs(s.vy) < 0.02) {
      s.x = tx;
      s.y = ty;
      s.vx = s.vy = 0;
      return;
    }
    for (let i = 0; i < 2; i++) {
      const h = dt / 2;
      s.vx += ((tx - s.x) * k - s.vx * c) * h;
      s.vy += ((ty - s.y) * k - s.vy * c) * h;
      s.x += s.vx * h;
      s.y += s.vy * h;
    }
    G.dirty = 2;
  });
}

// ---------- 主循环 ----------
// 显卡画一帧到底要多久：读一个像素，逼它把手上的活干完再回话。头一次可能在等前几帧，算第二次的
function cost(now) {
  const { gl } = press;
  let t = 0;
  for (let i = 0; i < 2; i++) {
    t = performance.now();
    draw(now);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  }
  return (performance.now() - t) / 1000;
}
const EMPTY = {
  blocks: new Float32Array(),
  rings: new Float32Array(),
  decals: new Float32Array(),
  overs: new Float32Array(),
};
const flat = camera({ cx: 0, cy: 0, scale: 80, tilt: 0.6, w: 1280, h: 800 });
flat.bounds = [-1, -1, 1, 1];
flat.ground = [-60, -60, 60, 60];
let last = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  if (document.hidden) return;
  document.documentElement.classList.toggle('still', !motion()); // 按钮、字条上的小动画也跟着设置走
  audio.idle(3);
  for (const t of [...tweens]) t(now);
  for (const f of hooks.frame) f(now, dt);
  springs(dt);
  if (G.mode === 'play' && G.scene) {
    G.onBeat?.(now);
    if (G.scene.update(now, dt)) G.dirty = 2;
  }
  // 显卡跟不上就降一档分辨率。拿没在画的时候的帧间隔作对照，免得把 30Hz 的屏幕当成卡。
  // 动手之前先量一下：画得很快、只是送得慢（远程桌面、录屏），降了也没用，白白变糊
  if (!perf.drew) perf.base += (dt - perf.base) * 0.1;
  else if (!perf.fine && dt > Math.max(0.024, perf.base * 1.4)) {
    if (++perf.slow > 24) {
      perf.slow = 0;
      if (cost(now) < 0.014) perf.fine = true;
      else if (perf.scale > 0.55) {
        perf.scale *= 0.8;
        layout();
      }
    }
  } else perf.slow = Math.max(0, perf.slow - 0.5);
  perf.drew = G.dirty > 0 && (G.mode !== 'wall' || G.feed > 0);
  if (perf.drew) {
    G.dirty--;
    draw(now);
  }
  present(press, perf.drew);
}
function draw(now) {
  const { look, dpr, C, scene } = G;
  const skew = G.spring.flatMap(s => [s.x, s.y]);
  const play = G.mode === 'play' && scene;
  const clear = opts().clear;
  const print = {
    off: play ? skew.map(q => (q * BOARD) / BACK) : skew,
    dotOff: skew,
    reveal: G.reveal,
    feed: G.feed,
    paperNext: G.paperNext ?? look.paper,
    grain: clear ? 0 : 1,
    flat: clear ? 1 : 0,
    cut: play ? 1 - G.band / G.H : 2, // 谱带那一条是白纸，底图到它的上沿为止
  };
  if (!play) {
    press.render({ ...EMPTY, cam: flat, ...(G.mode === 'title' && G.title.pieces(now)), look, dpr, print });
    return;
  }
  if (now - G.stepAt < 170) G.dirty = Math.max(G.dirty, 1);
  const F = look.night ? {} : FIELDS[G.field];
  scene.side = F.side;
  scene.line = F.line;
  scene.base = F.hole ?? F.f;
  press.render({
    ...scene.build(now),
    bgOff: skew.map(q => q * (1 - BOARD / BACK)),
    cast: F.cast,
    cam: G.cam,
    look,
    dpr,
    print,
  });
  if (
    !G.L.for &&
    strip.draw({
      C,
      beats: G.stack.map(q => q.b),
      look,
      frac: clamp((now - G.stepAt) / 130),
      perform: G.perform,
      skin: G.skin,
      rows: G.rows,
      names: C.start.length > 2 ? ['你', '蓝', '黄'] : ['你', '它'],
      plan: ahead(),
      tell: G.won || G.plan ? [] : G.tell.map(hand), // 过关了就收掉，免得和「下一关」挤在一起
      pad: upright() ? 24 : $('desk').offsetWidth + 24,
    })
  )
    G.dirty = Math.max(G.dirty, 1);
}
// 刚看完整段演示：还没走到的那几步。走岔了就收起来，退回去又有
export function ahead() {
  const { plan, S } = G;
  return plan && !G.demo && !G.won && S.hist.every((u, i) => u === plan[i]) ? plan.slice(S.hist.length) : [];
}
export const startLoop = () => loop(frame);

// ---------- 换纸 ----------
export function show(id) {
  for (const s of ['play', 'title', 'card', 'win', 'wall', 'suite']) $(s).hidden = s !== id;
  G.mode = id;
  G.shownAt = performance.now();
  bands();
  $('desk').inert = id !== 'play'; // 看不见的按钮不该还按得到
  $('board').tabIndex = id === 'play' ? 0 : -1;
  $('hint').hidden = $('b-dead').hidden = true;
  const b = $('band');
  b.hidden = id !== 'play' && id !== 'suite';
  b.classList.toggle('quiet', id === 'suite');
  b.classList.toggle('lay', id === 'suite');
  $('b-next').hidden = $('s-stop').hidden = true;
}
// 旧的一张往上走，新的一张从上往下一块版一块版地印。setup 在两张之间执行
export async function newSheet(setup, look = G.look, field = G.field) {
  const run = ++G.run;
  G.busy = true;
  G.demo = false;
  G.shownAt = Infinity;
  G.pending.length = 0;
  G.onBeat = null;
  G.release?.();
  G.release = null;
  const m = motion();
  audio.fx('paper', 0.55);
  G.paperNext = look.paper;
  const lift = y => vary('--feed', `${y}px`); // 旧画面上的字跟着纸一起往上走
  lift(0);
  document.body.classList.add('leaving');
  if (G.mode && m)
    await tween(
      340,
      t => {
        if (run !== G.run) return;
        G.feed = t;
        lift(-t * G.H);
      },
      inOut,
    );
  if (run !== G.run) return false;
  dress(look, field);
  document.body.classList.remove('leaving');
  setup();
  G.feed = 0;
  G.dirty = 2;
  if (!m) {
    G.reveal = [1, 1, 1];
    G.busy = false;
    return true;
  }
  G.reveal = [0, 0, 0];
  vary('--rim', 'transparent'); // 底色还没印上去，字先不描边
  const three = look.three || look.night;
  const order = (look.night ? [2, 1, 0] : [1, 0, 2]).slice(0, three ? 3 : 2);
  const rolls = order.map((p, i) =>
    sleep(i * 170).then(() => {
      if (run !== G.run) return;
      audio.fx('roller', 0.5, { rate: 1.1 - i * 0.08 });
      return tween(400, t => {
        if (run === G.run) G.reveal[p] = t;
      });
    }),
  );
  await rolls.at(-2);
  if (run !== G.run) return false;
  G.busy = false;
  await rolls.at(-1);
  if (run !== G.run) return false;
  vary('--rim', ground(look, field));
  G.reveal = [1, 1, 1];
  return true;
}
