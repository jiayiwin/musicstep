// 给每一关挑一张「方向 → 音高」的键盘：node tools/tune.mjs <关卡.json 或 src/levels.js> [--all]
// 旋律由玩家走出来，这里能选的只是「往上升几级、往右升几级」。用最短解当样本，挑终点协和、
// 同时响的音好听、旋律不原地打转也不乱跳的那一张。[2, 1] 是默认，差不多好就用它。
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { compile } from '../src/core.js';
import { compose, tuning } from '../src/music.js';
import { best } from './lab.mjs';

const STEPS = [
  [2, 1],
  [1, 2],
  [3, 1],
  [1, 3],
  [3, 2],
  [2, 3],
];
const LOW = [-5, -7, -3, -8, -2, -10];
const HIGH = [5, 3, 7, 2, 0, 8];
// 默认的排第一。倒影的移高由对称轴决定，不能另选；卡农、逆行、赋格可以
const options = L =>
  STEPS.flatMap(s =>
    L.echo.length > 1
      ? [s, ...LOW.flatMap(a => HIGH.map(b => [...s, a, b]))]
      : L.echo[0].mirror === 'v'
        ? [s]
        : [s, ...LOW.slice(1).map(a => [...s, a])],
  );
const GOOD = { 0: 0.55, 3: 1, 4: 1, 5: 0.6, 7: 0.9, 8: 0.95, 9: 0.95 }; // 同时响的两个音差几个半音各得几分；大二度、小七度 0 分
export function rate(L, path, keys) {
  const C = compile(L);
  const tune = tuning(C, L.ch, keys);
  const { notes } = compose(C, path, L.ch, tune);
  const T = path.length;
  const at = (t, v) => notes.find(q => q.beat === t && q.who === v);
  let harmony = 0;
  let pairs = 0;
  let parallel = 0;
  for (let t = 0; t < T; t++)
    for (let a = 0; a < C.start.length; a++)
      for (let b = a + 1; b < C.start.length; b++) {
        const p = at(t, a);
        const q = at(t, b);
        if (!p || !q) continue;
        const gap = Math.abs(p.stand - q.stand) % 12;
        harmony += GOOD[gap] ?? 0;
        pairs++;
        const p1 = at(t + 1, a);
        const q1 = at(t + 1, b);
        if (p1 && q1 && (gap === 0 || gap === 7) && Math.abs(p1.stand - q1.stand) % 12 === gap && p1.stand !== p.stand)
          parallel++; // 平行八度、平行五度
      }
  const me = notes.filter(q => q.who === 0 && !q.mute).map(q => q.midi);
  const jump = me.slice(1).map((m, i) => Math.abs(m - me[i]));
  const range = Math.max(...me) - Math.min(...me);
  const all = tune.table.flat();
  const wide = Math.max(...all) - Math.min(...all);
  const leap = jump.filter(j => j > 9).length;
  const same = jump.filter(j => j === 0).length;
  const last = jump.at(-1) ?? 0;
  const score =
    (tune.lands ? 3 : 0) +
    (tune.strict === false ? -0.6 : 0) +
    2 * (pairs ? harmony / pairs : 0.7) -
    0.5 * parallel -
    0.35 * leap -
    0.3 * same -
    (range > 17 ? (range - 17) * 0.1 : 0) -
    (range < 4 ? 0.5 : 0) -
    (wide > 40 ? (wide - 40) * 0.15 : 0) -
    (keys.length > 2 ? 0.2 : 0) +
    (last > 0 && last <= 4 ? 0.3 : 0);
  return {
    keys,
    score,
    lands: tune.lands,
    strict: tune.strict !== false,
    harmony: pairs ? harmony / pairs : 1,
    parallel,
    leap,
    same,
    range,
  };
}
export function choose(L) {
  const path = best(L).path;
  const all = options(L).map(k => rate(L, path, k));
  const top = all.reduce((a, b) => (b.score > a.score + 1e-9 ? b : a));
  return { path, all, pick: all[0].lands && top.score - all[0].score < 0.45 ? all[0] : top };
}

if (process.argv[1].endsWith('tune.mjs')) {
  const file = process.argv[2];
  const levels = file.endsWith('.js')
    ? (await import(pathToFileURL(file))).LEVELS
    : JSON.parse(readFileSync(file, 'utf8'));
  const show = r =>
    `[${r.keys}] ${r.score.toFixed(2)}${r.lands ? '' : ' 不协和'}${r.strict ? '' : ' 倒影不严格'} 和声 ${r.harmony.toFixed(2)} 平行 ${r.parallel} 大跳 ${r.leap} 同音 ${r.same} 音域 ${r.range}`;
  for (const L of levels) {
    if (L.tape) continue;
    const { all, pick } = choose(L);
    console.log(
      `${(L.id ?? '?').padEnd(6)} ${L.name ?? ''}\n   默认 ${show(all[0])}\n   选用 ${show(pick)}${L.keys && String(L.keys) !== String(pick.keys) ? `   ← 现在写的是 [${L.keys}]` : ''}`,
    );
    if (process.argv.includes('--all'))
      all
        .sort((a, b) => b.score - a.score)
        .slice(0, 8)
        .forEach(r => console.log('      ' + show(r)));
  }
}
