// 样式：网页版 style.css 里竖着拿手机的那一套，抄成 box.js 认得的写法。后写的盖过先写的。
// 上下留的地方不一样：右上角有微信的胶囊，底下有横条。
import { P, round } from './plat.js';
import { document, vars } from './dom.js';
import { keycap, disc, slider, tick } from './marks.js';

const $ = id => document.getElementById(id);
const num = v => parseFloat(v) || 0;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const DAY = { paper: '#f4f7f9', a: '#ff4655', b: '#1b45d6', ink: '#1b1347', field: '#1b45d6', rim: '#1b45d6', fg: '#f4f7f9' };
// 颜色掺水：#rrggbb 加上透明度
export const tint = (hex, a) => `rgba(${[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(',')},${a})`;
export function palette() {
  const c = { ...DAY, W: P.W, H: P.H, top: P.top, under: P.under, right: P.right, foot: P.foot };
  for (const k in DAY) if (vars[k]) c[k] = vars[k];
  for (const k of ['band', 'lane', 'nx', 'ny', 'nw']) c[k] = num(vars[k]);
  if (c.rim === 'transparent') c.rim = null; // 纸还没印好，字先不描边
  c.edge = vars.blend === 'screen' ? tint(c.ink, 0.45) : ''; // 黑纸上，纸条和底一个颜色，描个边
  c.key = Object.values(c).join();
  // 几处要用到的尺寸
  c.sign = Math.min(c.W * 0.3, c.H * 0.42); // 标题的字
  c.poster = Math.min(c.H * 0.62, c.W * 1.22, c.H - c.under - c.foot - 206); // 过关海报多高
  c.side = Math.max((c.poster * 5) / 7, 286);
  c.tile = Math.min((c.W - 32 - 24) / 4, 150); // 墙上一格
  c.wide = 4 * c.tile + 24;
  return c;
}
const own = (n, k) => {
  // 写在某一块上的 --xx，从里往外找
  for (let q = n; q; q = q.up) if (q.vars?.[k] !== undefined) return q.vars[k];
  return undefined;
};
const FILL = { l: 0, t: 0, r: 0, b: 0 };
const NONE = { off: true };
const WALL = '#b9bdc6';
const DARK = '#17132e';
const busy = () => !$('b-dead').hidden || !$('hint').hidden; // 提示框、「走不通了」摆着的时候，说明先收起来
const covered = () => !$('menu').hidden || !$('help').hidden; // 弹窗摊开时，底下的字和按钮收起来，免得从边上露出半截
const cardX = (c, n) => {
  const many = num(own(n, 'n')) || 2;
  const s = Math.min(c.W * 0.34, c.H * 0.46, (c.W * 0.92) / many);
  return { s, l: c.W / 2 - s * (many / 2 - 0.04) };
};
const lined = c => (c.edge ? [1.5, c.edge] : null);

