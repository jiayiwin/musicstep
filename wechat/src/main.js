// 微信小游戏试跑包：头三关，外加一页真机体检。规则、场景、印刷、谱带、作曲、演奏、输入全是网页版的模块，这里只有流程和画出来的界面。
import { P, fine, press, aside, strip, stripAt, paper, cover } from './view.js';
import { finger, listenTouch, letGo, comeBack, now, buzz, share, attempt, trouble, remarks, born } from './plat.js';
import { text, wide, wrap, box, keycap, button, spot, clear, wipe, shown, hit, where } from './ui.js';
import { createScene } from './scene.js';
import { initial, step, won, pressed, heard, open as canEnter } from './core.js';
import { createAudio, INST, endParts } from './audio.js';
import { MODES, pickChord, voicing } from './music.js';
import { FIELDS, background, plate, ink } from './poster.js';
import { numeralWidth, lettering, letteringWidth } from './letter.js';
import { LOOKS } from './looks.js';
import { LEVELS, two, ruleOf } from './course.js';
import { guide, arrows, stray } from './guide.js';
import { pieceOf, print, lookOf, modeOf, fieldOf, tuneOf, artOf } from './piece.js';
import { store } from './store.js';
import { createInput } from './input.js';
import { examine, kept, grid, SHOTS } from './check.js';

const FIRST = 3; // 试跑只放头几关
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const audio = createAudio();
// 声音里哪一处抛错，都不能拦住走步和过关：记一笔，照常往下走
for (const k in audio) {
  const f = Object.getOwnPropertyDescriptor(audio, k).value;
  if (typeof f === 'function') audio[k] = (...a) => attempt('声音 ' + k, () => f(...a));
}
const LANE = Math.round(clamp(P.H * 0.15, 84, 126));
const ROW = 56;
const BAND = LANE + ROW + P.foot;
const G = {
  page: 'home', // home 首页、play 玩、sheet 海报、check 体检
  L: null, C: null, S: null, stack: [], scene: null, look: LOOKS.canon, field: 'blue', cam: null, won: false,
  auto: false, trips: 0, dirty: 2, stepAt: -1e9, spring: [0, 1, 2].map(() => ({ x: 0, y: 0, vx: 0, vy: 0 })), chord: null, tune: null, art: null, js: 0, frames: 0, redo: true,
};
const go = page => {
  G.page = page;
  G.since = now();
  wipe();
  G.dirty = 3;
  attempt('收内存', () => wx.triggerGC()); // 官方建议每局开始或结束时叫一次
};
// 大画布用完就把内存还回去，不等系统来收。晚几帧再收：有的画布把 drawImage 攒到一帧末尾才真的画，当场收掉就画空了
const bin = [];
const drop = c => bin.push([c, 3]);
function empty() {
  for (let i = bin.length; i--; )
    if (!--bin[i][1]) {
      const [[c]] = bin.splice(i, 1);
      c.width = c.height = 1;
    }
}

// ---------- 首页 ----------
function home() {
  audio.quiet();
  G.look = LOOKS.canon;
  go('home');
  const { css } = G.look;
  const size = Math.min(P.W * 0.36, 190);
  const top = P.under + P.H * 0.06;
  const tall = size * 1.5;
  if (!G.art) {
    // 标题真的加网印一遍，连纸一起印满整页，免得纸纹断在半路
    const [c, x] = plate(Math.round(P.W * P.dpr), Math.round(P.H * P.dpr));
    lettering(x, ((P.W - letteringWidth(size)) / 2) * P.dpr, (top + size * 0.25) * P.dpr, size * P.dpr, ink(1, 0), ink(0, 1));
    G.art = attempt('印标题', () => press.printSheet(c, G.look, { dpr: P.dpr, off: [-3, 2, 3, -2, 0, 0], line: 0 }));
    drop(c);
  }
  paper('page', [0, 0, P.W, P.H], g => {
    clear('page');
    if (G.art) g.drawImage(G.art, 0, 0, P.W, P.H);
    else {
      // 印不了就直接写，别让首页打不开
      box(g, 0, 0, P.W, P.H, 0, css.paper);
      lettering(g, (P.W - letteringWidth(size)) / 2, top + size * 0.25, size, css.a, css.b);
    }
    const mid = P.W / 2;
    let y = top + tall + 6;
    text(g, '一个人的二重奏', mid, y, { size: 20, color: css.ink, align: 'center' });
    y += 34;
    text(g, `微信小游戏试跑包　${BUILD}`, mid, y, { size: 13, bold: false, color: css.ink, align: 'center' });
    y = Math.min(P.H - P.foot - 230, y + P.H * 0.09);
    button(g, 'page', mid - 110, y, 220, 56, '玩头三关', () => open(0), { ink: css.ink, sheet: css.paper, big: true, size: 18 });
    button(g, 'page', mid - 110, y + 72, 220, 52, '真机体检', check, { ink: css.ink, sheet: css.paper, size: 17 });
    if (G.review) return button(g, 'page', mid - 110, y + 140, 220, 44, '看刚才的体检结果', () => (go('check'), G.review()), { ink: css.ink, sheet: css.paper, size: 15 });
    text(g, 'iPhone 先关掉静音键，不然没有声音', mid, y + 156, { size: 13, bold: false, color: css.ink, align: 'center' });
    text(g, '体检一两分钟，做完截图发回来', mid, y + 178, { size: 13, bold: false, color: css.ink, align: 'center' });
  });
}

