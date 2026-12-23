// 盖在画面上的一张纸：设置、怎么玩。摊开时底下的全停用；收起来，焦点回到原来的地方。
import { G, $ } from './state.js';

const HOME = { title: 't-go', win: 'w-next', wall: 'l-back' }; // 原来的按钮不在了，就落到这个画面的主按钮上
const all = [...document.querySelectorAll('.modal')];
let opener = null;
export const lifted = () => all.find(m => !m.hidden);
export function lay(id, on) {
  const m = $(id);
  if (m.hidden !== on) return false;
  G.demo = false; // 演示放到一半摊开它，就不放了
  m.hidden = !on;
  G.swapAt = performance.now();
  for (const n of document.body.children) if (n !== m && n.id !== 'live' && n.id !== 'toast') n.inert = on;
  if (on) opener = document.activeElement;
  else {
    const back =
      opener?.offsetWidth && (opener.id !== 'board' || G.mode === 'play') ? opener : $(HOME[G.mode] ?? 'board');
    back.focus({ preventScroll: true });
  }
  return true;
}
// 它就摊开在手指底下：连点的第二下会点到里面的东西，头 400 毫秒的鼠标、手指点击不算；手还没停，就接着等。
// 点纸外面的灰底，等于收起来
for (const m of all)
  m.addEventListener(
    'click',
    e => {
      if (!e.detail || performance.now() - G.swapAt >= 400) {
        if (e.target === m) lay(m.id, false);
        return;
      }
      G.swapAt = performance.now();
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );
