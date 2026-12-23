// 标题、章名卡、海报墙、设置。
import { G, go, $, opts, sleep, toBoard, early, touch, toast, motion, hushed } from './state.js';
import { lay } from './modal.js';
import { FIRST, due } from './lesson.js';
import { LOOKS } from './looks.js';
import { store } from './store.js';
import { plate, ink } from './poster.js';
import {
  LEVELS,
  CHAPTERS,
  chapterOf,
  inChapter,
  solved,
  unlocked,
  lockOf,
  nextAfter,
  numberOf,
  two,
  isExtra,
  levelOf,
} from './course.js';
import { audio, press, newSheet, show, paintBack, layout, hooks } from './view.js';
import { dry } from './tags.js';
import { thumb, cover, copyOf, forgetThumbs, lookOf } from './piece.js';
import * as sign from './title.js';
import { current } from './suite.js';

let anew = new URLSearchParams(location.search).has('new'); // 网址后面带 ?new：当成头一次来，存档不动
const upNext = () => {
  const l = levelOf(store.data.last);
  return !l ? LEVELS[0] : solved(l) && store.data.now?.id !== l.id ? (nextAfter(l) ?? l) : l;
};
export const resume = () => {
  store.data.seen.title = 1;
  if (anew) basics();
  else go.open(upNext());
  anew = false;
};
// 从头教一遍：先走基本功那张练习，再回到该玩的那一关
export function basics() {
  const l = G.mode === 'play' ? levelOf(G.L.for ?? G.L.id) : upNext();
  go.open(l, { card: false, first: [FIRST, ...due(l).filter(q => q !== FIRST)] });
}

// ---------- 标题 ----------
G.title = sign;
export async function title() {
  audio.quiet();
  await newSheet(
    () => {
      const n = LEVELS.filter(solved).length;
      const old = !anew && (n > 0 || !!store.data.seen.title);
      show('title');
      sign.reset(old);
      paintBack();
      $('t-go').textContent = old ? '继续' : '开始';
      $('t-foot').textContent = n ? `已解开 ${n} / ${LEVELS.length}` : '';
      $('t-lead').hidden = !anew && n > 3; // 会玩了，就不再讲规则
      $('t-still').hidden = !hushed();
      $('t-wall').hidden = !old; // 一张海报都还没有
      $('t-who').hidden = old;
      $('t-go').focus({ preventScroll: true });
      if (!old) rehearse();
    },
    LOOKS.canon,
    'blue',
  );
}
// 两颗棋子上贴着名牌，跟着走
const who = [...$('t-who').children];
hooks.frame.push(() => {
  if (G.mode !== 'title' || $('t-who').hidden) return;
  sign.tops.forEach(([x, y], v) => {
    who[v].hidden = !dry();
    who[v].style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
  });
});
// 头一次来，标题自己把规则演给人看：红点走一步，蓝环慢一拍也走一步，字就拼上了
async function rehearse() {
  const run = G.run;
  const on = () => run === G.run;
  for (let i = 0; i < 3; i++) {
    await sleep(i ? 4000 : 1200);
    if (!on() || (i && !motion())) return;
    if (i) {
      sign.reset(false);
      await sleep(900);
    }
    while (on() && !sign.solvedTitle()) {
      sign.move(1);
      await sleep(620);
    }
  }
}

