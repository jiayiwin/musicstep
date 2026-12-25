// 和浏览器打交道的都收在这里：网址上的开关、屏幕和画布、往页面上贴画布、切到后台。微信版换掉的就是这个文件（wechat/src/host.js）。
const q = new URLSearchParams(location.search);
export const want = k => q.get(k); // 网址后面带的，没带是 null
export const finger = matchMedia('(hover:none)').matches; // 用的是手指还是键盘，先猜一个
const still = matchMedia('(prefers-reduced-motion:reduce)');
export const calm = () => still.matches; // 系统让少放动画

export const cv = document.getElementById('gl'); // 印刷画在这上面
export const pad = cv; // 手指、鼠标落在这上面，算走步
export const tape = document.getElementById('strip'); // 谱带画在这上面
export const inked = () => {}; // 谱带刚重画过
export const hoard = 6e7; // 印好的小海报最多留多少像素，再多就从最久没看的扔起
export const size = () => [innerWidth, innerHeight];
export const ratio = () => devicePixelRatio || 1;
export const sharp = scale => Math.min(2.5, Math.max(ratio(), 1.5) * scale); // 印刷画多细
export const rim = { top: 0, foot: 0, under: 0 }; // 刘海、右上角的按钮和底下的横条占多高；网页里没有
export const steady = false; // 画多细开场就定死了，中途不再改
export const present = () => {}; // 一帧画完以后还要做的事
export function loop(f) {
  const turn = now => {
    requestAnimationFrame(turn);
    f(now);
  };
  requestAnimationFrame(turn);
}
export const grab = () => window.focus(); // 嵌在别的网页里时，先试着把键盘要过来
export const shakes = false; // 能不能让手机振一下
export const feel = () => {};

// 把印好的画布贴到页面上：换掉占位的那一格
export function mount(at, c) {
  c.className = at.className;
  at.replaceWith(c);
  return c;
}
// 往框里添一张；ms > 0 就从上往下摊开
export function roll(box, c, ms) {
  box.append(c);
  if (ms)
    c.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], {
      duration: ms,
      easing: 'ease-in-out',
      fill: 'both',
    });
}
// 键帽上的三角，朝哪边转多少度
export const engrave = (k, turn) =>
  (k.innerHTML = `<svg viewBox="-12 -12 24 24" style="rotate:${turn}deg"><path d="M-6.5-9.5 9.5 0-6.5 9.5Z"/></svg>`);
export const away = f => document.addEventListener('visibilitychange', () => f(document.hidden));
export const expose = (name, o) => (globalThis[name] = o); // 给测试脚本用的把手
