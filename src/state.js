// 全局状态和几件小工具。各画面之间的跳转都走 go，模块之间就不用互相引用。
import { LOOKS } from './looks.js';
import { store } from './store.js';
import { want, finger, calm, feel } from './host.js';

export const G = {
  mode: '', // 现在是哪个画面：title card play win wall suite
  run: 0, // 每换一次纸加一；还在路上的旧动画看到它变了就自己停下
  busy: false, // 正在换纸或演示，不接受走步
  demo: false, // 正在演示解法
  swapAt: -1e9, // 菜单、提示框什么时候原地开关过：同一个位置换了东西
  shownAt: 0, // 这个画面什么时候摆出来的；旧画面正往外走时是无穷大
  // 正在玩的这一关
  L: null,
  C: null,
  S: null,
  stack: [],
  tune: null,
  scene: null,
  skin: [0, 1, 2],
  rows: [0, 1, 2],
  won: false,
  wonAt: 0,
  fresh: false,
  dropped: null,
  chord: null,
  log: null,
  pending: [],
  nextOk: 0,
  stepAt: -1e9,
  perform: -1,
  onBeat: null,
  release: null,
  // 画面
  W: 0,
  H: 0,
  dpr: 1,
  band: 112,
  field: 'blue',
  look: LOOKS.canon,
  cam: null,
  dirty: 2,
  feed: 0,
  reveal: [1, 1, 1],
  paperNext: null,
  spring: [0, 1, 2].map(() => ({ x: 0, y: 0, vx: 0, vy: 0 })),
  middle: [0, 0],
  no: null,
  art: null,
  label: '',
  tell: [], // 谱带后面那两句说明，只在头三关
  plan: null, // 看过的整段演示，从开局算起的每一步
  title: null,
  paintCard: null,
  mute: false,
  lively: want('full') !== null, // 网址后面带 ?full：这一次动画全放
  touch: finger, // 用的是手指还是键盘。先猜一个，等人动了手就知道
};
export const go = {};
export const $ = id => document.getElementById(id);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const opts = () => store.data.opts;
// 系统说要少动（也可能只是连着远程桌面）就少动；玩家自己在设置里选过，听玩家的
export const motion = () => G.lively || opts().move === 'full' || (opts().move === 'auto' && !calm());
export const hushed = () => calm() && !motion() && opts().move === 'auto'; // 是系统让少动的，不是玩家选的
export const thump = kind => opts().buzz && feel(kind); // 每走一步，手机轻轻振一下
export const touch = () => G.touch; // 手机、平板：说「滑」，不说「按」
// 同一句话，用键盘的人读到「按」，用手指的人读到「滑」
export const hand = text => (G.touch ? text.replaceAll('按', '滑') : text);
export const toBoard = () => $('board').focus({ preventScroll: true });
// 画面刚换，手指或鼠标的第二下还在路上：头 300 毫秒的点击不算。旧画面往外走的时候，上面的按钮全不算
export const early = e => {
  const t = performance.now() - G.shownAt;
  if (t < 0 || (e.detail > 0 && performance.now() - G.swapAt < 400)) return true;
  return t < 300 && (e.detail > 0 || !motion()); // 不放动画就没有「往外走」那一段，键盘的第二下也要挡
};
// 念给读屏软件听。连着说同一句话时换个看不见的尾巴，不然它当成没变，不念
let odd = false;
export const say = t => {
  odd = !odd;
  $('live').textContent = odd ? t : t + '\u200b';
};

let timer = 0;
export function toast(text, ms = 1800) {
  const e = $('toast');
  e.textContent = text;
  e.classList.toggle('low', G.mode === 'wall'); // 海报墙顶上一排是卷名，别盖住
  e.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => {
    e.hidden = true;
  }, ms);
}
export function button(text, f, big) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  if (big) b.className = 'big';
  b.onclick = e => {
    if (!early(e)) f(e);
  };
  return b;
}
