// 「怎么玩」：一块自己会演的小棋盘、四条规则、几个键，再加上遇到过的新东西。标题和菜单里随时翻得开。
import { compile, trace } from './core.js';
import { G, $, touch, hand } from './state.js';
import { store } from './store.js';
import { LEVELS, solved, levelOf, ruleOf, signOf } from './course.js';
import { LESSONS } from './lessons.js';
import { met } from './lesson.js';
import { rows } from './rows.js';
import { lay } from './modal.js';
import { stage, pose, icon } from './demo.js';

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
// 这一关用得上哪几条：格子看棋盘上有没有，听法看回声是不是同一种，慢几拍不管
const SIGNS = { t4: /[A-D1-4]/, i4: /[1-4]/, t13: /_/, t14: /[oepqr]/, t15: /~/, t16: /[\^>v<]/, t17: /@/, t18: /x/ };
const kind = e => `${e.kind} ${e.mirror} ${e.stride}`;
const uses = (q, L) => {
  if (SIGNS[q.id]) return SIGNS[q.id].test(L.grid.join(''));
  return q.echo.length > 1 ? L.echo.length > 1 : L.echo.some(e => kind(e) === kind(q.echo[0]));
};
const list = (id, qs) =>
  $(id).replaceChildren(
    ...qs.map(({ id, learn: [name, text] }) => {
      const li = document.createElement('li');
      li.append(...icon(id), Object.assign(document.createElement('b'), { textContent: `${name}　` }), hand(text));
      return li;
    }),
  );
// 底下还有没露出来的，就在按钮上头提醒一声：手机上没有滚动条，看不出能往下翻
const book = $('help').firstElementChild;
const peek = () => book.classList.toggle('more', book.scrollTop + book.clientHeight < book.scrollHeight - 24);
book.addEventListener('scroll', peek);
let timer = 0;
function show(k) {
  if ($('help').hidden) return;
  peek();
  const [t, rule, ms] = FRAMES[k];
  const pos = t ? beats[t - 1].after.pos : C.start;
  pose(C, pos, t > 0 && t < PATH.length);
  for (const row of $('h-keys').children)
    [...row.children].slice(1).forEach((q, i) => (q.style.opacity = i < t ? 1 : 0.25));
  [...$('h-rules').children].forEach((li, i) => li.classList.toggle('on', i === rule - 1));
  timer = setTimeout(() => show((k + 1) % FRAMES.length), ms);
}
export function help(on) {
  if (!lay('help', on)) return;
  clearTimeout(timer);
  if (!on) return;
  stage(C);
  $('h-keys').replaceChildren(
    ...rows(PATH, [
      [hand('你按的'), 0],
      ['回声走的', 1],
    ]),
  );
  for (const e of document.querySelectorAll('#help [data-by]')) e.hidden = (e.dataset.by === 'touch') !== touch();
  const L = G.mode === 'play' && !G.L.for ? G.L : null;
  $('h-now').hidden = !L;
  if (L) $('h-now').textContent = `这一关：${[ruleOf(L), signOf(L)].filter(Boolean).join('；')}。`;
  const nth = q => LEVELS.indexOf(levelOf(q.for ?? q.id)); // 照遇到的先后排
  const all = [...LESSONS, ...LEVELS].filter(q => q.learn).sort((a, b) => nth(a) - nth(b));
  const here = L ? all.filter(q => uses(q, L)) : [];
  const last = levelOf(store.data.last); // 走到过哪儿
  const known = all.filter(q => !here.includes(q) && (q.for ? met(q) || solved(levelOf(q.for)) : solved(q) || q === last));
  // 前两首终曲里正好反过来：你是环，从前的你是圆顶
  const turned = !!L && G.skin[0] === 1;
  $('h-you').textContent = turned ? '这一关，圆环是你。' : '实心的是你。';
  $('h-its').textContent = !turned ? '圆环是你的回声。' : L.lent ? '实心的照着备好的走法走。' : '实心的是从前的你。';
  $('h-tape').textContent = turned && L.lent ? '一拍一步，走完就站着不动。' : '它照你当年解开这张棋盘的走法，一拍一步地走。';
  $('h-ear').hidden = turned;
  $('h-tape').hidden = !turned;
  $('h-here').hidden = !here.length;
  $('h-more').hidden = !known.length;
  list('h-here', here);
  list('h-known', known);
  $('h-ok').focus({ preventScroll: true });
  book.scrollTop = 0;
  show(0);
}
