// 标题自己把规则演一遍。「对」字里的点是你，「位」字头上的圆环是回声：
// 点往右走两步，圆环慢一拍也走两步，两颗棋子归位，字就套准了。
import { compile, initial, step, won, DIRS } from './core.js';
import { camera } from './press.js';
import { YOU, ECHO, letteringWidth } from './letter.js';
import { G, clamp, motion } from './state.js';

const C = compile({
  grid: ['    ...', '       ', '...    '],
  echo: [{ kind: 'canon', delay: 1 }],
  start: [
    [0, 2],
    [4, 0],
  ],
  mark: [
    [2, 2],
    [6, 0],
  ],
});
const CELL = 30.25;
const PX = 100; // PX：一个场景单位 = 100 像素
let S = null;
let act = null;
let t0 = -1e9;
export const tops = [
  [0, 0],
  [0, 0],
]; // 两颗棋子的头顶现在在屏幕上的哪儿

export const solvedTitle = () => won(C, S);
export function reset(done) {
  S = done ? { ...initial(C), pos: [...C.mark] } : initial(C);
  act = null;
  t0 = -1e9;
  G.dirty = 2;
}
// 版面：字高、左上角。和 view.js 画字用的是同一套数
export const place = () => {
  const size = Math.min(G.W * 0.3, G.H * 0.42);
  return { size, x: (G.W - letteringWidth(size)) / 2, y: G.H * 0.19 };
};
// 走一步。不出声：这时候还没人碰过键盘，浏览器也不让出声
export function move(d) {
  const r = step(C, S, d);
  S = r.S;
  act = r.act;
  t0 = performance.now();
  G.dirty = 3;
}
// 哪块版已经对准：棋子归位了，那块版就归位
export const skew = v => (v > 1 || S?.pos[v] === C.mark[v] ? [0, 0] : v ? [12, -7] : [-12, 7]);

// 每一帧两颗棋子的样子。先把底下的墨挖空一圈，压在同色笔画上也看得见
export function pieces(now) {
  const { size, x, y } = place();
  const k = size / 100;
  const t = motion() ? clamp((now - t0) / 140) : 1;
  const e = 1 - (1 - t) ** 3;
  const out = [];
  const over = []; // 叠印上去，不挖别的版
  if (t < 1) G.dirty = 2;
  const put = (X, Y, r, half, a, b, kind, to = out) =>
    to.push(X / PX, Y / PX, 0, 0, r / PX, r / PX, half / PX, 0, a, b, 0, 1, kind, 0, 0, 0);
  [YOU, ECHO].forEach((q, v) => {
    const at = i => C.cells[i].x - C.cells[C.mark[v]].x;
    const a = act?.[v];
    let c = at(S.pos[v]);
    let up = 0;
    if (a && a.d >= 0 && !a.bump) {
      c = at(a.from) + (at(a.to) - at(a.from)) * e;
    } else if (a && a.d >= 0) {
      const s = Math.sin(t * Math.PI) * 0.2;
      c += DIRS[a.d][0] * s;
      up = DIRS[a.d][1] * s;
    }
    const X = x + (q.x + c * CELL) * k;
    const Y = y + (q.y + up * CELL) * k;
    const r = q.r * k;
    tops[v] = [X, Y - r];
    if (!v) {
      put(X, Y, r + 3, 0, 0, 0, 0);
      put(X, Y, r, 0, 1, 0, 0);
    } else {
      const w = (q.r - q.hole) * k;
      put(X, Y, r, w / 2, 0, 1, 1, over);
    }
  });
  const cam = camera({ cx: G.W / 2 / PX, cy: G.H / 2 / PX, scale: PX, tilt: 0, w: G.W, h: G.H });
  cam.bounds = [-1, -1, 1, 1];
  return { decals: new Float32Array(out), overs: new Float32Array(over), cam };
}
