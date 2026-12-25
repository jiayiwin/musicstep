// 小游戏这一边：网页版 src/host.js 里的每一样，换成手机上的做法。页面的那棵树也在这里种下，要赶在别的模块找它之前。
import { P, makeCanvas, now, finger as board, buzz, hear, trouble } from './plat.js';
import { document, plant, leaf } from './dom.js';
import { room, compose, inked } from './glass.js';
import { coast } from './hand.js';
import { TREE } from './leaf.js';

document.body.append(...TREE.map(plant));
const $ = id => document.getElementById(id);

export const want = () => null; // 小游戏没有网址可带开关
export const finger = true;
export const calm = () => false; // 微信不告诉我们系统要不要少放动画，设置里自己选

export const cv = room;
export const pad = board;
export const tape = makeCanvas();
$('strip').pic = tape;
export { inked };
export const hoard = 1.2e7;
export const size = () => [P.W, P.H];
export const ratio = () => P.dpr;
export const sharp = () => P.dpr;
export const rim = P; // top 胶囊的上沿，foot 底下的横条
export const steady = true;
export const present = compose;

let broken = 0;
export const spent = { js: 0, frames: 0 }; // 脚本每帧用了多久，体检时看
export const tail = []; // 一帧画完以后顺便做的
export function loop(f) {
  const turn = () => {
    requestAnimationFrame(turn);
    try {
      const t = now();
      coast();
      f(t);
      for (const g of tail) g();
      spent.js += now() - t;
      spent.frames++;
      broken = 0;
    } catch (e) {
      if (++broken < 3) trouble('画面', e); // 一帧坏了别把整个游戏带走
    }
  };
  requestAnimationFrame(turn);
}
export const grab = () => {};
export const shakes = true;
export const feel = buzz;

// 占位的那一格留着，把印好的贴上去就行，不用整页重排
export function mount(at, c) {
  at.pic = c;
  at.stain();
  return at;
}
export function roll(box, c, ms) {
  const n = leaf(c);
  if (ms) {
    n.roll = { at: now(), ms };
    if (!box.kids.length) box.roll = { ...n.roll }; // 头一张：影子跟着纸一起摊开
  }
  box.append(n);
  // 摊平以后，压在底下的就看不见了
  setTimeout(() => {
    if (n.up !== box) return;
    for (const k of box.children.slice(0, box.kids.indexOf(n))) k.remove();
  }, ms + 60);
}
export function engrave(k, turn) {
  k.glyph = turn;
  k.stain();
}
export function away(f) {
  hear('hide', () => ((document.hidden = true), f(true)));
  hear('show', () => ((document.hidden = false), f(false)));
}
export const probe = {};
export const expose = (name, o) => (probe[name] = o); // 给测试用的把手
