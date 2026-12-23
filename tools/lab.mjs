// 出题实验室：一关的全部体检项目。check.mjs 把结果说成话，出题脚本直接拿来当筛子。
import { compile, initial, step, won, key, pressed, open, readIndex } from '../src/core.js';
import { solve } from '../src/solve.js';
import { analyse, necessity } from './metrics.mjs';
import { tuning, compose } from '../src/music.js';

const LIMIT = { maxDepth: 60, maxStates: 1.5e6 };
export const ARROW = '↑→↓←';
export const arrows = path => path.map(u => ARROW[u]).join('');
export const parse = s => [...s].map(c => Math.max('URDL'.indexOf(c), ARROW.indexOf(c)));
export const best = (L, o = LIMIT) => {
  const C = compile(L);
  return solve(C, initial(C), o);
};
// 整张局面图：从开局能走到的所有局面里，哪些已经不可能过关
export function graph(L, cap = 250000) {
  const C = compile(L);
  const index = new Map();
  const states = [];
  const out = [];
  const depth = [];
  const add = (S, d) => {
    const k = key(C, S);
    let i = index.get(k);
    if (i === undefined) {
      index.set(k, (i = states.length));
      states.push(S);
      depth.push(d);
    }
    return i;
  };
  add(initial(C), 0);
  for (let i = 0; i < states.length; i++) {
    if (states.length > cap) return null;
    out[i] = won(C, states[i]) ? [] : [0, 1, 2, 3].map(u => add(step(C, states[i], u).S, depth[i] + 1));
  }
  const into = states.map(() => []);
  out.forEach((a, i) => a.forEach(j => into[j].push(i)));
  const alive = new Uint8Array(states.length);
  const q = [];
  states.forEach((S, i) => {
    if (won(C, S)) {
      alive[i] = 1;
      q.push(i);
    }
  });
  for (let h = 0; h < q.length; h++)
    for (const p of into[q[h]])
      if (!alive[p]) {
        alive[p] = 1;
        q.push(p);
      }
  const dead = states.map((_, i) => i).filter(i => !alive[i]);
  return {
    states: states.length,
    dead: dead.length / states.length,
    soonest: dead.length ? Math.min(...dead.map(i => depth[i])) : 0, // 最快几步能把自己走死
    trap: dead.length ? dead.filter(i => states[i].pos[0] === C.mark[0]).length / dead.length : 0, // 走死时你正站在自己标记上（看着像成功了一半）
  };
}

// 影子测试：把「读按键」换成常见的「照抄你实际走过的路」（你撞墙的那拍它歇着）。能过且步数差不多 = 没用到本作独有的规则
export function shadow(L, maxDepth = 40, cap = 200000) {
  const C = compile(L);
  const span = Math.max(...C.voices.map(f => (f.kind === 'crab' ? 2 * f.delay : f.delay)));
  const phase = t =>
    C.voices.map(f => (f.kind === 'crab' ? (t < f.delay ? t : f.delay + (t % f.delay)) : Math.min(t, f.delay))).join();
  const id = S => `${phase(S.t)}|${S.pos}|${S.hist.slice(-span).join('')}`;
  let layer = [initial(C)];
  const seen = new Set([id(layer[0])]);
  for (let d = 1; d <= maxDepth && layer.length && seen.size < cap; d++) {
    const next = [];
    for (const S of layer)
      for (let u = 0; u < 4; u++) {
        const press = pressed(C, S.pos);
        let rec = 4;
        const pos = S.pos.map((from, v) => {
          const f = v ? C.voices[v - 1] : null;
          const r = v ? readIndex(f, S.t) : 0;
          const heard = v ? (r < 0 ? 4 : (S.hist[r] ?? 4)) : u;
          if (heard === 4) return from;
          const to = C.next[v ? f.map[heard] : u][from];
          if (!open(C, to, press, S.pos)) return from;
          if (!v) rec = u;
          return to;
        });
        const T = { t: S.t + 1, pos, hist: [...S.hist, rec] };
        const k = id(T);
        if (seen.has(k)) continue;
        if (pos.every((p, i) => p === C.mark[i])) return d;
        seen.add(k);
        next.push(T);
      }
    layer = next;
  }
  return -1;
}

