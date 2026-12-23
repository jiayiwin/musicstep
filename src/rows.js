// 键帽，和一排排的按键：练习、「怎么玩」都用它。
import { WAY } from './say.js';

const TURN = [-90, 0, 90, 180];
// 一个画成键帽的方向键，里面的三角和圈里、谱带上的一个样
export function cap(d) {
  const k = document.createElement('kbd');
  k.className = 'keycap';
  k.setAttribute('aria-label', WAY[d]);
  k.innerHTML = `<svg viewBox="-12 -12 24 24" style="rotate:${TURN[d]}deg"><path d="M-6.5-9.5 9.5 0-6.5 9.5Z"/></svg>`;
  return k;
}
// 几排按键：每排往后错几拍。太长了只留最后几下
export function rows(path, list) {
  return list.map(([name, late]) => {
    const div = document.createElement('div');
    const cells = path.map((_, t) =>
      t < late ? Object.assign(document.createElement('i'), { textContent: '·' }) : cap(path[t - late]),
    );
    div.append(Object.assign(document.createElement('b'), { textContent: name }), ...cells.slice(-6));
    return div;
  });
}
