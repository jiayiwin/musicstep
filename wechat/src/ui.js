// 在画布上写字、画按钮。按钮的位置记在 spots 里，手指落下时来查
import { round, now } from './plat.js';
const face = (g, size, bold) => (g.font = `${bold ? 'bold ' : ''}${size}px sans-serif`);
export function text(g, t, x, y, { size = 15, bold = true, color, align = 'left' } = {}) {
  face(g, size, bold);
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillStyle = color;
  g.fillText(t, x, y);
}
export const wide = (g, t, size, bold = true) => (face(g, size, bold), g.measureText(t).width);
// 按宽度折行：收尾的标点不甩到下一行开头，左引号不留在行尾，一串英文数字不从中间断开。
// 每个字多宽只量一次，记下来：手机上量一次要跨到原生那边，一页几千次就卡了
const known = {};
export function wrap(g, t, size, width, bold = true) {
  face(g, size, bold);
  const book = (known[size + (bold ? 'b' : '')] ??= {});
  const span = s => [...s].reduce((n, c) => n + (book[c] ??= g.measureText(c).width), 0);
  const out = [''];
  let used = 0;
  const line = s => (out.push(s), (used = span(s)));
  const add = s => {
    const w = span(s);
    const i = out.length - 1;
    if (used + w > width && !'，。：；、！？）」…'.includes(s)) {
      const open = /[「（]$/.exec(out[i])?.[0] ?? '';
      if (open) out[i] = out[i].slice(0, -1);
      line(open);
    }
    if (s === ' ' && !out[out.length - 1]) return;
    out[out.length - 1] += s;
    used += w;
  };
  for (const w of t.match(/[\w.<>,/~-]+|\n|./g) ?? []) {
    if (w === '\n') line('');
    else if (span(w) <= width) add(w);
    else for (const c of w) add(c);
  }
  return out;
}
export function box(g, x, y, w, h, r, fill) {
  g.beginPath();
  r ? round(g, x, y, w, h, r) : g.rect(x, y, w, h);
  g.fillStyle = fill;
  g.fill();
}
export function keycap(g, x, y, d, s, ink, page) {
  box(g, x, y, s, s + 2, 5, ink);
  box(g, x + 2, y + 1.5, s - 4, s - 5, 4, page);
  g.save();
  g.translate(x + s / 2, y + s / 2 - 0.5);
  g.rotate((d * Math.PI) / 2);
  g.fillStyle = ink;
  g.beginPath();
  g.moveTo(0, -s * 0.2);
  g.lineTo(s * 0.19, s * 0.14);
  g.lineTo(-s * 0.19, s * 0.14);
  g.closePath();
  g.fill();
  g.restore();
}
const spots = {};
// 整页换掉以后一小会儿不收点击：手快多点了几下，不能落到新一页的按钮上。从新一页真的上了屏幕算起，画得慢也挡得住。
// 被挡掉的那一下也重新计时，连着点四五下都漏不过去；最多挡一秒半，不会一直点不动
let turned = -1e9;
let since = -1e9;
let fresh = false;
const turn = page => page === 'page' && ((turned = since = now()), (fresh = true));
export const shown = () => fresh && ((turned = since = now()), (fresh = false));
export const settle = () => ((turned = -1e9), (fresh = false)); // 同一页里连着点的，不用等
export const spot = (page, x, y, w, h, f, t) => {
  spots[page].push({ x, y, w, h, f, t });
  turn(page);
};
export const clear = page => {
  spots[page] = [];
  turn(page);
};
export const wipe = () => Object.keys(spots).forEach(clear);
export function button(g, page, x, y, w, h, label, f, { ink, sheet, big, size = 16 }) {
  if (big) box(g, x, y, w, h, 3, ink);
  else {
    box(g, x, y, w, h, 3, ink);
    box(g, x + 1.5, y + 1.5, w - 3, h - 3, 2, sheet);
  }
  text(g, label, x + w / 2, y + h / 2 + 1, { size, color: big ? sheet : ink, align: 'center' });
  spot(page, x, y, w, h, f, label);
}
export const where = t => {
  for (const k in spots) for (const b of spots[k]) if (b.t === t) return [b.x + b.w / 2, b.y + b.h / 2];
  return null;
};
export const hit = (x, y) => {
  const t = now();
  const rash = Math.abs(t - turned) <= 350 && t - since < 1500;
  if (rash) turned = t;
  for (const k in spots) if (k !== 'page' || !rash) for (const b of spots[k]) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  return null;
};
