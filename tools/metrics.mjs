// 一条解「有多少意思」：数里面真正用到回声的时刻。选关和检查关卡的工具用。
import { compile, initial, trace } from '../src/core.js';
import { solve } from '../src/solve.js';

export function analyse(C, path) {
  const beats = trace(C, path);
  const V = C.start.length;
  const lead = beats.map(b => b.act[0]);
  let plant = 0;
  let plantBridge = 0;
  let holdA = 0;
  let holdB = 0;
  let echoBump = 0;
  let leadBump = 0;
  let unison = 0;
  let offsets = new Set();
  const used = new Set();
  beats.forEach((b, t) => {
    const press = b.before.pos.map(p => C.pedal[p]);
    if (b.act[0].bump) leadBump++;
    b.act.forEach((a, v) => {
      if (a.src < 0) return;
      if (v > 0) {
        const src = lead[a.src];
        if (src.bump && !a.bump) {
          plant++;
          const to = C.next[src.d][src.from];
          if (to >= 0 && C.bridge[to]) plantBridge++;
        }
        if (!src.bump && a.bump) echoBump++;
      }
      const br = !a.bump && C.bridge[a.to];
      if (br && br < 16) {
        // 这一步踏上了桥：是谁踩着踏板？
        used.add(a.to);
        press.forEach((p, w) => {
          if (w !== v && p & br) {
            if (v === 0) holdB++;
            else holdA++;
          }
        });
      }
    });
    const c = b.after.pos.map(p => C.cells[p]);
    offsets.add(
      c
        .slice(1)
        .map(q => `${q.x - c[0].x},${q.y - c[0].y}`)
        .join('|'),
    );
    if (V === 2 && b.after.pos[0] === b.after.pos[1]) unison++;
  });
  return {
    len: path.length,
    plant,
    plantBridge,
    holdA,
    holdB,
    echoBump,
    leadBump,
    unison,
    offsets: offsets.size,
    bridgesUsed: used.size,
  };
}
// 去掉某种东西以后还能不能过、变没变：用来判断每个元件是不是真的必要
export function necessity(L, base, opt) {
  const out = {};
  const letters = new Set(L.grid.join('').match(/[A-D1-4oepqr~^>v<x_@]/g) ?? []);
  const len = grid => {
    const C = compile({ ...L, grid });
    return solve(C, initial(C), opt).len;
  };
  for (const ch of letters) {
    const under = [...L.start, ...L.mark].some(([x, y]) => L.grid[y][x] === ch); // 起点、靶子就在它上面，挖不掉
    out[ch] = { asFloor: len(L.grid.map(r => r.replaceAll(ch, '.'))), asVoid: under ? -1 : len(L.grid.map(r => r.replaceAll(ch, ' '))), base };
  }
  return out;
}
export function show(L, path) {
  const C = compile(L);
  const names = ['你', '回', '三'];
  const N = '上右下左';
  const beats = trace(C, path);
  return beats
    .map(
      (b, t) =>
        `${String(t + 1).padStart(2)} ${b.act.map((a, v) => `${names[v]}${a.d < 0 ? '·' : N[a.d]}${a.bump ? '×' : ' '}(${C.cells[a.to].x},${C.cells[a.to].y})`).join('  ')}`,
    )
    .join('\n');
}
export function draw(L) {
  const g = L.grid.map(r => [...r]);
  const over = {};
  const put = (p, s) => {
    const k = p.join();
    over[k] = (over[k] ?? '') + s;
  };
  L.start.forEach((p, i) => put(p, 'PEF'[i]));
  L.mark.forEach((p, i) => put(p, 'xyz'[i]));
  return g
    .map((r, y) =>
      r
        .map((c, x) => {
          const o = over[`${x},${y}`] ?? '';
          return ((c === '.' && o ? '' : c === ' ' ? ' ' : c) + o).padEnd(4, ' ');
        })
        .join(''),
    )
    .join('\n');
}
