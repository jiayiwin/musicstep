// 玩一关：开局、走步、退步、重来。练习也在这里走。规则全在 core.js，这里只负责把一步变成动画、声音和存档。
import { DIRS, initial, step, won, pressed, heard, open as canEnter } from './core.js';
import { createScene } from './scene.js';
import { MODES, pickChord, voicing } from './music.js';
import { INST, endParts } from './audio.js';
import { G, go, $, opts, say, toBoard } from './state.js';
import { sayStep, sayBoard } from './say.js';
import { store } from './store.js';
import { LEVELS, deal, inChapter, solved, led, numberOf, two, ruleOf } from './course.js';
import { audio, strip, newSheet, show, frameBoard, paintBack } from './view.js';
import { pin } from './tags.js';
import { due, practise, tell, pass } from './lesson.js';
import { arrows } from './guide.js';
import { lookOf, modeOf, fieldOf, tuneOf, artOf } from './piece.js';
import { watch, rest, forget, closeHint, off } from './coach.js';

// 章名在哪一关前面翻开。头一章等解开第一关再报章名：先玩过，再告诉人这叫什么
const opening = l => l === (l.ch === 'canon' ? LEVELS[1] : inChapter(l.ch)[0]) && !solved(l);
export async function open(l, { card = opening(l), first = due(l) } = {}) {
  audio.quiet();
  if (card && !(await go.card(l))) return;
  await practise(first, l);
  await sheet(l);
  store.data.last = l.id;
  store.save();
}
export const sheet = l =>
  newSheet(
    () => {
      const d = deal(l);
      Object.assign(G, {
        L: d.L,
        C: d.C,
        skin: d.skin,
        rows: d.rows,
        tune: tuneOf(l, d),
        art: artOf(l),
        label: l.for ? '' : two(l), // 练习没有号码
      });
      G.scene = createScene(G.C, G.look, G.skin);
      if (l.for || LEVELS.indexOf(l) < 2) Object.assign(G.scene, { pace: 540, wall: 700 }); // 头一回看，都慢一点
      show('play');
      start();
      hud();
      frameBoard();
      paintBack();
      toBoard();
      say(`${l.for ? '' : `第 ${numberOf(l)} 关，`}${l.name}。${sayRule(l)}${sayBoard(G.C, G.S, G.skin)}`);
    },
    lookOf(l),
    fieldOf(l),
  );
const sayRule = l => (l.for ? '' : `${ruleOf(l)}。`);
function start() {
  const { C, L, scene } = G;
  Object.assign(G, {
    S: initial(C),
    stack: [],
    won: false,
    perform: -1,
    onBeat: null,
    stepAt: -1e9,
    fresh: false,
    chord: null,
    dropped: null,
    log: { tried: new Set(), since: performance.now(), steps: 0, bumps: 0 },
  });
  strip.reset();
  for (const u of store.half(L.id)) {
    const r = step(C, G.S, u);
    G.S = r.S;
    G.stack.push({ S: r.S, b: { act: r.act }, think: 0 });
    if (won(C, G.S)) {
      G.S = initial(C);
      G.stack = [];
      break;
    }
  } // 上次走到一半，接着走
  scene.paths = scene.ghost = null;
  scene.glow = [0, 0, 0];
  scene.set(G.S);
  queue();
  drone();
  forget();
  pin(L.for || !solved(L) ? L.tags : []);
  G.tell = led(L) ? ['你按的', '回声走的：照着上面，慢一拍'] : [];
  $('play').classList.remove('quiet');
  $('band').classList.remove('quiet');
  warm();
}
function warm() {
  // 这一关会用到的音先在后台算好
  const { C, tune, skin } = G;
  const jobs = [];
  C.start.forEach((_, v) => {
    for (let i = 0; i < C.n; i++) {
      jobs.push([INST[skin[v]], tune.at(v, i)]);
      for (let d = 0; d < 4; d++) jobs.push(['mute', tune.ghost(v, i, d)]);
    }
  });
  jobs.push(...endParts(tune.end));
  for (const c in MODES[modeOf(G.L)].chords) {
    const { bass, pad } = voicing(modeOf(G.L), c);
    jobs.push(['bass', bass], ...pad.map(m => ['pad', m]));
  }
  audio.prepare(jobs);
}
// 每个回声下一拍要做什么：方向、会不会撞；还是还没轮到它
export function queue() {
  const { C, S, scene } = G;
  const press = pressed(C, S.pos);
  scene.showNext = opts().arrows;
  scene.queue = C.voices.map((f, i) => {
    const v = i + 1;
    const d = heard(f, S.t, S.hist);
    return { v, d, stop: d >= 0 && !free(d, S.pos[v], press), wait: d < 0 && f.kind !== 'tape' && S.t < f.delay };
  });
  scene.trail = led(G.L) && !off() ? arrows(G.L.id, C, S) : []; // 按错了一下，先叫人退一步，不画新的路
  G.dirty = 2;
}
const free = (d, at, press) => canEnter(G.C, G.C.next[d][at], press, G.S.pos);
// 同一章里读法变了（晚一拍变成晚两拍），规则那行就贴成一张醒目的纸条
const changed = () => {
  const q = LEVELS[LEVELS.findIndex(l => l.id === G.L.id) - 1];
  return q?.ch === G.L.ch && ruleOf(q) !== ruleOf(G.L);
};
const line = text => {
  const s = document.createElement('span');
  s.textContent = text;
  return s;
};
function hud() {
  const { L } = G;
  const soft = !!L.for; // 是练习：底下那条纸拿来说话
  for (const id of ['play', 'band']) $(id).classList.toggle('soft', soft);
  $('lesson').hidden = !soft;
  $('p-name').textContent = L.name;
  $('p-no').textContent = soft ? '' : `第 ${+G.label} 关　`;
  $('p-rule').classList.toggle('new', !soft && changed());
  $('p-rule').replaceChildren(...(soft ? [] : ruleOf(L).split('；').map(line))); // 两个回声读法不同，各占一行
  rest();
  if (soft) tell();
  count();
}
export function count() {
  $('p-count').innerHTML = `${G.S.t}<small>步</small>`;
}

// 长按连走：只在前面走得通、上一步又没有新情况时继续。撞墙也算一拍，不能让长按替人撞
export const mayRun = u => !G.fresh && free(u, G.S.pos[0], pressed(G.C, G.S.pos));

// 鼠标点在你的哪一边：挨着的四格都算，没有格子的地方也算（那就是撞墙）；离得远的是 -1。点画在格子上的键帽，就是按那个键
export function toward([x, y]) {
  const { cells, next } = G.C;
  const on = (cx, cy) => {
    const [l, t] = G.cam.project(cx - 0.5, cy - 0.5);
    const [r, b] = G.cam.project(cx + 0.5, cy + 0.5);
    return x > l && x < r && y > t && y < b;
  };
  const [cap] = G.scene.trail;
  if (cap) {
    const [from, d] = cap;
    const to = cells[next[d][from]];
    if (on(to.x, to.y)) return d;
  }
  const me = cells[G.S.pos[0]];
  return DIRS.findIndex(([dx, dy]) => on(me.x + dx, me.y + dy));
}

export function act(u, now = performance.now()) {
  if (G.mode !== 'play' || G.won) return false;
  const { C, L, tune, skin, scene } = G;
  const before = G.S;
  const { S, act: moves } = step(C, before, u);
  const done = won(C, S);
  G.S = S;
  G.stack.push({ S, b: { act: moves }, think: now - G.log.since });
  G.log.since = now;
  G.dropped = null;
  G.fresh =
    pressed(C, before.pos) !== pressed(C, S.pos) ||
    !!C.pedal[S.pos[0]] ||
    S.pos.some((p, v) => p === C.mark[v] && before.pos[v] !== p);
  scene.set(S, moves, now);
  G.stepAt = now;
  G.nextOk = now + 78;
  queue();
  count();
  closeHint();
  // 撞墙弹的是「想去的那一格」的闷音：过几拍回声走通时，会替你把它弹出来。过关那一拍谁都不许是闷音
  audio.step(
    moves
      .map((a, v) => {
        const mute = a.bump && !done;
        return { voice: skin[v], mute, d: a.d, midi: mute ? tune.ghost(v, a.from, a.d) : tune.at(v, a.to) };
      })
      .filter(a => a.d >= 0),
  );
  sounds(before);
  say(sayStep(C, before, S, moves, skin));
  if (!done && S.t % 4 === 1) {
    const near = G.stack.slice(-3).flatMap(q => q.b.act.map((a, v) => tune.at(v, a.to)));
    const c = pickChord(modeOf(L), near, G.chord);
    G.chord = c.name;
    audio.chord(c.pad, c.bass);
  }
  if (done) L.for ? pass() : go.win();
  else keep(before, moves);
  return moves[0].bump;
}
// 局面变了：存下来，再看看有没有话要说
function keep(before, moves) {
  if (G.L.for) {
    tell();
    return;
  }
  store.keep(G.L.id, G.S.hist);
  watch(before, moves);
}
// 踏板的持续音跟着现在的站位走
const drone = () => audio.pedal(pressed(G.C, G.S.pos), MODES[modeOf(G.L)].tonic - 12);
function sounds(before) {
  const { C, S, L } = G;
  const a = pressed(C, before.pos);
  const b = pressed(C, S.pos);
  if (a !== b) {
    audio.fx(b & ~a ? 'up' : 'down', 0.4, { delay: 0.05 });
    audio.pedal(b, MODES[modeOf(L)].tonic - 12);
  }
  S.pos.forEach((p, v) => {
    if (p === C.mark[v] && before.pos[v] !== p) audio.fx('tick', 0.5, { delay: 0.07 });
  });
}
// 退掉的步子不会白费：走过的路记下来，过关时淡淡地印在海报上
const remember = q =>
  q.b.act.forEach((a, v) => {
    if (a.d >= 0 && !a.bump) G.log.tried.add(v * 1e4 + a.from * 100 + a.to);
  });
export function undo() {
  if (G.mode !== 'play' || G.busy || G.won) return;
  G.pending.length = 0;
  closeHint();
  const { C, scene } = G;
  if (!G.stack.length) {
    if (!G.dropped) return;
    G.stack = G.dropped; // 误按「从头来」也能退回去
    G.dropped = null;
    G.S = G.stack.at(-1).S;
    scene.set(G.S);
    queue();
    count();
    drone();
    keep();
    say('回到刚才那一步。');
    return;
  }
  const top = G.stack.pop();
  const before = G.S;
  const now = performance.now();
  remember(top);
  G.S = G.stack.at(-1)?.S ?? initial(C);
  G.fresh = false;
  scene.back(G.S, top.b.act, now);
  G.stepAt = -1e9;
  G.nextOk = now + 60;
  queue();
  count();
  audio.fx('tick', 0.35, { rate: 0.8 });
  sounds(before);
  keep();
  say('退了一步。');
}
export function restart() {
  if (G.mode !== 'play' || G.busy || G.won || !G.stack.length) return;
  G.stack.forEach(remember);
  G.dropped = G.stack;
  G.stack = [];
  G.S = initial(G.C);
  G.pending.length = 0;
  G.fresh = false;
  G.scene.set(G.S);
  strip.reset();
  queue();
  count();
  drone();
  audio.fx('paper', 0.35, { rate: 1.3 });
  forget();
  keep();
  say('从头来。');
}
