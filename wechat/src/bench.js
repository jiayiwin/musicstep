// 量显卡、按固定大小画几幅拿来比。开场靠它决定画多细，真机体检靠它报数。
import { P, now, attempt } from './plat.js';
import { fine, aside, drop } from './glass.js';
import { press } from './view.js';
import { createScene } from './scene.js';
import { initial, step } from './core.js';
import { FIELDS, background } from './poster.js';
import { LEVELS, two } from './course.js';
import { pieceOf, print, lookOf, fieldOf, artOf } from './piece.js';

const { gl } = press;
const pixel = new Uint8Array(4);
export const drain = () => (gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel), pixel); // 等显卡真的画完
// 摆好一关的场景、镜头和底图
function stage(L, C, S, { W, H, dpr, area: a, number, band = 0 }) {
  const look = lookOf(L);
  const field = fieldOf(L);
  const scene = createScene(C, look);
  scene.set(S);
  const cam = scene.camera(W, H, scene.fit(W, H, a));
  const m = Math.ceil(8 * dpr);
  const bg = background(Math.round(W * dpr) + 2 * m, Math.round(H * dpr) + 2 * m, {
    ...artOf(L),
    field,
    night: look.night,
    cx: ((a[0] + a[2]) / 2) * dpr + m,
    cy: ((a[1] + a[3]) / 2) * dpr + m,
    unit: (Math.min(W, H - band) / 100) * dpr * 0.85,
    plain: false,
    aside: [26, 18],
    number: number && { text: two(L), x: number[0] * dpr + m, y: number[1] * dpr + m, h: number[2] * dpr },
  });
  press.setBackground(bg, m);
  drop(bg);
  const F = FIELDS[field];
  Object.assign(scene, { side: F.side, line: F.line, base: F.hole ?? F.f });
  return { look, field, scene, cam };
}
const flat = [0, 0, 0, 0, 0, 0];
const draw = ({ scene, cam, look, field }, t, dpr, cut) =>
  press.render({ ...scene.build(t), bgOff: flat, cast: FIELDS[field].cast, cam, look, dpr, print: { off: flat, dotOff: flat, reveal: [1, 1, 1], feed: 0, paperNext: look.paper, grain: 1, flat: 0, cut } });
// 拿第三关画几遍，平均一帧多少毫秒
export function cost(dpr, times = 6) {
  const L = LEVELS[2];
  const { C } = pieceOf(L, []);
  const band = 170;
  return aside(press, Math.round(P.W * dpr), Math.round(P.H * dpr), () => {
    const s = stage(L, C, initial(C), { W: P.W, H: P.H, dpr, area: [20, P.under + 26, P.W - 20, P.H - band - 104], band });
    s.scene.update(1e6, 0.016);
    const once = i => draw(s, 1e6 + i * 16, dpr, 1 - band / P.H);
    once(0);
    drain();
    const t = now();
    for (let i = 1; i <= times; i++) once(i);
    drain();
    return (now() - t) / times;
  });
}
export const scales = () => [...new Set([Math.min(3, P.ratio), 2.5, 2, 1.5])].filter(d => d <= P.ratio && d <= 3); // 从细到粗
export const gauge = { ms: 0 };
// 按固定大小画一幅，读回像素。体检拿它和电脑上画的比
export function still(id, path, dpr = 1) {
  const [w, h] = [360, 640];
  const [W, H] = [w * dpr, h * dpr];
  const L = LEVELS.find(l => l.id === id);
  const { C } = pieceOf(L, []);
  let S = initial(C);
  for (const u of path) ({ S } = step(C, S, u));
  return aside(press, W, H, () => {
    const s = stage(L, C, S, { W: w, H: h, dpr, area: [20, 70, 340, 500], number: [18, 30, 46] });
    s.scene.update(1e6, 0.016);
    draw(s, 1e6, dpr, 2);
    const px = new Uint8Array(W * H * 4);
    gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    return { px, W, H };
  });
}
// 印一张不带字的海报，读回像素
export function sheet() {
  const c = print(pieceOf(LEVELS[2], [0, 1, 2, 1, 3, 2]), 360, { dpr: 0.8, bare: true });
  const [W, H] = [c.width, c.height];
  const { data } = c.getContext('2d').getImageData(0, 0, W, H);
  drop(c);
  return { px: data, W, H };
}
// 画多细由显卡定：在两倍屏上画几遍，按像素数推算别的倍数，一帧不超过 11 毫秒的里面挑最细的
{
  const base = Math.min(2, P.ratio);
  gauge.ms = attempt('量显卡', () => cost(base), 8);
  const list = scales();
  fine(list.find(d => gauge.ms * (d / base) ** 2 <= 11) ?? list[list.length - 1]);
  console.log(`量完显卡：一帧 ${gauge.ms} 毫秒，画成 ${P.dpr} 倍`);
}
