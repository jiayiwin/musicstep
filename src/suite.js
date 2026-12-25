// 终曲之后：把一卷里解过的关连成一首，一边演奏一边把海报一张张印出来。
import { timeline, length, partsOf } from './audio.js';
import { LOOKS } from './looks.js';
import { G, go, $, clamp, sleep, motion, say, toast } from './state.js';
import { roll, rim } from './host.js';
import { FINE, savePicture } from './files.js';
import { store } from './store.js';
import { CHAPTERS, VOLUMES, inVolume, codaOf, nextAfter } from './course.js';
import { audio, strip, newSheet, show, paintBack, dress, hooks } from './view.js';
import { pieceOf, thumb, copyOf } from './piece.js';
import { record } from './finish.js';

let U = null;
export const current = () => U;
export async function suite(vol = 0) {
  const items = inVolume(vol).filter(l => store.path(l.id)).map(l => pieceOf(l));
  if (!items.length) {
    go.title();
    return;
  }
  const line = timeline(items.map(q => q.score));
  items.forEach((q, i) => Object.assign(q, line[i]));
  const back = G.mode === 'suite' ? U?.back : G.mode === 'wall'; // 从海报墙来的，完了回海报墙；「再听一遍」不改
  audio.unlock();
  audio.quiet();
  for (const q of items) audio.prepare(partsOf(q.score));
  const me = (U = {
    vol,
    items,
    k: -1,
    sent: 0,
    chain: null, // 接上了声卡
    clock: null, // 开演以后才有：接上声卡就看声卡的钟，没接上看 own
    own: 0,
    last: 0,
    wait: 1.5, // 声卡还没醒，最多等它这么多秒
    t0: 0.5,
    end: line.at(-1).t0 + length(line.at(-1).score) - 1.2,
    cells: [],
    done: false,
    second: false,
    back,
  });
  await newSheet(
    () => {
      show('suite');
      paintBack();
      $('s-coda').hidden = true;
      $('s-stop').hidden = false;
      $('s-title').textContent = back ? '回海报墙' : '回标题';
      U.cells = items.map(() => document.createElement('i'));
      $('s-hang').replaceChildren(...U.cells);
      hang();
      strip.reset();
    },
    LOOKS.canon,
    'dark',
  );
  const run = G.run;
  await sleep(500);
  if (U !== me || run !== G.run || G.mode !== 'suite') return;
  U.clock = () => (me.chain ? audio.time : me.own);
}
// 接上声卡。要是已经没声音地放了一阵，就从正放着的这一首的开头重来
function plug() {
  U.chain = audio.chain();
  U.sent = Math.max(0, U.k);
  U.t0 = audio.time + 0.5 - (U.items[U.k]?.t0 ?? 0);
}
function hang() {
  // 选一个能把海报放到最大的列数；正在印的那张放大，边上的往里放，不出画面
  if (!U || G.mode !== 'suite') return;
  const n = U.items.length;
  const foot = $('s-coda').hidden ? G.band : $('s-coda').offsetHeight; // 谢幕那一栏可能比谱带高
  $('s-hang').style.bottom = foot + 'px';
  const W = G.W - 48;
  const H = G.H - foot - Math.max(0, rim.under - 16) - 48;
  let best = { w: 0 };
  for (let c = 1; c <= n; c++) {
    const g = 10;
    const r = Math.ceil(n / c);
    const w = Math.min((W - g * (c - 1)) / c, (((H - g * (r - 1)) / r) * 5) / 7, 230);
    if (w > best.w + 0.5) best = { w, c, g };
  }
  const st = $('s-hang').style;
  const rows = Math.ceil(n / best.c);
  st.setProperty('--n', best.c);
  st.setProperty('--w', Math.floor(best.w) + 'px');
  st.setProperty('--g', best.g + 'px');
  const h = best.w * 1.4;
  const all = rows * h + (rows - 1) * best.g; // 整片海报多高。最上、最下一排从边往里放，中间的上下都放
  const room = rows > 1 ? (H + 48 + all) / 2 : H + 48;
  st.setProperty('--z', Math.min(clamp(250 / best.w, 1.35, 4.4), (room - 8) / h));
  U.cells.forEach((e, i) => {
    e.style.transformOrigin = `${best.c > 1 ? ((i % best.c) / (best.c - 1)) * 100 : 50}% ${rows > 1 ? (Math.floor(i / best.c) / (rows - 1)) * 100 : 50}%`;
  });
}
hooks.layout.push(hang);
hooks.frame.push(() => {
  if (G.mode !== 'suite' || G.shownAt === Infinity || !U?.clock || U.done) return;
  const now = performance.now();
  const dt = Math.min(0.1, (now - U.last) / 1000); // 切到别的标签页时没有帧，这个钟也就不走
  U.last = now;
  if (!U.chain && audio.on) plug();
  if (!U.chain && (U.wait -= dt) < 0) U.own += dt;
  const t = U.clock() - U.t0;
  while (U.sent < U.items.length && U.items[U.sent].t0 < t + 1.2) {
    const q = U.items[U.sent++];
    if (q.t0 > t - 0.05) U.chain?.add(q.score, U.t0 + q.t0, q.link);
  }
  const k = Math.max(
    U.k,
    U.items.findLastIndex(q => q.t0 <= t),
  ); // 接上声卡时钟会倒回半秒，画面不跟着倒
  if (k !== U.k && k >= 0) {
    // 换到下一首；跳过的补印齐
    U.cells[U.k]?.classList.replace('now', 'done');
    for (let i = Math.max(0, U.k); i < k; i++) {
      if (i === U.k && U.second) continue;
      stamp(i, true);
      U.cells[i].className = 'done';
    }
    U.k = k;
    if (U.items[k].look !== G.look) {
      dress(U.items[k].look);
      paintBack();
    }
    strip.reset();
    U.cells[k].classList.add('now');
    stamp(k, false);
    U.second = false;
  }
  if (k >= 0) {
    const q = U.items[k];
    const b = (t - q.t0) / q.beat;
    if (!U.second && b >= Math.min(q.beats.length - 1, q.L.echo[0].delay ?? 1)) {
      U.second = true;
      stamp(k, true);
    }
    strip.draw({
      C: q.C,
      beats: q.beats,
      look: q.look,
      skin: q.skin,
      rows: q.rows,
      perform: clamp(b, 0, q.beats.length - 0.001),
      pad: $('s-stop').offsetWidth + 24,
    });
  }
  if (t > U.end) finish();
});
function stamp(i, full, quick = false) {
  // 先印你的那块版，回声进来时再印第二块
  const q = U.items[i];
  const c = full ? copyOf(thumb(q.l)) : thumb(q.l, 420, { reveal: [1, 0, q.look.night ? 1 : 0] });
  roll(U.cells[i], c, !quick && motion() ? 360 : 0);
  if (!quick) audio.fx('roller', 0.16);
}
// 显卡重置过，已经贴出来的重印一遍
export const reprint = () =>
  U.cells.forEach((e, i) => {
    if (!e.firstChild) return;
    e.replaceChildren();
    stamp(i, i < U.k || U.second || U.done, true);
  });
// 不想等了：剩下的一口气印完
export function rush() {
  if (!U?.clock || U.done || G.mode !== 'suite') return;
  audio.stop();
  const me = U;
  const todo = U.items.map((_, i) => i).filter(i => i > U.k || (i === U.k && !U.second));
  for (const e of U.cells) e.className = 'done';
  U.k = U.items.length;
  finish();
  // 剩下的可能有几十张，一小批一小批地印，不卡住画面
  const work = () => {
    const t0 = performance.now();
    while (todo.length && performance.now() - t0 < 12) stamp(todo.shift(), true, true);
    if (todo.length && U === me && G.mode === 'suite') setTimeout(work, 8);
  };
  work();
}
// 点一下画面：先问一句，再点才算，免得听着听着碰没了。手快的双击不算第二下
let asked = -1e9;
export function nudge() {
  if (!U?.clock || U.done) return;
  const t = performance.now() - asked;
  if (t > 350 && t < 4000) return rush();
  if (t >= 4000) {
    asked = performance.now();
    toast('再点一下，剩下的直接印完');
  }
}
function finish() {
  U.done = true;
  U.cells[U.k]?.classList.replace('now', 'done');
  audio.fx('register', 0.8);
  dress(LOOKS.canon);
  paintBack();
  const n = U.items.reduce((s, q) => s + q.path.length, 0);
  const sec = Math.round(U.end);
  $('s-text').textContent =
    `${U.items.length}\u00a0首连起来 ${sec > 59 ? Math.floor(sec / 60) + '\u00a0分\u00a0' : ''}${sec % 60}\u00a0秒，一共走了 ${n}\u00a0步。`;
  say($('s-text').textContent);
  const nx = U.back ? null : nextAfter(codaOf(U.vol)); // 听完了接着玩，不用先绕回标题
  $('s-next').hidden = !nx;
  $('s-next').textContent = nx ? `接着玩「${CHAPTERS[nx.ch].name}」` : '';
  $('s-title').classList.toggle('big', !nx);
  $('band').hidden = true;
  $('s-coda').hidden = false;
  hang();
  const me = U;
  setTimeout(() => U === me && G.mode === 'suite' && $(nx ? 's-next' : 's-title').focus(), 400); // 连按的第二下回车不能按到它
}
export const home = () => (U.back ? go.wall() : go.title());
export const onto = () => go.open(nextAfter(codaOf(U.vol)));
export function wallPicture() {
  // 整面墙存成一张图
  const n = U.items.length;
  const c = Math.ceil(Math.sqrt(n * 1.9));
  const r = Math.ceil(n / c);
  const w = Math.min(FINE.wall, Math.floor(FINE.side / (c * 1.08 + 0.08)));
  const h = w * 1.4;
  const g = Math.round(w * 0.08);
  const o = document.createElement('canvas');
  o.width = c * w + (c + 1) * g;
  o.height = r * h + (r + 1) * g;
  const x = o.getContext('2d');
  x.fillStyle = LOOKS.canon.css.ink;
  x.fillRect(0, 0, o.width, o.height);
  U.items.forEach((q, i) => x.drawImage(thumb(q.l), g + (i % c) * (w + g), g + Math.floor(i / c) * (h + g), w, h));
  savePicture(o, `对位-${VOLUMES[U.vol].name}.png`);
}
export const wallWave = b =>
  record(
    b,
    U.items.map(q => q.score),
    `对位-${VOLUMES[U.vol].name}.wav`,
  );
