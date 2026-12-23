// 「怎么玩」：一块自己会演的小棋盘、四条规则、几个键，再加上遇到过的新东西。标题和菜单里随时翻得开。
import { compile, trace } from './core.js';
import { G, $, touch, hand } from './state.js';
import { store } from './store.js';
import { LEVELS, solved, levelOf, ruleOf } from './course.js';
import { LESSONS } from './lessons.js';
import { met } from './lesson.js';
import { rows } from './rows.js';
import { lay } from './modal.js';

// 演的就是开头那张练习：同一个键连按三下，四条规则正好演完，又不泄哪一关的底
const C = compile(LESSONS[0]);
const PATH = [1, 1, 1];
const beats = trace(C, PATH);
const FRAMES = [
  [0, 0, 1300],
  [1, 1, 2300],
  [1, 2, 3200],
  [2, 3, 4200],
  [3, 4, 4200],
]; // 按到第几下，讲第几条，停多久
const U = 52; // 一格多宽
const at = ({ x, y }) => [x * U + U / 2, y * U * 0.8 + U / 2];
const mark = (i, c, r) => {
  const [x, y] = at(C.cells[C.mark[i]]);
  return `<g fill="none" stroke="var(${c})" stroke-width="2.2" transform="translate(${x},${y})"><circle r="${r}"/><path d="M-20 0H20M0-20V20"/></g>`;
};
function draw() {
  const tiles = C.cells.map(q => {
    const [x, y] = at(q);
    return `<rect x="${x - U / 2 + 2}" y="${y - U / 2 + 2}" width="${U - 4}" height="${U - 4}" rx="5"/>`;
  });
  $('h-board').innerHTML =
    `<svg viewBox="0 0 ${C.w * U} ${C.h * U * 0.8 + U * 0.2}"><g fill="var(--paper)">${tiles.join('')}</g>
    ${mark(0, '--a', 10)}${mark(1, '--b', 15)}
    <g class="walk" id="h-it"><circle r="15" fill="var(--paper)" stroke="var(--b)" stroke-width="7"/><path id="h-next" d="M-4-6 6 0-4 6Z" fill="var(--ink)"/></g>
    <g class="walk" id="h-me"><circle r="11" fill="var(--a)"/></g></svg>`;
}
let timer = 0;
function show(k) {
  if ($('help').hidden) return;
  const [t, rule, ms] = FRAMES[k];
  const pos = t ? beats[t - 1].after.pos : C.start;
  ['h-me', 'h-it'].forEach((id, v) => {
    const [x, y] = at(C.cells[pos[v]]);
    $(id).style.transform = `translate(${x}px,${y}px)`;
  });
  $('h-next').style.opacity = t && t < PATH.length ? 1 : 0;
  for (const row of $('h-keys').children)
    [...row.children].slice(1).forEach((q, i) => (q.style.opacity = i < t ? 1 : 0.25));
  [...$('h-rules').children].forEach((li, i) => li.classList.toggle('on', i === rule - 1));
  timer = setTimeout(() => show((k + 1) % FRAMES.length), ms);
}
export function help(on) {
  if (!lay('help', on)) return;
  clearTimeout(timer);
  if (!on) return;
  if (!$('h-board').firstChild) draw();
  $('h-keys').replaceChildren(
    ...rows(PATH, [
      [hand('你按的'), 0],
      ['回声走的', 1],
    ]),
  );
  for (const e of document.querySelectorAll('#help [data-by]')) e.hidden = (e.dataset.by === 'touch') !== touch();
  const L = G.mode === 'play' && !G.L.for ? G.L : null;
  $('h-now').hidden = !L;
  if (L) $('h-now').textContent = `这一关：${ruleOf(L)}。`;
  const last = LEVELS.indexOf(levelOf(store.data.last)); // 走到过哪儿
  const known = [
    ...LESSONS.filter(q => q.learn && (met(q) || solved(levelOf(q.for)))),
    ...LEVELS.filter((q, i) => q.learn && (solved(q) || i === last)),
  ];
  $('h-more').hidden = !known.length;
  $('h-known').replaceChildren(
    ...known.map(({ learn: [name, text] }) => {
      const li = document.createElement('li');
      li.append(Object.assign(document.createElement('b'), { textContent: `${name}　` }), hand(text));
      return li;
    }),
  );
  $('h-ok').focus({ preventScroll: true });
  $('help').firstElementChild.scrollTop = 0;
  show(0);
}
