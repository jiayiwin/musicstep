// 一关加一条解法 = 一首曲子和一张海报。过关页、海报墙、终曲都从这里取材料。
import { LOOKS } from './looks.js';
import { trace } from './core.js';
import { compose, tuning } from './music.js';
import { sheet, blankSheet, coverSheet, caption, TRIO } from './poster.js';
import { store } from './store.js';
import { deal, chapterOf, modeOf, numberOf, inChapter, isCoda, levelOf, unlocked, solved } from './course.js';
import { press } from './view.js';
import { hoard } from './host.js';

const place = l =>
  Math.max(
    0,
    inChapter(l.ch).findIndex(q => q.id === l.id),
  ); // 这一章里的第几关
const FIELD = {
  canon: ['blue', 'red', 'dark'],
  inv: ['blue', 'dark', 'red'],
  fugue: ['yellow', 'blue', 'dark', 'red'],
  coda: ['dark'],
  crab: ['blue'], // 黑纸的几章底色固定，写什么都一样
  contra: ['blue', 'red', 'dark'],
  turn: ['blue', 'dark', 'red'],
  slow: ['blue', 'red', 'dark'],
  quick: ['red', 'blue', 'dark'],
  ground: ['blue'],
  coda2: ['dark'],
  rest: ['blue', 'dark', 'red'],
  beat: ['red', 'blue', 'dark'],
  glide: ['blue', 'red', 'dark'],
  bow: ['blue', 'dark', 'red'],
  segno: ['blue'],
  double: ['blue', 'red', 'dark'],
  coda3: ['blue'], // 黄环停在黄靶子上，底色再是黄的就看不清了
};
// 一步走过哪几格，拆成一段一段，存档里就这么记：声部、从哪格、到哪格。跳过去的那一下不算走
export const legs = (a, v) => a.way.slice(1).map((to, i) => v * 1e4 + a.way[i] * 100 + to);
export const lookOf = l => LOOKS[l.ch];
export const fieldOf = l => l.field ?? FIELD[l.ch][place(l) % FIELD[l.ch].length];
// 背景用哪张模板：晚几拍、一小节几步会直接改变画面
export const artOf = (l, d = deal(l)) => ({ ch: l.ch, alt: place(l), n: d.late ?? d.L.echo[0]?.delay ?? 1 });
// 终曲和它的原曲是同一张谱：你弹低声部，从前的你弹高声部
export function tuneOf(l, d) {
  if (!d.origin) return tuning(d.C, modeOf(l));
  const t = tuning(d.origin, levelOf(l.tape).ch);
  return {
    ...t,
    table: [t.table[1], t.table[0]],
    at: (v, i) => t.at(1 - v, i),
    ghost: (v, i, u) => t.ghost(1 - v, i, u),
  };
}
// 回声怎么读你，写成最短的一句
function manner(echo) {
  if (echo.length === 1) return { crab: `${echo[0].delay} 拍一节`, loop: `${echo[0].delay} 步反复` }[echo[0].kind] ?? `慢 ${echo[0].delay} 拍`;
  if (echo.every(f => f.kind === 'canon' && !f.mirror)) return `慢 ${echo.map(f => f.delay).join('、')} 拍`;
  return echo
    .map(f => (f.kind === 'crab' ? `${f.delay} 拍逆行` : `慢 ${f.delay} 拍${f.mirror ? '倒影' : ''}`))
    .join('、');
}
function words(l, d, beats, score, log) {
  // 海报底下的小字：这是什么、你送了它几步、你在哪一步想得最久
  const kind = !isCoda(l.ch) ? manner(d.L.echo) : d.L.lent ? '和一份备好的走法' : '和从前的自己';
  const bump = beats.filter(b => b.act[0].bump).length;
  const [t, sec] = log?.pause ?? [];
  return {
    what: `${chapterOf(l).name}，${kind}　${beats.length} 步`,
    gift: score.gift ? `你撞墙 ${bump} 次，它走通了 ${score.gift} 次` : '',
    pause: sec ? `第 ${t + 1} 步想了 ${sec > 99 ? `${Math.round(sec / 60)} 分钟` : `${sec} 秒`}` : '',
  };
}
export function pieceOf(l, path = store.path(l.id)) {
  const d = deal(l);
  const tune = tuneOf(l, d);
  const beats = trace(d.C, path);
  const score = compose(d.C, path, modeOf(l), tune, d.skin);
  const log = store.log(l.id);
  const art = artOf(l, d);
  return {
    l,
    ...d,
    path,
    tune,
    beats,
    score,
    log,
    look: lookOf(l),
    no: numberOf(l),
    text: words(l, d, beats, score, log),
    alt: art.alt,
    delay: art.n,
  };
}
// 印一张海报：先加网印刷，字最后写上去。bare = 不要底下那几行字
export function print(p, w, { reveal = [1, 1, 1], dpr = 1.25, bare = false } = {}) {
  const c = press.printSheet(sheet(w, p, bare), p.look, { dpr, reveal, dot: 4.4, line: 0 });
  if (reveal[1] && !bare) caption(c, p);
  return c;
}

// 印好的小海报留着，下次直接用。留得太多就从最久没看的扔起
const kept = new Map();
let held = 0; // 一共多少像素
export const forgetThumbs = () => (kept.clear(), (held = 0));
function keep(key, make) {
  const old = kept.get(key);
  const c = old ?? make();
  if (old) kept.delete(key);
  else held += c.width * c.height;
  kept.set(key, c);
  for (const [k, q] of kept) {
    if (held <= hoard || k === key) break;
    held -= q.width * q.height;
    kept.delete(k);
  }
  return c;
}
export function thumb(l, w = 420, { reveal = [1, 1, 1], bare = false } = {}) {
  // 解过的关是你自己的海报，没解的是一张没印完的纸
  const path = store.path(l.id);
  const o = { dpr: w / 210, reveal, bare };
  return keep([l.id, w, path?.join(''), JSON.stringify(store.log(l.id)), unlocked(l), reveal, bare].join('|'), () =>
    path
      ? print(pieceOf(l, path), w, o)
      : press.printSheet(blankSheet(w, numberOf(l), unlocked(l)), lookOf(l), { ...o, dot: 4.4, line: 0 }),
  );
}
export function cover(ch, no, w) {
  const ls = inChapter(ch);
  const done = ls.filter(solved).length / ls.length;
  return keep([ch, w, done].join('|'), () =>
    press.printSheet(coverSheet(w, no, done, TRIO(ch)), LOOKS[ch], { dpr: w / 210, dot: 4.4, line: 0 }),
  );
}
export const copyOf = c => {
  const d = document.createElement('canvas');
  d.width = c.width;
  d.height = c.height;
  d.getContext('2d').drawImage(c, 0, 0);
  return d;
};
