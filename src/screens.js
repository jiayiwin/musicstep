// 标题、章名卡、海报墙、设置。
import { G, go, $, opts, sleep, toBoard, early, touch, toast, motion, hushed } from './state.js';
import { want, cv, ratio, mount, shakes } from './host.js';
import { lay } from './modal.js';
import { due } from './lesson.js';
import { LESSONS } from './lessons.js';
import { icon } from './demo.js';
import { LOOKS } from './looks.js';
import { store } from './store.js';
import { plate, ink } from './poster.js';
import {
  LEVELS,
  VOLUMES,
  CHAPTERS,
  chapterOf,
  chapterNo,
  chaptersIn,
  inChapter,
  inVolume,
  codaOf,
  solved,
  unlocked,
  lockOf,
  nextAfter,
  numberOf,
  two,
  isExtra,
  levelOf,
  deal,
} from './course.js';
import { audio, press, newSheet, show, paintBack, layout, hooks } from './view.js';
import { dry } from './tags.js';
import { thumb, cover, forgetThumbs, lookOf } from './piece.js';
import { lettering, letteringWidth } from './letter.js';
import * as sign from './title.js';
import { suite, current } from './suite.js';

let anew = want('new') !== null; // 网址后面带 ?new：当成头一次来，存档不动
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
  const base = LESSONS.filter(q => q.ch === 'canon' && numberOf(levelOf(q.for)) <= numberOf(l)); // 走到第三关以后，踏板和桥也算基本功
  go.open(l, { card: false, first: [...base, ...due(l).filter(q => !base.includes(q))] });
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
      $('t-wall').hidden = !old && !opts().all; // 一张海报都还没有，也没说要自己挑关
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
      const { no, name, line, vol } = chapterOf(l);
      const first = vol && l === inVolume(vol)[0]; // 一卷的头一关，把卷名也报出来
      $('c-name').textContent = `${first ? `${VOLUMES[vol].no}「${VOLUMES[vol].name}」　` : ''}${no}　${name}`; // 上面的大字是叠印变形的，这里留一行好认的
      $('c-line').textContent = deal(l).L.lent ? line.replace('从前的你', '一份备好的走法') : line;
      const { id } = LESSONS.find(q => levelOf(q.for).ch === l.ch) ?? {};
      $('c-tile').replaceChildren(...(vol === 2 ? icon(id, 156) : [])); // 第三卷一章一种新格子，长什么样先画出来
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
// 第二块版怎么走样，一章一个样：回声怎么读你，字就怎么变。t 是摆字的工具：shift 错开、print 印一遍、cut 只留一块
const WARP = {
  canon: ({ x, d, a, b }) => {
    a(() => x.translate(-d, -d * 0.55));
    b(() => x.translate(d, d * 0.55));
  },
  inv: ({ x, a, b }) => {
    a();
    b(() => x.scale(1, -1));
  },
  crab: ({ x, a, b }) => {
    a();
    b(() => x.scale(-1, 1));
  },
  fugue: ({ x, d, a, b, c }) => {
    a(() => x.translate(-d, -d * 0.55));
    b();
    c(() => x.translate(d, d * 0.55));
  },
  contra: ({ x, a, b }) => {
    a();
    b(() => x.rotate(Math.PI));
  }, // 处处反着
  turn: ({ x, name, size, a, b }) => {
    a();
    [...name].forEach((q, i) =>
      b(() => {
        x.translate((i - (name.length - 1) / 2) * size, 0);
        x.rotate(Math.PI / 2);
      }, q),
    );
  }, // 每个字就地转四分之一圈
  slow: ({ x, a, b }) => {
    a();
    b(() => x.scale(1.36, 1));
  }, // 拉长
  quick: ({ x, W, a, b }) => {
    a();
    for (const s of [-1, 1])
      b(() => {
        x.translate((s * W) / 4, 0);
        x.scale(0.5, 1);
      });
  }, // 同样长的地方印两遍
  ground: ({ x, W, size, a, b }) => {
    a(() => x.translate(0, -size * 0.1));
    for (const s of [-1, 0, 1])
      b(() => {
        x.translate((s * W) / 3, size * 0.36);
        x.scale(1 / 3, 1 / 3);
      });
  }, // 底下一遍一遍重复
  rest: ({ x, d, name, a, b }) => {
    a(() => x.translate(-d * 0.6, 0));
    b(() => x.translate(d * 0.6 - (x.measureText(name).width - x.measureText(name[0]).width) / 2, d * 0.4), name[0]);
  }, // 空了一个字
  beat: ({ x, W, size, a, b }) => {
    a();
    b(() => {
      x.beginPath();
      for (let i = -8; i < 8; i += 2) x.rect((i * W) / 14, -size, W / 14, size * 2);
      x.clip();
    });
  }, // 一拍有，一拍没有
  glide: ({ x, a, b }) => {
    a();
    b(() => x.transform(1, 0, -0.42, 1, 0, 0));
  }, // 往一边滑
  bow: ({ x, W, size, a, b }) => {
    a();
    b(() => {
      const q = size * 0.3;
      x.beginPath();
      for (let i = -W / 2 - size; i < W / 2 + size; i += q * 1.7) {
        x.moveTo(i, -size * 0.6);
        x.lineTo(i + q * 0.85, -size * 0.6);
        x.lineTo(i + size * 0.5 + q * 0.85, 0);
        x.lineTo(i + q * 0.85, size * 0.6);
        x.lineTo(i, size * 0.6);
        x.lineTo(i + size * 0.5, 0);
        x.closePath();
      }
      x.clip();
    });
  }, // 切成一排朝右的箭头
  segno: ({ x, d, size, name, a, b }) => {
    // 左边的字右边也有个影子，右边的字左边也有：两头是通的
    const at = (i, up) => () => {
      x.translate((i - 0.5) * size, up * d);
      if (up) x.globalAlpha = 0.45;
    };
    a(at(0, 0), name[0]);
    b(at(1, 0), name[1]);
    b(at(0, 1), name[1]);
    a(at(1, -1), name[0]);
  },
  double: ({ x, W, size, d, a, b }) => {
    const half = s => () => {
      x.beginPath();
      x.rect(-W, s < 0 ? -size : 0, W * 2, size);
      x.clip();
      x.translate(s * d * 0.7, 0);
    };
    a(half(-1));
    b(half(1));
  }, // 上半截归你，下半截归它
};
function paintCard(l) {
  const w = cv.width;
  const h = cv.height;
  const [c, x] = plate(w, h);
  const { name } = chapterOf(l);
  const size = Math.min((w * 0.92) / name.length, w * 0.34, h * 0.46);
  if (l.ch === 'coda3') {
    lettering(x, (w - letteringWidth(size)) / 2, h * 0.42 - size / 2, size, ink(1), ink(0, 1)); // 最后一首就叫「对位」：印的是标题那两个字
    press.setBackground(c);
    return;
  }
  x.font = `900 ${size}px "PingFang SC","Source Han Sans SC","Noto Sans SC","Microsoft YaHei",sans-serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const put =
    col =>
    (warp, text = name) => {
      x.save();
      x.translate(w / 2, h * 0.42);
      warp?.();
      x.fillStyle = col;
      x.fillText(text, 0, 0);
      x.restore();
    };
  const both = ({ a, b }) => {
    a();
    b();
  }; // 终曲：两块版套准了
  (WARP[l.ch] ?? both)({
    x,
    name,
    size,
    W: size * name.length,
    d: size * 0.09,
    a: put(ink(1, 0)),
    b: put(ink(0, 1)),
    c: put(ink(0, 0, 1)),
  });
  press.setBackground(c);
}

// ---------- 海报墙 ----------
// 三卷从上往下挂：一章一排，封面打头；每一卷最后贴着终曲
const el = (tag, cls, ...kids) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  n.append(...kids);
  return n;
};
// 解过的先看海报、听曲子，要重玩再从那里进。还没开的也点得到，点了告诉你先去做什么
const doors = new Map(); // 每一关的按钮
let picked = ''; // 刚才点开的是哪一关，或者听的是哪一卷
let jumped = -1e9; // 什么时候点的卷名
function door(b, l) {
  const ok = unlocked(l);
  doors.set(l.id, b);
  b.type = 'button';
  if (!ok) {
    b.setAttribute('aria-disabled', 'true');
    b.title = lockOf(l);
  }
  b.onclick = e => {
    if (early(e) || performance.now() - jumped < 400) return; // 在卷名上连按两下回车，第二下会落到这里
    audio.unlock();
    picked = l.id;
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
function chapterBox(ch) {
  const { no, name } = CHAPTERS[ch];
  const { paper, b, ink } = LOOKS[ch].css;
  const head = el('h4', 'cover', el('span', 'thumb'), el('span', 'cap', name));
  const list = el('ul');
  const box = el('section', 'ch', head, list);
  box.setAttribute('aria-label', `${no} ${name}`);
  box.style.cssText = `--pp:${paper};--pb:${b};--pi:${ink}`;
  sheets.push({ at: head.firstChild, make: w => cover(ch, chapterNo(ch), w) });
  for (const l of inChapter(ch)) {
    const t = tile(l);
    list.append(el('li', '', t));
    sheets.push({ at: t.firstChild, make: w => thumb(l, w, { bare: true }) });
  }
  rowOf.set(ch, box);
  return box;
}
function finaleSticker(l) {
  const b = door(el('button', solved(l) ? 'last done' : 'last', el('b', '', '终曲')), l);
  b.setAttribute('aria-label', `终曲${unlocked(l) ? ' ' + l.name : '，' + b.title}`);
  const row = el('div', 'end', b);
  rowOf.set(l.ch, row);
  return row;
}
function volumeBox({ no, name }, i) {
  const all = inVolume(i);
  const n = all.filter(solved).length;
  const play = el('button', 'all', '连起来听');
  play.type = 'button';
  play.hidden = n < 2;
  doors.set(name, play);
  play.onclick = e => {
    if (early(e)) return;
    audio.unlock();
    picked = name;
    suite(i);
  };
  const box = el(
    'section',
    'vol',
    el('div', 'vh', el('h3', '', `${no}　${name}`), el('p', '', `${n} / ${all.length}`), play),
    ...chaptersIn(i).map(chapterBox),
    finaleSticker(codaOf(i)),
  );
  box.setAttribute('aria-label', `${no} ${name}`);
  return box;
}
const rowOf = new Map(); // 每一章挂在哪一排
const topOf = box => box.offsetTop - $('wall').querySelector('header').offsetHeight - 10;
// 上次翻到哪儿：眼前是哪一章、看到它的几成。窗口一变，墙就变高变矮，记像素不管用
let left = null; // 空的 = 在最顶上
let tall = 0; // 那时候墙有多高
const eye = () => G.H * 0.35; // 眼睛大概看着屏幕上这么高的地方
function mark(y) {
  left = null;
  if (y < 1) return;
  for (const [ch, box] of rowOf)
    if (!left || box.offsetTop <= y + eye()) left = [ch, (y + eye() - box.offsetTop) / box.offsetHeight];
}
function recall() {
  const box = left && rowOf.get(left[0]);
  $('wall').scrollTop = box ? box.offsetTop + left[1] * box.offsetHeight - eye() : 0;
}
// 翻到哪一卷了，上头那排卷名跟着换
function here() {
  if (G.mode !== 'wall') return;
  const y = $('wall').scrollTop;
  tall = $('l-grid').offsetHeight;
  if (!G.busy) mark(y);
  const vols = [...$('l-grid').children];
  const at = Math.max(
    0,
    vols.findLastIndex(v => topOf(v) <= y + eye()),
  );
  [...$('l-vols').children].forEach((b, i) => b.setAttribute('aria-current', i === at));
}
$('wall').addEventListener('scroll', here, { passive: true });
$('l-vols').append(
  ...VOLUMES.map(({ name }, i) => {
    const b = el('button', '', name);
    b.type = 'button';
    b.onclick = () => {
      jumped = performance.now();
      doors.get(inVolume(i)[0].id).focus({ preventScroll: true });
      $('wall').scrollTo({ top: i ? topOf($('l-grid').children[i]) : 0, behavior: motion() ? 'smooth' : 'auto' });
      here(); // 一步到位的，当场记下，不等滚动的通知
    };
    return b;
  }),
);
let sheets = []; // 墙上要印的每一张：贴在哪（at）、怎么印（make）
let printed = 0; // 上次按多宽印的
const cellPx = () => Math.round($('l-grid').querySelector('.thumb').clientWidth * Math.min(2, ratio()));
// 一张一张地印，不卡住画面
export function printWall() {
  const run = G.run;
  const size = (printed = cellPx());
  const far = q => Math.abs(q.at.getBoundingClientRect().top - G.H / 2);
  const todo = sheets.map(q => [far(q), q]).sort((a, b) => a[0] - b[0]).map(([, q]) => q); // 眼前的先印
  const work = () => {
    const t0 = performance.now();
    while (todo.length && performance.now() - t0 < 12) {
      const q = todo.shift();
      q.at = mount(q.at, q.make(size));
    }
    if (todo.length && run === G.run && size === printed) setTimeout(work, 8);
  };
  work();
}
// 窗口拉大、平板转过来，格子比印的时候大了两成以上：停下来以后按新的大小重印，不然发糊
let later = 0;
hooks.layout.push(() => {
  if (G.mode === 'wall' && tall !== $('l-grid').offsetHeight) {
    recall(); // 墙变高变矮了，还停在原来那几张
    here();
  }
  clearTimeout(later);
  later = setTimeout(() => G.mode === 'wall' && cellPx() > printed * 1.2 && printWall(), 300);
});
let from = null; // 从哪一关过来的，「返回」就回哪一关；从标题来的是 null
export const goBack = () => (from ? go.open(from, { card: false }) : title());
export async function wall() {
  const back = (G.mode === 'win' || G.mode === 'suite') && rowOf.size; // 看完海报、听完曲子回来的，还停在刚才那儿
  if (G.mode === 'play') from = levelOf(G.L.for ?? G.L.id);
  else if (G.mode === 'title' || (G.mode === 'suite' && !current().back)) from = null; // 从终曲海报听的整首曲子，也没有「来的那一关」
  audio.quiet();
  await newSheet(() => {
    show('wall');
    const done = LEVELS.filter(solved).length;
    sheets = [];
    $('l-sum').textContent = `${done} / ${LEVELS.length}`;
    $('l-key').hidden = !LEVELS.some(l => solved(l) && store.data.solved[l.id].n <= l.par);
    $('l-grid').replaceChildren(...VOLUMES.map(volumeBox));
    const now = rowOf.get((from ?? upNext()).ch); // 从哪一章来的，就翻到哪一章
    const spot = () => doors.get(picked)?.getBoundingClientRect();
    if (back) {
      recall();
      const r = spot(); // 刚才点的那张在屏幕底下，看海报的时候窗口又变了，就可能翻到外面去
      if (r && (r.bottom < eye() / 2 || r.top > G.H - 40)) $('wall').scrollTop += r.top - eye();
    } else $('wall').scrollTop = topOf(now) < G.H * 0.3 ? 0 : topOf(now);
    mark($('wall').scrollTop);
    here();
    printWall();
    const r = back && spot();
    (r && r.top > 0 && r.bottom < G.H ? doors.get(picked) : $('l-back')).focus({ preventScroll: true }); // 焦点不落在看不见的地方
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
  ['o-buzz', 'buzz'],
];
$('m-buzz').hidden = !shakes;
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
    store.set(k, +e.target.value);
    G.mute = false; // 动手调音量，就是要听见
    audio.volume({ music: opts().music, fx: opts().fx });
  };
for (const [id, k] of BOX)
  $(id).onchange = e => {
    store.set(k, e.target.checked);
    if (G.mode === 'play' && !G.won) go.queue();
    if (k === 'all' && G.mode === 'wall') wall();
    if (k === 'all' && G.mode === 'title') $('t-wall').hidden = !$('t-who').hidden && !opts().all; // 棋子上贴着名牌，就是头一次来
    layout();
  };
$('o-calm').onchange = e => {
  G.lively = false;
  store.set('move', e.target.checked ? 'less' : 'full');
  G.dirty = 2;
  $('t-still').hidden = true;
};
// 连着远程桌面的时候，系统也会说少放动画。不是玩家自己想要的，就给他一个地方打开
export function enliven() {
  store.set('move', 'full');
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