// 章名自己演示规则：第二块版按回声的读法变形
let answer = null;
export async function card(l) {
  answer?.(false);
  const pressed = new Promise(r => {
    answer = v => {
      answer = null;
      r(v);
    };
  });
  G.paintCard = () => paintCard(l);
  newSheet(
    () => {
      show('card');
      const { no, name, line } = chapterOf(l);
      $('c-name').textContent = `${no}　${name}`; // 上面的大字是叠印变形的，这里留一行好认的
      $('c-line').textContent = line;
      $('card').style.setProperty('--n', name.length);
      toBoard();
      $('c-foot').textContent = touch() ? '点一下开始' : '按任意键开始';
      paintBack();
    },
    lookOf(l),
    'blue',
  );
  return pressed; // 不等纸印完：换纸一松手就能按
}
export const cardDone = ok => answer?.(ok);
function paintCard(l) {
  const w = $('gl').width;
  const h = $('gl').height;
  const [c, x] = plate(w, h);
  const ch = l.ch;
  const name = chapterOf(l).name;
  const size = Math.min((w * 0.92) / name.length, w * 0.34, h * 0.46);
  x.font = `900 ${size}px "PingFang SC","Source Han Sans SC","Noto Sans SC","Microsoft YaHei",sans-serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const put = (col, f) => {
    x.save();
    x.translate(w / 2, h * 0.42);
    f();
    x.fillStyle = col;
    x.fillText(name, 0, 0);
    x.restore();
  };
  const late = ch === 'canon' || ch === 'fugue';
  const d = size * 0.09;
  put(ink(1, 0), () => {
    if (late) x.translate(-d, -d * 0.55);
  });
  put(ink(0, 1), () => {
    if (late && ch !== 'fugue') x.translate(d, d * 0.55);
    if (ch === 'inv') x.scale(1, -1);
    if (ch === 'crab') x.scale(-1, 1);
  });
  if (ch === 'fugue') put(ink(0, 0, 1), () => x.translate(d, d * 0.55));
  press.setBackground(c);
}

// ---------- 海报墙 ----------
// 一屏看完：四章各占一角，四张封面在正中相遇。四章都通了，正中贴出终曲
const el = (tag, cls, ...kids) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  n.append(...kids);
  return n;
};
// 解过的先看海报、听曲子，要重玩再从那里进。还没开的也点得到，点了告诉你先去做什么
function door(b, l) {
  const ok = unlocked(l);
  b.type = 'button';
  if (!ok) {
    b.setAttribute('aria-disabled', 'true');
    b.title = lockOf(l);
  }
  b.onclick = e => {
    if (early(e)) return;
    audio.unlock();
    if (!ok) toast(lockOf(l), 2600);
    else if (solved(l)) go.poster(l, true);
    else go.open(l);
  };
  return b;
}
// 一关一格。解过的印着自己的海报，没解的是一张没印完的纸，还没开的只有号码
function tile(l) {
  const ok = unlocked(l);
  const rec = store.data.solved[l.id];
  const best = rec && rec.n <= l.par;
  const extra = isExtra(l);
  const b = door(el('button', '', el('span', 'thumb'), el('span', 'cap', ok ? l.name : two(l))), l);
  if (extra && ok) b.lastChild.prepend(el('small', '', '加演'));
  if (best) b.append(el('i', 'best'));
  const how = rec ? `${rec.n} 步，${best ? '没有更短的了' : `最短是 ${l.par} 步`}` : '';
  if (rec) b.title = how;
  const name = ok ? (extra ? '加演 ' : '') + l.name : '还没开';
  b.setAttribute('aria-label', `${numberOf(l)} ${name}${b.title && `，${b.title}`}`);
  return b;
}
function chapterBox(ch, i) {
  const { no, name } = CHAPTERS[ch];
  const { paper, b, ink } = LOOKS[ch].css;
  const head = el('h3', 'cover', el('span', 'thumb'), el('span', 'cap', name));
  const list = el('ul');
  const box = el('section', 'ch', head, list);
  box.setAttribute('aria-label', `${no} ${name}`);
  box.style.cssText = `--pp:${paper};--pb:${b};--pi:${ink}`;
  sheets.push({ at: head.firstChild, make: w => cover(ch, i + 1, w) });
  for (const l of inChapter(ch)) {
    const t = tile(l);
    list.append(el('li', '', t));
    sheets.push({ at: t.firstChild, make: w => thumb(l, w, { bare: true }) });
  }
  return box;
}
function finaleSticker(l) {
  const b = door(el('button', solved(l) ? 'last done' : 'last', el('b', '', '终曲')), l);
  b.setAttribute('aria-label', `终曲${unlocked(l) ? ' ' + l.name : '，' + b.title}`);
  return b;
}
let sheets = []; // 墙上要印的每一张：贴在哪（at）、怎么印（make）
let printed = 0; // 上次按多宽印的
const cellPx = () => Math.round($('l-grid').querySelector('.thumb').clientWidth * Math.min(2, devicePixelRatio || 1));
// 一张一张地印，不卡住画面
export function printWall() {
  const run = G.run;
  const size = (printed = cellPx());
  const todo = [...sheets];
  const work = () => {
    const t0 = performance.now();
    while (todo.length && performance.now() - t0 < 12) {
      const q = todo.shift();
      const c = copyOf(q.make(size));
      c.className = 'thumb';
      q.at.replaceWith(c);
      q.at = c;
    }
    if (todo.length && run === G.run && size === printed) setTimeout(work, 8);
  };
  work();
}
// 窗口拉大、平板转过来，格子比印的时候大了两成以上：停下来以后按新的大小重印，不然发糊
let later = 0;
hooks.layout.push(() => {
  clearTimeout(later);
  later = setTimeout(() => G.mode === 'wall' && cellPx() > printed * 1.2 && printWall(), 300);
});
let from = null; // 从哪一关过来的，「返回」就回哪一关；从标题来的是 null
export const goBack = () => (from ? go.open(from, { card: false }) : title());
export async function wall() {
  if (G.mode === 'play') from = levelOf(G.L.for ?? G.L.id);
  else if (G.mode === 'title' || (G.mode === 'suite' && !current().back)) from = null; // 从终曲海报听的整首曲子，也没有「来的那一关」
  audio.quiet();
  await newSheet(() => {
    show('wall');
    const done = LEVELS.filter(solved).length;
    sheets = [];
    $('l-sum').textContent = `${done} / ${LEVELS.length}`;
    $('l-key').hidden = !LEVELS.some(l => solved(l) && store.data.solved[l.id].n <= l.par);
    $('l-all').hidden = done < 2;
    $('l-grid').replaceChildren(
      ...['canon', 'inv', 'crab', 'fugue'].map((ch, i) => chapterBox(ch, i)),
      finaleSticker(inChapter('coda')[0]),
    );
    printWall();
    $('l-back').focus({ preventScroll: true });
  }, LOOKS.canon);
}

// ---------- 设置 ----------
const NUM = [
  ['o-music', 'music'],
  ['o-fx', 'fx'],
];
const BOX = [
  ['o-arrows', 'arrows'],
  ['o-clear', 'clear'],
  ['o-all', 'all'],
];
export function menu(on) {
  if (!lay('menu', on) || !on) return;
  $('m-lost').hidden = store.persistent;
  const o = opts();
  for (const [id, k] of NUM) $(id).value = o[k];
  for (const [id, k] of BOX) $(id).checked = o[k];
  $('o-calm').checked = !motion();
  const top = G.mode === 'title';
  $('m-head').textContent = top ? '设置' : '菜单';
  $('menu').setAttribute('aria-label', top ? '设置' : '菜单');
  $('m-close').textContent = top ? '好了' : '继续';
  $('m-title').hidden = $('m-wall').hidden = $('m-help').hidden = top;
  $('m-share').hidden = !top; // 放在 claude.ai 里才看得到
  $('m-close').focus();
}
for (const [id, k] of NUM)
  $(id).oninput = e => {
    opts()[k] = +e.target.value;
    G.mute = false; // 动手调音量，就是要听见
    audio.volume({ music: opts().music, fx: opts().fx });
    store.save();
  };
for (const [id, k] of BOX)
  $(id).onchange = e => {
    opts()[k] = e.target.checked;
    store.save();
    if (G.mode === 'play' && !G.won) go.queue();
    if (k === 'all' && G.mode === 'wall') wall();
    layout();
  };
$('o-calm').onchange = e => {
  G.lively = false;
  opts().move = e.target.checked ? 'less' : 'full';
  store.save();
  G.dirty = 2;
  $('t-still').hidden = true;
};
// 连着远程桌面的时候，系统也会说少放动画。不是玩家自己想要的，就给他一个地方打开
export function enliven() {
  opts().move = 'full';
  store.save();
  title();
}
let sure = -1e9;
let last = -1e9; // 上一次点它是什么时候
export function wipe(b) {
  // 清空存档要点两次。一口气连着点的，点多少下都不算，得停一停、看清楚那句话再点
  const now = performance.now();
  const hasty = now - last < 800;
  last = now;
  if (now - sure > 3500) {
    sure = now;
    b.textContent = '再点一次清空';
    setTimeout(() => {
      b.textContent = '清空存档';
    }, 3500);
    return;
  }
  if (hasty) return;
  store.reset();
  forgetThumbs();
  b.textContent = '清空存档';
  menu(false);
  title();
}