export const RULES = [
  ['html, body', c => ({ w: c.W, h: c.H, col: c.ink, pe: 'none' })],
  ['.sr, #live, #no-gl, #gl, #t-who, claude-share', NONE],
  ['h1, h2, h3, h4, b', { fw: 1 }],
  ['button', { dir: 'text', ta: 'center', vc: true, p: [9, 14], minH: 44, r: 2 }],
  ['.big', c => ({ bg: c.ink, col: c.paper, fw: 1, p: [9, 26], sink: 2 })],
  ['.row', { dir: 'row', wrap: true, gap: 8, align: 'center' }],
  ['.row button:not(.big), .col button:not(.big)', { fw: 1 }],
  ['kbd', { fs: 11, fw: 1 }],
  ['.foot', { fs: 14 }],
  ['#board', { abs: FILL, pe: 'auto' }],

  // ---------- 玩一关 ----------
  ['#play', c => ({ abs: FILL, col: c.fg })],
  ['#play button, #play .hint', { pe: 'auto' }],
  ['.tags', { abs: FILL }],
  ['.tags span', { lay: true, bleed: 8, abs: { l: 0, t: 0 }, p: [1, 8], r: 2, fs: 14, lh: 1.5, fw: 1 }],
  ['.tags .who', c => ({ shift: [-0.5, -1, 0, -5], bg: c.ink, col: c.paper, paint: (g, n) => spike(g, n.x + n.w / 2, n.y + n.h - 1, 0, 5, c.ink) })],
  ['.tags .what', c => ({ shift: [-0.5, 0, 0, 4], bg: c.ink, col: c.paper })],
  ['.tags .side', c => ({ shift: [0, -0.5, 9, 0], paint: (g, n) => spike(g, n.x + 1, n.y + n.h / 2, 1, 6, c.ink) })],
  ['.slug', c => ({ lay: true, bleed: 3, abs: { l: c.nx + c.nw + 18, t: c.ny - 3 }, maxW: c.right - c.nx - c.nw - 24 })],
  ['#play.soft .slug', c => ({ abs: { l: c.nx, t: c.ny - 3 }, maxW: c.right - c.nx - 8 })],
  ['.nm', c => ({ fs: 20, lh: 1.2, halo: c.rim })],
  ['.rule', c => ({ m: [4, 0, 0], fs: 14, halo: c.rim })],
  ['.rule span', { keep: true }],
  ['.rule.new', c => ({ fit: true, m: [6, 0, 0], p: [3, 10], bg: c.fg, col: c.field, fw: 1, halo: null })],
  ['.note', (c, n) => (n.kids.length ? { lay: true, bleed: 3, fade: 300, abs: { b: c.band + 14 }, dir: 'text', maxW: c.W - 32, ta: 'center', fs: 15, fw: 1, p: [6, 14], r: 2, bal: true, keep: true, halo: c.rim, op: busy() ? 0 : 1 } : NONE)],
  ['.note.now', c => ({ bg: c.paper, col: c.ink, halo: null, bd: lined(c) })],
  ['.then', { atom: true, dir: 'row', align: 'center', m: [0, 0, 0, 3] }],
  ['.dead', c => ({ lay: true, bleed: 3, abs: { b: c.band + 12 }, bg: c.ink, col: c.paper, ring: [2, c.paper], fw: 1, sink: 2 })],
  // 矮屏幕上，提示框盖住关名，把棋盘让出来
  ['.hint', c => ({ lay: true, abs: c.H <= 700 ? { l: 14, r: 14, t: c.under } : { l: 14, r: 14, b: c.band + 12 }, bg: c.paper, col: c.ink, p: [16, 18], r: 2, bd: lined(c) })],
  ['.hint p', { keep: true, bal: true, minH: 48, vc: true }],
  ['.hint .row', { m: [10, 0, 0] }],
  ['.hint .big', { p: [9, 14] }],
  ['.hint button:not(.big)', c => ({ bd: [1.5, c.ink] })],
  ['#play.quiet .note:not(.won), #play.quiet .hint, #play.quiet .dead', { op: 0, fade: 350 }],

  // ---------- 底下那条纸 ----------
  ['.band', c => ({ abs: { l: 0, r: 0, b: 0 }, h: c.band, col: c.ink })],
  ['.band.lay', c => ({ lay: true, flat: c.paper, z: 3 })],
  ['#strip', c => ({ lay: true, tape: true, abs: { l: 0, t: 0 }, w: c.W, h: c.lane })],
  ['.desk', c => ({ lay: true, fade: 350, abs: { l: 0, r: 0, b: c.foot }, h: 58, p: [0, 12, 8], dir: 'row', just: 'between', align: 'center' })],
  ['.count', { dir: 'text', minW: 52, fs: 22, fw: 1, lh: 1.1 }],
  ['.count small', { fs: 12, fw: 0, il: 3 }],
  ['.tools', { dir: 'row' }],
  ['.tools button', { fs: 14, fw: 1, p: [9, 9], pe: 'auto' }],
  ['.tools kbd', NONE],
  ['.soft #strip, .soft #p-count, .soft #b-undo, .soft #b-restart, .soft #b-hint, .band:not(.soft) #b-skip, .passed #b-skip', NONE],
  ['.soft .tools', { grow: 1, just: 'between' }],
  ['.soft #b-menu', { m: [0, 0, 0, 'auto'] }],
  ['.band.quiet .desk', { op: 0 }],
  ['#b-next, #s-stop', c => ({ lay: true, pe: 'auto', abs: { r: 12, t: c.lane / 2 }, shift: [0, -0.5, 0, 0] })],
  ['.lesson', c => ({ lay: true, abs: { l: 16, r: 16, t: 0 }, h: c.lane, just: 'center', align: 'center', gap: 8, fs: 16, lh: 1.45, fw: 1 })],
  ['.lesson button', { pe: 'auto', fs: 16 }],
  ['#x-text', { maxW: 496 }],
  ['#x-do', (c, n) => (n.kids.length ? { dir: 'row', align: 'center', gap: 12, fw: 1 } : NONE)],
  // 过了以后：话占一行，两排按键和按钮并着放
  ['.passed .lesson', { dir: 'row', wrap: true, just: 'center', vj: 'center', align: 'center', gap: [6, 12] }],
  ['.passed #x-text', { whole: true, ta: 'center' }],
  ['.passed .big', { p: [9, 16] }],
  // 键帽：会自己一下一下地按
  ['.keycap', c => ({ lay: true, pe: 'auto', bleed: 7, w: 54, h: 40, r: 8, fs: 14, fw: 1, dir: 'text', ta: 'center', vc: true, lh: 1, deep: 5, beat: true, face: c.paper, paint: keycap })],
  ['.note .keycap', { w: 32, h: 28, m: [0, 0, 3, 7], r: 6, deep: 3 }],
  ['.note .word', { w: undefined, p: [0, 9] }],
  ['#x-do .word', { w: undefined, p: [0, 14], fs: 16 }],
  ['#x-do.both', { dir: 'col', align: 'start', gap: 4 }],
  ['.both > div', { dir: 'row', align: 'center', gap: 4, h: 28, fs: 14 }],
  ['.both b', { w: 64 }],
  ['.both .keycap, .both i', c => ({ lay: false, pe: 'none', bleed: 0, w: 26, h: 24, r: 5, m: 0, deep: 0, beat: false, col: c.b, dir: 'text', ta: 'center', vc: true })],
  ['.both > :first-child .keycap', c => ({ col: c.a })],

  // ---------- 标题、章名 ----------
  ['#title', { abs: FILL }],
  ['#title button', { pe: 'auto' }],
  ['#title .under', c => ({ lay: true, bleed: 2, abs: { l: c.W / 2 - c.sign * 1.03, r: 12, t: c.H * 0.232 + c.sign } })],
  ['#title .tag', { fs: 20, fw: 1, lh: 1.2 }],
  ['#title .lead', { m: [11, 0, 0], fs: 16, lh: 1.55, dir: 'col' }],
  ['#title .lead span', { dir: 'text', bal: true }],
  ['#title u', c => ({ ul: [c.a, 3, 4] })],
  ['#title .it', c => ({ ul: [c.b, 3, 4] })],
  ['#title .row', c => ({ m: [clamp(c.H * 0.028, 12, 30), 0, 0, -1], gap: 0 })],
  ['#title .row button:not(.big), #menu .row button:not(.big)', { p: [9, 9] }],
  ['#title .row .big, #menu .row .big', { p: [9, 20], m: [0, 6, 0, 0] }],
  ['#title .foot', c => ({ lay: true, abs: { l: c.W / 2 - c.sign * 1.03, b: clamp(c.H * 0.034, 16, 36) + c.foot }, fs: 15, fw: 1 })],
  ['#card', { abs: FILL }],
  ['#card .words', (c, n) => ({ lay: true, abs: { l: cardX(c, n).l, r: 14, t: c.H * 0.42 + cardX(c, n).s * 0.6 } })],
  ['#c-name', { fs: 14, fw: 1 }],
  ['#c-line', (c, n) => ({ fs: 20, fw: 1, lh: 1.3, keep: true, maxW: Math.max(cardX(c, n).s * 2, 260) })],
  ['#c-tile', { m: [14, 0, 0] }],
  ['#card .foot', (c, n) => ({ lay: true, abs: { l: cardX(c, n).l, b: clamp(c.H * 0.04, 20, 40) + c.foot } })],

  // ---------- 过关 ----------
  ['#win', c => ({ abs: FILL, pe: 'auto', sc: true, col: c.fg, just: 'center', align: 'start', gap: 14, p: [c.under, 0, c.foot + 14, (c.W - c.side) / 2] })],
  ['.sheet', c => ({ w: (c.poster * 5) / 7, h: c.poster })],
  ['#w-sheet', (c, n) => ({ abs: FILL, ...(n.kids.length && { lay: true, bleed: 40, shadow: 0.22 }) })],
  ['.sheet canvas', { abs: FILL, lay: true, raw: true }],
  ['#w-head', c => ({ abs: { l: -1, t: c.poster * 0.635 }, w: 2, h: c.poster * 0.215, lay: true, flat: c.ink })],
  ['#win .side', c => ({ lay: true, bleed: 3, w: c.side })],
  ['#win h2', c => ({ fs: 22, lh: 1.2, halo: c.rim })],
  ['#w-stat', c => ({ m: [0, 0, 10], halo: c.rim })],
  // 四个按钮尽量排在一行：大的最宽 112，另外三个各四个字
  ['#win .col', c => ({ dir: 'row', wrap: true, gap: [2, clamp((c.side - 292) / 3 - 5.5, 9, 20)], align: 'center' })],
  ['#win .col button:not(.big)', c => ({ p: [9, 5, 9, 0], halo: c.rim })],
  ['#win .big', c => ({ bg: c.fg, col: c.field, p: [9, 18], minW: 97 })],
  ['#w-extra:not(.big)', c => ({ p: [7, 10], m: [2, 0], bd: [1.5, c.fg] })],
  ['#win.few #w-save, #win.few #w-wav', NONE],

  // ---------- 整首组曲 ----------
  ['#suite', c => ({ abs: FILL, col: c.fg })],
  ['.hang', (c, n) => ({ abs: { l: 0, r: 0, t: Math.max(0, c.under - 16), b: n.low }, cols: num(own(n, 'n')) || 1, cell: [num(own(n, 'w')), num(own(n, 'w')) * 1.4], gap: num(own(n, 'g')), align: 'center', just: 'center' })],
  ['.hang i', c => ({ lay: true, zoom: 1, bd: [1, tint(c.fg, 0.34), [3, 3]] })],
  ['.hang i.now', (c, n) => ({ zoom: num(own(n, 'z')) || 1.4, z: 2, shadow: 0.4, bleed: 24 })],
  ['.hang i.done', { bd: null }],
  ['.hang canvas', { abs: FILL, lay: true, raw: true }],
  ['.coda', c => ({ lay: true, pe: 'auto', abs: { l: 0, r: 0, b: 0 }, minH: c.band, bg: c.paper, col: c.ink, z: 4, p: [12, 20, 12 + c.foot], just: 'center', align: 'start', gap: 6 })],
  ['#s-text', { fw: 1, fs: 16, bal: true, keep: true }],
  ['.coda .row', { cols: 2, gap: [0, 22], dir: 'row' }],
  ['.coda .row button:not(.big)', { p: [9, 0], ta: 'left' }],

  // ---------- 海报墙 ----------
  ['#wall', { abs: FILL, pe: 'auto', sc: true, lay: true, flat: WALL, col: DARK }],
  ['#wall header', c => ({ lay: true, pin: 'top', z: 1, dir: 'row', wrap: true, align: 'center', gap: [0, 14], p: [c.top - 6, (c.W - c.wide) / 2, 4], bg: WALL })],
  ['#wall h2', { fs: 20, lh: 1 }],
  ['#l-back', c => ({ fw: 1, p: [9, 0, 9, 14], m: [0, Math.max(0, c.W - c.right - (c.W - c.wide) / 2), 0, 'auto'] })],
  ['#l-vols', { dir: 'row', m: [0, 0, 0, -14] }],
  ['#l-vols button', { fw: 1 }],
  ["#l-vols [aria-current='true']", { paint: (g, n) => ((g.fillStyle = DARK), g.fillRect(n.x + 14, n.y + n.h - 10, n.w - 28, 3)) }],
  ['#l-key', { dir: 'row', align: 'center', gap: 7, m: [0, 0, 0, 'auto'], fs: 14 }],
  ['#l-grid', c => ({ align: 'center', p: [4, 0, 40 + c.foot] })],
  ['.vol', c => ({ w: c.wide, gap: 13, p: [14, 0, 10] })],
  ['.vh', { lay: true, dir: 'row', align: 'center', gap: 14 }],
  ['.vh h3', { fs: 22, lh: 1.3 }],
  ['.vh button', { m: [0, 0, 0, 'auto'], p: [9, 0, 9, 14], fw: 1 }],
  ['.ch', c => ({ lay: true, cols: 4, cell: [c.tile, c.tile * 1.4], gap: 8 })],
  ['.ch ul', { contents: true }],
  ['.ch button', c => ({ dir: 'col', p: 0, w: c.tile, h: c.tile * 1.4 })],
  ['.ch .thumb', (c, n) => ({ abs: FILL, bg: own(n, 'pp') })],
  ['.cap', (c, n) => ({ abs: { l: c.tile * 0.06, b: c.tile * 0.07 }, col: own(n, 'pb'), fs: clamp(c.tile * 0.1, 11, 16), fw: 1, lh: 1 })],
  ['.cover .cap', (c, n) => ({ col: own(n, 'pi') })],
  ['.cap small', c => (c.tile > 88 ? { fs: clamp(c.tile * 0.1, 11, 16) * 0.84, op: 0.8, ir: 5 } : NONE)],
  ['.ch [aria-disabled] .cap', { op: 0.65 }],
  ['.best', (c, n) => ({ abs: { r: c.tile * 0.06, b: c.tile * 0.07 }, w: clamp(c.tile * 0.1, 10, 15), h: clamp(c.tile * 0.1, 10, 15), paint: g => tick(g, n, own(n, 'pb')) })],
  ['#l-key .best', (c, n) => ({ abs: null, w: 13, h: 13, paint: g => tick(g, n, DARK) })],
  ['.end', { lay: true, dir: 'row', align: 'center', just: 'center', paint: (g, n) => {
    const [b] = n.flow;
    g.fillStyle = tint(DARK, 0.35);
    g.fillRect(n.x, n.y + n.h / 2 - 0.75, b.x - n.x - 20, 1.5);
    g.fillRect(b.x + b.w + 20, n.y + n.h / 2 - 0.75, n.x + n.w - b.x - b.w - 20, 1.5);
  } }],
  ['.last', c => ({ w: clamp(c.tile * 0.78, 88, 120), h: clamp(c.tile * 0.78, 88, 120), r: 60, p: 0, bg: DARK, col: '#f4f7f9', fs: clamp(c.tile * 0.15, 16, 22) })],
  ['.last.done', { bg: '#f4f7f9', col: DARK, paint: disc }],
  ['.last[aria-disabled]', { bg: null, col: DARK, bd: [1.5, DARK, [4, 4]], op: 0.6 }],

  // ---------- 弹窗 ----------
  ['.modal', c => ({ abs: FILL, pe: 'auto', lay: true, flat: 'rgba(10,10,24,0.42)', z: 5, just: 'center', align: 'center', p: [c.under, 16, c.foot + 16] })],
  ['.modal > *', c => ({ lay: true, sc: true, flat: c.paper, col: c.ink, w: Math.min(420, c.W - 32), maxH: c.H - c.under - c.foot - 16, p: [26, 28] })],
  ['.modal form > *', { lay: true }],
  ['.modal h2', { fs: 26, m: [0, 0, 12] }],
  ['.modal label', { dir: 'row', align: 'center', gap: 14, minH: 44, fw: 1, bal: true }],
  ['.modal input[type=range]', c => ({ grow: 1, w: undefined, minW: 80, h: 28, pe: 'auto', paint: (g, n) => slider(g, n, c) })],
  ['.modal .chk input', c => ({ w: 20, h: 20, paint: (g, n) => check(g, n, c) })],
  ['.modal .row', { m: [18, 0, 0] }],
  ['#menu .row', { gap: 0 }],
  ['#m-lost', { m: [8, 0, 0], fs: 14, bal: true, keep: true }],
  ['#m-reset', c => ({ m: [16, 0, 0], p: [10, 0, 0], fs: 14, ta: 'left', r: 0, paint: (g, n) => ((g.fillStyle = tint(c.ink, 0.22)), g.fillRect(n.x, n.y, n.w, 1.5)) })],
  ['#m-check, #m-seen', { p: [6, 0], fs: 14, ta: 'left', r: 0 }],

  // ---------- 怎么玩 ----------
  ['.modal .book', { p: [20, 20, 0] }],
  ['.book h2, .book .show, .book .keys, .book h3, .book li, .book #h-now', { lay: true }],
  ['.show', { dir: 'row', just: 'center', align: 'center', gap: 14, m: [0, 0, 12], p: [16, 14], bg: '#1d1043', col: '#f4f7f9', fw: 1 }],
  // 窄手机上，演示的棋盘让一让：两排按键宽 154，左右留白和间距 82，一个都不能切掉
  ['#h-board', (c, n) => {
    const w = Math.min(120, Math.min(420, c.W - 32) - 236);
    return { w, h: w * (n.tall ?? 1), paint: n.sketch };
  }],
  ['.show .both > div', { m: [6, 0, 0], fs: 14 }],
  ['.show .both .keycap, .show .both i', { col: '#f4f7f9', face: '#1d1043' }],
  ['.book ol, .book ul', { p: [0, 0, 0, 21] }],
  ['.book li', { dir: 'text', m: [0, 0, 6], p: [4, 8], r: 2, bleed: 20, paint: (g, n) => bullet(g, n) }],
  ['.book li b', { fs: 17 }],
  ['.tile', (c, n) => ({ atom: true, w: 26 * n.wide, h: 26, m: [0, 8, 0, 0], paint: n.sketch })],
  ['#c-tile .tile', (c, n) => ({ w: 52 * n.wide, h: 52, m: 0 })],
  ['#h-rules b', { block: true }],
  ['#h-rules .on', c => ({ bg: tint(c.ink, 0.11) })],
  ['.book h3', { m: [10, 0, 2], fs: 15 }],
  ['.book .keys', { dir: 'text', m: [8, 0, 0], fs: 14 }],
  ['.book .keys kbd', c => ({ atom: true, m: [0, 5, 0, 0], p: [3, 6], bd: [1.5, c.ink], r: 4, lh: 1 })],
  ['.book .keys span', { ir: 14 }],
  ['#h-now', { m: [4, 8], fw: 1 }],
  ['.modal .book .row', c => ({ lay: true, bleed: 40, pin: 'bottom', z: 6, m: 0, p: [12, 0, 20], bg: c.paper })],
  ['.cue', (c, n) => (n.up.up.cls.has('more') ? { abs: { l: 0, r: 0, t: -38 }, h: 38, fs: 13, fw: 1, ta: 'center', p: [18, 0, 0], pe: 'none', paint: (g, q) => fade(g, q, c.paper) } : NONE)],

  ['#toast', c => ({ lay: true, abs: { t: c.under + 4 }, maxW: c.W - 28, bg: c.ink, col: c.paper, p: [9, 18], fw: 1, r: 2, z: 9, bal: true, keep: true, ta: 'center' })],
  ['#toast.low', c => ({ abs: { b: c.foot + 22 } })],
  ['#exam', { lay: true, raw: true, abs: FILL, pe: 'auto', z: 8 }],
  ['#title .under, #title .foot, .note, .dead, .hint, .slug, .tags, .desk, .lesson', () => (covered() ? NONE : {})],
];
// 名牌上的小尖角。dir：0 朝下，1 朝左
function spike(g, x, y, dir, r, color) {
  g.fillStyle = color;
  g.beginPath();
  if (dir) (g.moveTo(x, y - r), g.lineTo(x - r, y), g.lineTo(x, y + r));
  else (g.moveTo(x - r, y), g.lineTo(x, y + r), g.lineTo(x + r, y));
  g.closePath();
  g.fill();
}
// 「往下还有」：纸色从透明渐渐盖住底下的字，再点一个朝下的小三角
function fade(g, n, paper) {
  const q = g.createLinearGradient(0, n.y, 0, n.y + n.h);
  q.addColorStop(0, tint(paper, 0));
  q.addColorStop(0.55, paper);
  g.fillStyle = q;
  g.fillRect(n.x, n.y, n.w, n.h);
  const [x, y] = [n.x + n.w / 2 + 37, n.y + n.h - 10];
  g.fillStyle = n.s.col;
  g.beginPath();
  g.moveTo(x - 5, y - 3);
  g.lineTo(x + 5, y - 3);
  g.lineTo(x, y + 3);
  g.fill();
}
// 列表前面的号码、圆点
function bullet(g, n) {
  const i = n.up.children.indexOf(n) + 1;
  const { fs } = n.s;
  const y = n.lines[0].y + n.lines[0].h / 2;
  g.fillStyle = n.s.col;
  if (n.up.tag === 'ol') {
    g.font = `${fs}px sans-serif`;
    g.textAlign = 'right';
    g.fillText(`${i}.`, n.x - 4, y + fs * 0.37);
    g.textAlign = 'left';
    return;
  }
  g.beginPath();
  g.arc(n.x - 7, y, 2.6, 0, Math.PI * 2);
  g.fill();
}
function check(g, n, c) {
  const { x, y, w, h } = n;
  g.beginPath();
  round(g, x + 1, y + 1, w - 2, h - 2, 3);
  if (!n._checked) {
    g.strokeStyle = tint(c.ink, 0.6);
    g.lineWidth = 1.5;
    g.stroke();
    return;
  }
  g.fillStyle = c.b;
  g.fill();
  g.strokeStyle = c.paper;
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(x + w * 0.25, y + h * 0.52);
  g.lineTo(x + w * 0.43, y + h * 0.7);
  g.lineTo(x + w * 0.76, y + h * 0.32);
  g.stroke();
}
