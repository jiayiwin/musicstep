// 求解器和规则互相对照：求解器给的每条解，用规则逐拍重走一遍必须过关；
// 小关卡再用最笨的穷举确认「最短」真的是最短。
import { compile, initial, step, won, key } from '../src/core.js';
import { solve } from '../src/solve.js';
let seed = Number(process.argv[2] ?? 1);
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = a => a[Math.floor(rnd() * a.length)];
const kinds = [
  () => [{ kind: 'canon', delay: 1 + Math.floor(rnd() * 3) }],
  () => [{ kind: 'canon', delay: 1 + Math.floor(rnd() * 3), mirror: pick(['v', 'both']) }],
  () => [{ kind: 'crab', delay: 2 + Math.floor(rnd() * 2) }],
  () => [
    { kind: 'canon', delay: 1 },
    { kind: 'canon', delay: 2 },
  ],
  () => [{ kind: 'crab', delay: 2 + Math.floor(rnd() * 2), mirror: 'both' }],
  () => [
    { kind: 'canon', delay: 1 },
    { kind: 'crab', delay: 2, mirror: 'both' },
  ],
  () => [{ kind: 'tape', keys: Array.from({ length: 2 + Math.floor(rnd() * 5) }, () => Math.floor(rnd() * 4)) }],
  () => [
    { kind: 'tape', keys: Array.from({ length: 1 + Math.floor(rnd() * 5) }, () => Math.floor(rnd() * 4)) },
    { kind: 'canon', delay: 1 },
  ],
  () => [{ kind: 'canon', delay: 1 + Math.floor(rnd() * 2), mirror: 'turn' }],
  () => [{ kind: 'slow', delay: 1 + Math.floor(rnd() * 3), mirror: pick(['none', 'both']) }],
  () => [{ kind: 'canon', delay: 1 + Math.floor(rnd() * 2), stride: 2 }],
  () => [{ kind: 'loop', delay: 2 + Math.floor(rnd() * 2) }],
  () => [{ kind: 'loop', delay: 3 }, { kind: 'slow', delay: 1, mirror: 'v' }],
];
const N = Number(process.argv[3] ?? 4000);
const D = 7;
let solved = 0;
let checked = 0;
let bad = 0;
let short = 0;
for (let i = 0; i < N; i++) {
  const w = 2 + Math.floor(rnd() * 3);
  const h = 2 + Math.floor(rnd() * 3);
  const chars = pick(['....', '....aA', '....aA1', '...a1', '..abAB', '...oe', '...pqr', '..._', '..aA_', '...~', '..~~aA', '..^>v<', '...x', '..xaA', '..oaA~']);
  const grid = Array.from({ length: h }, () =>
    Array.from({ length: w }, () => (rnd() < 0.2 ? ' ' : pick(chars))).join(''),
  );
  const echo = kinds[i % kinds.length]();
  if (i % 5 === 0) {
    // 记号格得成对，单独撒
    for (let k = 0; k < 2; ) {
      const y = Math.floor(rnd() * h);
      const x = Math.floor(rnd() * w);
      if (grid[y][x] === '@') continue;
      grid[y] = grid[y].slice(0, x) + '@' + grid[y].slice(x + 1);
      k++;
    }
  }
  const cells = [];
  grid.forEach((r, y) =>
    [...r].forEach((c, x) => {
      if (c !== ' ' && !/[A-D1-4oepqr@]/.test(c)) cells.push([x, y]);
    }),
  );
  if (cells.length < 3) continue;
  const V = echo.length + 1;
  const C = compile({
    grid,
    echo,
    stride: i % 11 === 0 ? 2 : 1,
    start: Array.from({ length: V }, () => pick(cells)),
    mark: Array.from({ length: V }, () => pick(cells)),
  });
  // 笨办法：按 core.key 判重的逐层展开，每一步都走 step()
  let layer = [initial(C)];
  let seen = new Set([key(C, layer[0])]);
  let best = won(C, layer[0]) ? 0 : -1;
  for (let d = 1; d <= D && best < 0; d++) {
    const nx = [];
    for (const S of layer)
      for (let u = 0; u < 4; u++) {
        const s = step(C, S, u).S;
        const k = key(C, s);
        if (seen.has(k)) continue;
        seen.add(k);
        if (won(C, s)) {
          best = d;
          break;
        }
        nx.push(s);
      }
    layer = nx;
  }
  // 更笨的办法：不判重，直接枚举（只到 5 步），用来检验判重键本身没有错并
  let raw = won(C, initial(C)) ? 0 : -1;
  if (raw < 0) {
    let L = [initial(C)];
    for (let d = 1; d <= 5 && raw < 0; d++) {
      const nx = [];
      for (const S of L)
        for (let u = 0; u < 4; u++) {
          const s = step(C, S, u).S;
          if (won(C, s)) raw = d;
          nx.push(s);
        }
      L = nx;
    }
  }
  const r = solve(C, initial(C), { maxDepth: D });
  checked++;
  if (r.len !== best || (raw >= 0 && raw !== best) || (raw < 0 && best >= 0 && best <= 5)) {
    bad++;
    if (bad < 4)
      console.log('不一致', { grid, echo, start: C.L.start, mark: C.L.mark, solver: r.len, slow: best, raw });
  }
  if (r.len > 0) {
    solved++;
    let S = initial(C);
    for (const u of r.path) S = step(C, S, u).S;
    if (!won(C, S)) {
      bad++;
      console.log('解走不通', grid, echo, r.path);
    }
    if (r.len >= 4) short++;
  }
}
console.log(`种子 ${process.argv[2] ?? 1}：${checked} 关，可解 ${solved}（其中 ≥4 步 ${short}），不一致 ${bad}`);
process.exit(bad ? 1 : 0);