// ---------- 一关 ----------
const before = () => (G.stack.length ? (G.stack[G.stack.length - 2]?.S ?? initial(G.C)) : null);
// 还没走时先说怎么走：第一关开局都说；别的关，点了棋盘才说
const how = () => (G.S.t ? '' : G.poked ? '手指滑一下：往哪滑，就往哪走。' : G.L === LEVELS[0] ? '往哪滑就往哪走，回声下一拍照着走。' : '');
const spoken = () => how() + guide(G.L.id, G.C, G.S, before()).replaceAll('按', '滑');
const area = () => [20, P.under + 26, P.W - 20, P.H - BAND - 104];
// 摆好一关的场景、镜头和底图。W、H、dpr 可以另给，体检时按固定大小画
function stage(L, C, S, { W, H, dpr, area: a, number }) {
  const look = lookOf(L);
  const field = fieldOf(L);
  const scene = createScene(C, look);
  Object.assign(scene, { pace: 540, wall: 700 });
  scene.set(S);
  const cam = scene.camera(W, H, scene.fit(W, H, a));
  const m = Math.ceil(8 * dpr);
  const bg = background(Math.round(W * dpr) + 2 * m, Math.round(H * dpr) + 2 * m, {
    ...artOf(L),
    field,
    night: look.night,
    cx: ((a[0] + a[2]) / 2) * dpr + m,
    cy: ((a[1] + a[3]) / 2) * dpr + m,
    unit: (Math.min(W, H - BAND) / 100) * dpr * 0.85,
    plain: false,
    aside: [26, 18],
    number: number && { text: two(L), x: number[0] * dpr + m, y: number[1] * dpr + m, h: number[2] * dpr },
  });
  press.setBackground(bg, m);
  drop(bg);
  const F = FIELDS[field];
  Object.assign(scene, { side: F.side, line: F.line, base: F.hole ?? F.f });
  return { look, field, scene, cam };
}
const flat = () => G.spring.flatMap(s => [s.x, s.y]);
const draw = ({ scene, cam, look, field }, t, dpr, skew, cut) =>
  press.render({
    ...scene.build(t),
    bgOff: skew.map(q => q * 0.85),
    cast: FIELDS[field].cast,
    cam,
    look,
    dpr,
    print: { off: skew.map(q => q * 0.15), dotOff: skew, reveal: [1, 1, 1], feed: 0, paperNext: look.paper, grain: 1, flat: 0, cut },
  });
