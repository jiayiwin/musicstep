// 「怎么玩」里那块自己会演的小棋盘长什么样。微信版换掉的就是这个文件（wechat/src/demo.js）。
import { G, $ } from './state.js';
import { tiles, wide } from './tiles.js';

const U = 52; // 一格多宽
const at = ({ x, y }) => [x * U + U / 2, y * U * 0.8 + U / 2];
const mark = (cell, c, r) => {
  const [x, y] = at(cell);
  return `<g fill="none" stroke="var(${c})" stroke-width="2.2" transform="translate(${x},${y})"><circle r="${r}"/><path d="M-20 0H20M0-20V20"/></g>`;
};
export function stage(C) {
  if ($('h-board').firstChild) return;
  const tiles = C.cells.map(q => {
    const [x, y] = at(q);
    return `<rect x="${x - U / 2 + 2}" y="${y - U / 2 + 2}" width="${U - 4}" height="${U - 4}" rx="5"/>`;
  });
  const [you, echo] = C.mark.map(i => C.cells[i]);
  $('h-board').innerHTML =
    `<svg viewBox="0 0 ${C.w * U} ${C.h * U * 0.8 + U * 0.2}"><g fill="var(--paper)">${tiles.join('')}</g>
    ${mark(you, '--a', 10)}${mark(echo, '--b', 15)}
    <g class="walk" id="h-it"><circle r="15" fill="var(--paper)" stroke="var(--b)" stroke-width="7"/><path id="h-next" d="M-4-6 6 0-4 6Z" fill="var(--ink)"/></g>
    <g class="walk" id="h-me"><circle r="11" fill="var(--a)"/></g></svg>`;
}
// 名字前头的小图。没有的（新的听法）就空着
export function icon(id, u = 78) {
  if (!wide(id)) return [];
  const c = document.createElement('canvas');
  c.className = 'tile';
  c.width = Math.ceil(u * wide(id));
  c.height = u;
  tiles(c.getContext('2d'), id, u, G.look);
  return [c];
}
// 两颗棋子现在站在哪；next = 圈里要不要画它的下一步
export function pose(C, pos, next) {
  ['h-me', 'h-it'].forEach((id, v) => {
    const [x, y] = at(C.cells[pos[v]]);
    $(id).style.transform = `translate(${x}px,${y}px)`;
  });
  $('h-next').style.opacity = next ? 1 : 0;
}
