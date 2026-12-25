// 「怎么玩」里那块自己会演的小棋盘，画在一张小图层上。和网页版 src/demo.js 是同一幅画。
import { now } from './plat.js';
import { document } from './dom.js';
import { box } from './box.js';
import { hooks } from './view.js';
import { G } from './state.js';
import { tiles, wide } from './tiles.js';

const U = 52; // 一格多宽
const at = ({ x, y }) => [x * U + U / 2, y * U * 0.8 + U / 2];
let C = null;
let from = []; // 两颗棋子从哪走到哪
let to = [];
let since = 0;
let next = false;
const board = () => document.getElementById('h-board');
export function stage(c) {
  C = c;
  board().sketch = paint;
  board().tall = (c.h * 0.8 + 0.2) / c.w;
}
export function icon(id) {
  if (!wide(id)) return [];
  const e = document.createElement('i');
  e.className = 'tile';
  e.wide = wide(id);
  e.sketch = (g, n) => {
    g.save();
    g.translate(n.x, n.y);
    tiles(g, id, n.h, G.look);
    g.restore();
  };
  return [e];
}
const spot = v => {
  const t = document.documentElement.cls.has('still') ? 1 : Math.min(1, (now() - since) / 220);
  const e = 1 - (1 - t) ** 2;
  return [0, 1].map(i => (from[v] ?? to[v])[i] + (to[v][i] - (from[v] ?? to[v])[i]) * e);
};
export function pose(c, pos, arrow) {
  from = to.length ? [spot(0), spot(1)] : [];
  to = pos.slice(0, 2).map(p => at(c.cells[p]));
  since = now();
  next = arrow;
  board().stain();
}
hooks.frame.push(() => !document.getElementById('help').hidden && now() - since < 300 && board().stain());
const ring = (g, x, y, r, w, color, fill) => {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  if (fill) ((g.fillStyle = fill), g.fill());
  if (!w) return;
  g.lineWidth = w;
  g.strokeStyle = color;
  g.stroke();
};
function paint(g, n, c) {
  if (!C || !to.length) return;
  const k = n.w / (C.w * U);
  g.save();
  g.translate(n.x, n.y);
  g.scale(k, k);
  for (const q of C.cells) {
    const [x, y] = at(q);
    box(g, x - U / 2 + 2, y - U / 2 + 2, U - 4, U - 4, 5, '#f4f7f9');
  }
  C.mark.slice(0, 2).forEach((p, v) => {
    const [x, y] = at(C.cells[p]);
    const color = v ? '#1b45d6' : '#ff4655';
    ring(g, x, y, v ? 15 : 10, 2.2, color);
    g.beginPath();
    g.moveTo(x - 20, y);
    g.lineTo(x + 20, y);
    g.moveTo(x, y - 20);
    g.lineTo(x, y + 20);
    g.stroke();
  });
  const [ex, ey] = spot(1);
  ring(g, ex, ey, 15, 7, '#1b45d6', '#f4f7f9');
  if (next) {
    g.beginPath();
    g.moveTo(ex - 4, ey - 6);
    g.lineTo(ex + 6, ey);
    g.lineTo(ex - 4, ey + 6);
    g.closePath();
    g.fillStyle = '#1b1347';
    g.fill();
  }
  const [mx, my] = spot(0);
  ring(g, mx, my, 11, 0, '', '#ff4655');
  g.restore();
}