function open(i) {
  const L = LEVELS[i];
  const p = pieceOf(L, []);
  const C = p.C;
  const S = initial(C);
  audio.quiet();
  Object.assign(G, { L, C, S, stack: [], won: false, poked: false, stepAt: -1e9, chord: null, tune: tuneOf(L, p) });
  Object.assign(G, stage(L, C, S, { W: P.W, H: P.H, dpr: P.dpr, area: area(), number: [18, P.top, 46] }));
  go('play');
  strip.size(P.W, LANE, P.dpr);
  strip.reset();
  stripAt([0, P.H - BAND, P.W, LANE]);
  need(L, C);
  heading();
  queue();
}
function need(L, C) {
  // 这一关会用到的音，先解出来：最先要的是你和回声的音
  const t = tuneOf(L, pieceOf(L, []));
  audio.prepare([
    ...C.start.flatMap((_, v) => C.cells.map((_, k) => [INST[v], t.at(v, k)])),
    ...C.start.flatMap((_, v) => C.cells.flatMap((_, k) => [0, 1, 2, 3].map(d => ['mute', t.ghost(v, k, d)]))),
    ...endParts(t.end),
    ...Object.keys(MODES[modeOf(L)].chords).flatMap(c => {
      const { bass, pad } = voicing(modeOf(L), c);
      return [['bass', bass], ...pad.map(m => ['pad', m])];
    }),
  ]);
}
const label = { bold: true, align: 'center' };
// 关名、贴在棋盘上的字、底下的按钮：一关只画一次
function heading() {
  const { css, night } = G.look;
  const fg = night || FIELDS[G.field].fg === 'ink' ? css.ink : css.paper;
  const x = 18 + numeralWidth('00', 46) + 15;
  paper('head', [0, P.top - 4, P.W, 60], g => {
    text(g, G.L.name, x, P.top + 13, { size: 20, color: fg });
    text(g, ruleOf(G.L), x, P.top + 37, { size: 13, color: fg });
  });
  const tags = (G.L.tags ?? []).map(([at, word]) => [...G.cam.project(at[0], at[1] + 0.47, -0.34), word]);
  const ys = tags.map(t => t[1]);
  G.tags = tags.length > 0;
  if (G.tags)
    paper('tags', [0, Math.min(...ys), P.W, Math.max(...ys) - Math.min(...ys) + 34], g => {
      for (const [x, y, word] of tags) {
        const w = wide(g, word, 13) + 14;
        box(g, x - w / 2, y + 6, w, 22, 2, css.ink);
        text(g, word, x, y + 17.5, { ...label, size: 13, color: css.paper });
      }
    });
  const y = P.H - P.foot - ROW;
  paper('foot', [0, y, P.W, ROW], g => {
    clear('foot');
    [['退一步', undo], ['从头来', restart], ['首页', home]].forEach(([t, f], i) => {
      text(g, t, (P.W / 3) * (i + 0.5), y + (ROW - 6) / 2, { ...label, size: 15, color: css.ink });
      spot('foot', (P.W / 3) * i, y, P.W / 3, ROW, f, t);
    });
  });
}
// 字条：照着眼前的局面说话。一步画一次
const NOTE = 150;
function saying() {
  const { css } = G.look;
  const bottom = P.H - BAND - 16;
  const oops = !G.auto && !!stray(G.C, G.S, before());
  const said = G.auto ? '体检正在自己走，先别碰屏幕' : spoken();
  const d = !oops && said.includes('方框里') ? (arrows(G.L.id, G.C, G.S)[0]?.[1] ?? -1) : -1;
  paper('note', [0, bottom - NOTE, P.W, NOTE], g => {
    clear('note');
    if (G.won) return;
    const lines = wrap(g, said, 16, P.W - 76);
    const tail = oops ? 62 : d >= 0 ? 32 : 0;
    const last = wide(g, lines[lines.length - 1], 16);
    const spill = tail && last + tail > P.W - 76;
    const w = Math.max(...lines.map(l => wide(g, l, 16)), last + (spill ? 0 : tail)) + 28;
    const h = lines.length * 25 + (spill ? 30 : 0) + 16;
    const x = (P.W - w) / 2;
    const y = bottom - h;
    box(g, x, y, w, h, 2, css.paper);
    lines.forEach((l, i) => text(g, l, x + 14, y + 21 + i * 25, { size: 16, color: css.ink }));
    if (!tail) return;
    const kx = spill ? x + 14 : x + 14 + last + 8;
    const ky = spill ? y + 12 + lines.length * 25 : y + 9 + (lines.length - 1) * 25;
    if (oops) {
      box(g, kx, ky, 56, 25, 5, css.ink);
      text(g, '退一步', kx + 28, ky + 13.5, { ...label, size: 13, color: css.paper });
      spot('note', kx - 8, ky - 8, 72, 41, undo, '字条上的退一步');
    } else {
      keycap(g, kx, ky, d, 24, css.ink, css.paper);
      spot('note', kx - 8, ky - 8, 40, 40, () => act(d), '键帽');
    }
  });
}
function queue() {
  const { C, S, scene } = G;
  const pr = pressed(C, S.pos);
  scene.queue = C.voices.map((f, i) => {
    const d = heard(f, S.t, S.hist);
    return { v: i + 1, d, stop: d >= 0 && !canEnter(C, C.next[d][S.pos[i + 1]], pr, S.pos), wait: d < 0 && S.t < f.delay };
  });
  scene.trail = stray(C, S, before()) ? [] : arrows(G.L.id, C, S);
  saying();
  G.dirty = 3;
  G.redo = true;
}
function act(u) {
  if (G.page !== 'play' || G.won) return;
  const { C, tune, scene } = G;
  const was = G.S;
  const { S, act: moves } = step(C, was, u);
  const done = won(C, S);
  G.S = S;
  G.stack.push({ S, b: { act: moves } });
  G.stepAt = now();
  scene.set(S, moves, G.stepAt);
  audio.step(
    moves
      .map((a, v) => ({ voice: v, mute: a.bump && !done, d: a.d, midi: a.bump && !done ? tune.ghost(v, a.from, a.d) : tune.at(v, a.to) }))
      .filter(a => a.d >= 0),
  );
  buzz(moves[0].bump ? 'medium' : 'light'); // 网页做不到的：每一步手上有一下
  const [a, b] = [pressed(C, was.pos), pressed(C, S.pos)];
  if (a !== b) {
    audio.fx(b & ~a ? 'up' : 'down', 0.4, { delay: 0.05 });
    audio.pedal(b, MODES[modeOf(G.L)].tonic - 12);
  }
  if (!done && S.t % 4 === 1) {
    const c = pickChord(modeOf(G.L), G.stack.slice(-3).flatMap(q => q.b.act.map((m, v) => tune.at(v, m.to))), G.chord);
    G.chord = c.name;
    audio.chord(c.pad, c.bass);
  }
  if (done) finish();
  queue();
}
function undo() {
  if (!G.stack.length || G.won) return;
  const top = G.stack.pop();
  G.S = G.stack[G.stack.length - 1]?.S ?? initial(G.C);
  G.scene.back(G.S, top.b.act, now());
  G.stepAt = -1e9;
  audio.fx('tick', 0.35, { rate: 0.8 });
  audio.pedal(pressed(G.C, G.S.pos), MODES[modeOf(G.L)].tonic - 12);
  queue();
}
function restart() {
  if (G.won) return;
  G.stack = [];
  G.S = initial(G.C);
  G.scene.set(G.S);
  strip.reset();
  audio.quiet();
  queue();
}
function finish() {
  const { L } = G;
  const path = [...G.S.hist];
  const keys = path.map(u => 'URDL'[u]).join('');
  G.won = true;
  G.scene.burst = now();
  buzz('heavy');
  audio.pedal(0);
  store.data.solved[L.id] = { n: path.length, p: keys, a: keys, l: null };
  store.save();
  const p = pieceOf(L, path);
  const mine = G.scene;
  setTimeout(() => {
    if (G.scene !== mine || G.page !== 'play') return;
    const t = now();
    audio.perform(p.score);
    G.sung = now() - t; // 一次排上百个节点要多久，体检时一起报
  }, 500);
  setTimeout(() => G.scene === mine && G.page === 'play' && poster(p), 1500);
}
// 过关：海报和三个按钮
function poster(p) {
  const { css } = G.look;
  const w = Math.min(P.W * 0.74, (P.H - P.under - P.foot - 230) / 1.4);
  const c = attempt('画海报', () => print(p, Math.round(w * P.dpr), { dpr: (w * P.dpr * 1.6) / 900 })); // 画不出来也要能往下走
  const h = c ? (w * c.height) / c.width : w * 1.4;
  const at = LEVELS.indexOf(G.L);
  go('sheet');
  paper('page', [0, 0, P.W, P.H], g => {
    clear('page');
    const mid = P.W / 2;
    const top = P.under + 12;
    box(g, 0, 0, P.W, P.H, 0, css.paper);
    box(g, mid - w / 2 + 5, top + 6, w, h, 0, css.b);
    if (c) {
      g.drawImage(c, mid - w / 2, top, w, h);
      drop(c);
    } else {
      box(g, mid - w / 2, top, w, h, 0, css.a);
      text(g, '海报没画出来', mid, top + h / 2, { ...label, size: 20, color: css.paper });
    }
    text(g, `第 ${+two(G.L)} 关　${G.L.name}`, mid, top + h + 34, { ...label, size: 18, color: css.ink });
    const y = top + h + 60;
    const look = { ink: css.ink, sheet: css.paper };
    if (at + 1 < FIRST) button(g, 'page', mid - 80, y, 160, 50, '下一关', () => open(at + 1), { ...look, big: true, size: 17 });
    else button(g, 'page', mid - 80, y, 160, 50, '去做真机体检', check, { ...look, big: true, size: 17 });
    const half = Math.min(148, (P.W - 44) / 2);
    button(g, 'page', mid - 8 - half, y + 64, half, 46, '存下海报', () => save(p), look);
    button(g, 'page', mid + 8, y + 64, half, 46, '回首页', home, look);
  });
}
const save = p => {
  const c = print(p, 1080, { dpr: 1.92 });
  share(c, () => drop(c));
};

