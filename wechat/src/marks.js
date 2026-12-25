// 界面上几样自己画的小东西：键帽、滑块、套准十字、终曲贴纸。
import { round, now } from './plat.js';
import { document } from './dom.js';

// 键帽一直在自己一下一下地按：1.6 秒一回，到六成的时候往下沉。关了动画就不动
export function sunk(t = now()) {
  if (document.documentElement.cls.has('still')) return 0;
  const p = (t % 1600) / 1600;
  if (p < 0.62) return 0;
  const k = p < 0.76 ? (p - 0.62) / 0.14 : (1 - p) / 0.24;
  return k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
}
const shape = (g, x, y, w, h, r, fill) => {
  g.beginPath();
  round(g, x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
};
// 底下一块是键帽的厚度，上面一块是键面；里面的字由 box.js 接着写，三角在这里画
export function keycap(g, n) {
  const { x, y, w, h, s } = n;
  const d = s.beat ? s.deep * sunk() : 0;
  if (s.deep) {
    shape(g, x, y + s.deep, w, h, s.r, s.col);
    shape(g, x, y + d, w, h, s.r, s.col);
    shape(g, x + 2, y + d + 2, w - 4, h - 4, s.r - 2, s.face);
  } else {
    // 平的小键只描一圈边：它有时是半透明的，两块叠着画会透出底下那块
    g.beginPath();
    round(g, x + 1, y + 1, w - 2, h - 2, s.r - 1);
    g.strokeStyle = s.col;
    g.lineWidth = 2;
    g.stroke();
  }
  n.sink = d;
  if (n.glyph === undefined) return;
  const k = (s.deep ? (w > 40 ? 26 : 16) : 15) / 24;
  g.save();
  g.translate(x + w / 2, y + d + h / 2);
  g.rotate((n.glyph * Math.PI) / 180);
  g.scale(k, k);
  g.fillStyle = s.col;
  g.beginPath();
  g.moveTo(-6.5, -9.5);
  g.lineTo(9.5, 0);
  g.lineTo(-6.5, 9.5);
  g.closePath();
  g.fill();
  g.restore();
}
const dot = (g, x, y, r, fill) => {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
};
// 两个滑块，一个是你，一个是回声
export function slider(g, n, c) {
  const { x, y, w, h } = n;
  g.fillStyle = c.ink;
  g.fillRect(x, y + h / 2 - 1, w, 2);
  const at = x + 10 + (w - 20) * Math.min(1, Math.max(0, +n._value || 0));
  const mine = n.id === 'o-music';
  dot(g, at, y + h / 2, 10, mine ? c.b : c.a);
  if (mine) dot(g, at, y + h / 2, 5, c.paper);
}
// 套准十字：走到最短的
export function tick(g, { x, y, w, h }, color) {
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(x + w / 2, y + h / 2, w / 2 - 1, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(x, y + h / 2);
  g.lineTo(x + w, y + h / 2);
  g.moveTo(x + w / 2, y);
  g.lineTo(x + w / 2, y + h);
  g.stroke();
}
// 解开的终曲：红点套着蓝环
export function disc(g, { x, y, w, h }) {
  const [a, b, r] = [x + w / 2, y + h / 2, w / 2];
  dot(g, a, b, r * 0.84, '#1b3fd1');
  dot(g, a, b, r * 0.62, '#f4f7f9');
  dot(g, a, b, r * 0.46, '#f54352');
}