// 换读法：玩家带着旧想法进来，照旧想出来的最短解能不能直接混过去
export function oldReading(L, par) {
  const f = L.echo[0];
  if (L.echo.length > 1 || f.kind === 'tape' || (f.kind === 'canon' && !f.mirror)) return null;
  const canon = mirror => ({ kind: 'canon', delay: f.delay, ...(mirror && { mirror }) });
  const tries = [canon(), ...(f.kind === 'crab' ? [canon('both'), canon('v')] : [])];
  return tries.map(e => ({
    as: e.mirror === 'v' ? '倒影' : e.mirror ? '全反' : '卡农',
    len: best({ ...L, echo: [e] }).len,
    fits: carry(L, [e], par + 1),
  }));
}
// 两套读法同时推进：有没有同一串键（不超过 limit 步），在两边都过关。只比一条最短解会漏掉两三成
export function carry(L, echo, limit, cap = 6e5) {
  const A = compile(L);
  const B = compile({ ...L, echo });
  const seen = new Set();
  let layer = [[initial(A), initial(B)]];
  for (let t = 0; t < limit && layer.length; t++) {
    const next = [];
    for (const [a0, b0] of layer)
      for (let u = 0; u < 4; u++) {
        const a = step(A, a0, u).S;
        const b = step(B, b0, u).S;
        const done = [won(A, a), won(B, b)];
        if (done[0] && done[1]) return a.hist;
        if (done[0] || done[1]) continue; // 一边先过关就停在那儿了，另一边走不下去
        const k = key(A, a) + '#' + key(B, b);
        if (seen.has(k) || seen.size > cap) continue;
        seen.add(k);
        next.push([a, b]);
      }
    layer = next;
  }
  return null;
}
// 赋格：去掉一个回声，最短步数变不变（不变 = 那个人是跟班）
export const withoutVoice = L =>
  L.echo.length < 2
    ? null
    : L.echo.map((_, k) => {
        const cut = a => a.filter((_, i) => i !== k + 1);
        return best({ ...L, echo: L.echo.filter((_, i) => i !== k), start: cut(L.start), mark: cut(L.mark) }).len;
      });
// 禁掉「你撞墙而它走通」以后还能不能过：衡量「铺路」这件事是不是必须
export function withoutPlant(L, maxDepth = 40, cap = 250000) {
  const C = compile(L);
  const id = S => key(C, S) + S.bumps.slice(-6).join('');
  let layer = [{ ...initial(C), bumps: [] }];
  const seen = new Set([id(layer[0])]);
  for (let d = 1; d <= maxDepth && layer.length && seen.size < cap; d++) {
    const next = [];
    for (const S of layer)
      for (let u = 0; u < 4; u++) {
        const r = step(C, S, u);
        const bumps = [...S.bumps, r.act[0].bump ? 1 : 0];
        if (r.act.some((a, v) => v && a.src >= 0 && bumps[a.src] && !a.bump)) continue;
        const T = { ...r.S, bumps };
        const k = id(T);
        if (seen.has(k)) continue;
        if (won(C, T)) return d;
        seen.add(k);
        next.push(T);
      }
    layer = next;
  }
  return -1;
}
export function luck(L, plays = 300, len = 120) {
  // 瞎走能蒙对的比例
  const C = compile(L);
  let s = 12345;
  let ok = 0;
  const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < plays; i++) {
    let S = initial(C);
    for (let t = 0; t < len; t++) {
      S = step(C, S, Math.floor(r() * 4)).S;
      if (won(C, S)) {
        ok++;
        break;
      }
    }
  }
  return ok / plays;
}
// 听感：终点音程协不协和，有没有长串同音，有没有谁都没动的拍子
export function music(L, path) {
  const C = compile(L);
  const tune = tuning(C, L.ch ?? 'canon');
  const notes = compose(C, path, L.ch ?? 'canon', tune).notes;
  let run = 1;
  let long = 1;
  let still = 0;
  let S = initial(C);
  let prev = null;
  for (const u of path) {
    const r = step(C, S, u);
    if (r.act.every(a => a.d < 0 || a.bump)) still++;
    if (prev !== null && !r.act[0].bump) {
      const p = tune.at(0, r.act[0].to);
      run = p === prev ? run + 1 : 1;
      long = Math.max(long, run);
      prev = p;
    } else if (prev === null) prev = tune.at(0, r.act[0].to);
    S = r.S;
  }
  return { lands: tune.lands, strict: tune.strict !== false, still, long, notes: notes.length };
}
export function report(L, { deep = true } = {}) {
  const C = compile(L);
  const r = solve(C, initial(C), LIMIT);
  if (r.len < 0) return { ok: false, over: r.over };
  const m = analyse(C, r.path);
  const free = (x, y) => ![...L.start, ...L.mark].some(p => p[0] === x && p[1] === y);
  const extra = [];
  L.grid.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === ' ' || !free(x, y)) return;
      const s = best({ ...L, grid: L.grid.map((q, i) => (i === y ? q.slice(0, x) + ' ' + q.slice(x + 1) : q)) });
      if (s.len === r.len && s.ways <= r.ways) extra.push([x, y]);
    }),
  );
  const nec = necessity(L, r.len, LIMIT);
  const idle = Object.entries(nec)
    .filter(([, n]) => n.asFloor === r.len || n.asVoid === r.len)
    .map(([c]) => c);
  const selfdoor = C.cells.some((_, i) => C.pedal[i] && C.next.some(d => d[i] >= 0 && C.bridge[d[i]] === C.pedal[i]));
  return {
    ok: true,
    par: r.len,
    ways: r.ways,
    path: r.path,
    cells: C.n,
    ...m,
    extra,
    idle,
    selfdoor,
    old: oldReading(L, r.len),
    solo: withoutVoice(L),
    music: music(L, r.path),
    shadow: shadow(L),
    ...(deep && { noPlant: withoutPlant(L), luck: luck(L), graph: graph(L) }),
  };
}