// ---------- 体检 ----------
// 画多细由显卡定：拿第三关在两倍屏上画几遍，按像素数推算别的倍数，一帧不超过 11 毫秒的里面挑最细的
const pixel = new Uint8Array(4);
const drain = () => press.gl.readPixels(0, 0, 1, 1, press.gl.RGBA, press.gl.UNSIGNED_BYTE, pixel); // 等显卡真的画完
function cost(dpr, times = 6) {
  const L = LEVELS[2];
  const C = pieceOf(L, []).C;
  return aside(Math.round(P.W * dpr), Math.round(P.H * dpr), () => {
    const s = stage(L, C, initial(C), { W: P.W, H: P.H, dpr, area: area() });
    const once = i => draw(s, 1e6 + i * 16, dpr, [0, 0, 0, 0, 0, 0], 1 - BAND / P.H);
    s.scene.update(1e6, 0.016);
    once(0);
    drain();
    const t = now();
    for (let i = 1; i <= times; i++) once(i);
    drain();
    return (now() - t) / times;
  });
}
const scales = () => [...new Set([Math.min(3, P.ratio), 2.5, 2, 1.5])].filter(d => d <= P.ratio && d <= 3); // 从细到粗
function gauge() {
  const base = Math.min(2, P.ratio);
  const ms = attempt('量显卡', () => cost(base), 8);
  G.gauge = ms;
  const list = scales();
  fine(list.find(d => ms * (d / base) ** 2 <= 11) ?? list[list.length - 1]);
  console.log(`量完显卡：一帧 ${ms} 毫秒，画成 ${P.dpr} 倍`);
}
// 按固定大小画一幅，读回像素。体检拿它和电脑上画的比
function still(id, path, dpr = 1) {
  const [w, h] = [360, 640];
  const [W, H] = [w * dpr, h * dpr];
  const L = LEVELS.find(l => l.id === id);
  const C = pieceOf(L, []).C;
  let S = initial(C);
  for (const u of path) ({ S } = step(C, S, u));
  return aside(W, H, () => {
    const s = stage(L, C, S, { W: w, H: h, dpr, area: [20, 70, 340, 500], number: [18, 30, 46] });
    s.scene.update(1e6, 0.016);
    draw(s, 1e6, dpr, [0, 0, 0, 0, 0, 0], 2);
    const px = new Uint8Array(W * H * 4);
    press.gl.readPixels(0, 0, W, H, press.gl.RGBA, press.gl.UNSIGNED_BYTE, px);
    return { px, W, H };
  });
}
// 印一张不带字的海报，读回像素
function sheet() {
  const c = print(pieceOf(LEVELS[2], [0, 1, 2, 1, 3, 2]), 360, { dpr: 0.8, bare: true });
  const [W, H] = [c.width, c.height];
  const { data } = c.getContext('2d').getImageData(0, 0, W, H);
  drop(c);
  return { px: data, W, H };
}
const K = { G, P, press, audio, cost, scales, still, sheet, drain, open, act, home, tick, wipe, drop };
const check = () => {
  audio.quiet();
  G.look = LOOKS.canon;
  go('check');
  examine(K).catch(e => G.page === 'check' && trouble('体检', e)); // 半路走开的不算出错
};
K.check = check;

// ---------- 每一帧 ----------
const SKEW = [[-0.86, 0.5], [0.86, -0.5], [0.35, 0.94]];
let last = now();
// 显卡把画面收走了：屏幕全黑，代码还在跑，不报错也不闪退。连着两次都问到才算
let [beat, lost] = [0, 0];
function watch() {
  if (++beat % 60) return;
  lost = press.gl.isContextLost?.() === true ? lost + 1 : 0;
  if (lost === 2) trouble('画面', '显卡把画面收走了，所以是黑的。截完图，把微信从手机后台划掉再打开');
}
function tick() {
  const t = now();
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
  last = t;
  empty();
  watch();
  audio.idle();
  // 画面没变也每一帧都画：官方答复过，屏幕画布不画的那一帧，有的手机会黑掉或花掉
  if (G.page !== 'play') {
    cover(['page'], true);
    shown();
    if (G.boot === undefined) {
      G.boot = now() - born;
      attempt('读屏幕', drain);
      console.log(`首页画完了，用了 ${G.boot} 毫秒，读回来的颜色 ${pixel.slice(0, 3).join(',')}`); // 黑屏时看这里：不是 0,0,0，就是画好了、没显示上去
    }
    return;
  }
  G.spring.forEach((s, v) => {
    const off = !G.won && v < G.S.pos.length && G.S.pos[v] !== G.C.mark[v];
    const to = off ? SKEW[v].map(q => q * 8) : [0, 0];
    s.vx += ((to[0] - s.x) * 240 - s.vx * 25) * dt;
    s.vy += ((to[1] - s.y) * 240 - s.vy * 25) * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    if (Math.abs(s.vx) + Math.abs(s.vy) > 0.05) G.dirty = 2;
  });
  if (G.scene.update(t, dt)) G.dirty = 2;
  const over = ['strip', 'head', ...(G.tags ? ['tags'] : []), 'foot', 'note'];
  if (G.dirty <= 0) {
    press.reprint();
    cover(over);
    return;
  }
  G.dirty--;
  if (G.redo) {
    // 谱带只在走动的那几帧重画、重传
    const turn = clamp((t - G.stepAt) / 130);
    G.redo = strip.draw({ C: G.C, beats: G.stack.map(q => q.b), look: G.look, frac: turn, names: ['你', '它'], pad: 24, tell: [] }) || turn < 1;
    stripAt([0, P.H - BAND, P.W, LANE]);
    if (G.redo) G.dirty = Math.max(G.dirty, 1);
  }
  draw(G, t, P.dpr, flat(), 1 - BAND / P.H);
  cover(over);
}
let broken = 0;
function frame() {
  requestAnimationFrame(frame);
  try {
    const a = now();
    tick();
    G.js += now() - a;
    G.frames++;
    broken = 0;
  } catch (e) {
    if (++broken < 3) trouble('画面', e); // 一帧坏了别把整个游戏带走
  }
}

// ---------- 开始 ----------
const guard = f => (...a) => {
  try {
    return f(...a);
  } catch (e) {
    trouble('操作', e);
  }
};
listenTouch(
  guard((x, y) => {
    audio.unlock();
    if (G.auto) return true; // 体检自己在走，碰屏幕不算
    const b = hit(x, y);
    b?.f();
    return !!b || G.page !== 'play';
  }),
);
createInput(
  finger,
  guard((kind, d) => {
    if (G.page !== 'play' || G.auto) return;
    audio.unlock();
    if (kind === 'move') act(d);
    else if (kind === 'undo') undo();
    else if (kind === 'tap' && !G.won && !G.S.t && now() - G.since > 600) {
      G.poked = true; // 点棋盘不管用，得告诉人要滑。刚换过来的一小会儿不算：那是上一页按钮上多点的一下
      saying();
    }
  }),
);
// iPhone 高性能模式、iOS 17.5 以上：退到后台再回来，声卡叫不醒，官方说要关掉重开
const reopen = attempt('读系统', () => {
  const [, a, b] = /iOS (\d+)\.?(\d+)?/i.exec((wx.getDeviceInfo ?? wx.getSystemInfoSync)().system) ?? [];
  return !!GameGlobal.isIOSHighPerformanceMode && +a + +(b ?? 0) / 10 >= 17.5;
}, false);
let away = false;
wx.onShow(() => {
  G.dirty = 3;
  comeBack();
  if (away) G.trips++;
  if (away && reopen) audio.again();
  else audio.suspend(false);
  away = false;
});
wx.onHide(() => {
  away = true;
  letGo();
  audio.suspend(true);
});
attempt('监听来电', () => wx.onAudioInterruptionEnd(() => audio.suspend(false))); // 不看它报的状态，直接叫醒
gauge();
attempt('读存档', () => store.load()); // 不先读，重新打开就做体检会写成「过了 0 关」
G.review = kept(K); // 上次体检做到一半就断了的，或者做完没来得及截图的
home();
requestAnimationFrame(frame);
setTimeout(() => {
  attempt('开声卡', () => audio.open());
  need(LEVELS[0], pieceOf(LEVELS[0], []).C);
}, 60);
GameGlobal.probe = { G, P, remarks, act, undo, open, home, check, audio, tick, still, sheet, grid, SHOTS, cost, where, spoken }; // 只给测试用
