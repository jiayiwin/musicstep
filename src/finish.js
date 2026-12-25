// 过关：落主和弦 → 倒带 → 你的解法当曲子演奏一遍 → 印成海报。
// 演奏时按回车、点画面，都是停下来直接看海报；点「下一关」就连海报也不看了。
import { initial, trace } from './core.js';
import { compose } from './music.js';
import { lap, passes, partsOf } from './audio.js';
import { G, go, $, clamp, sleep, motion, toast, say, toBoard, thump } from './state.js';
import { roll } from './host.js';
import { FINE, savePicture, saveWave } from './files.js';
import { store } from './store.js';
import { LEVELS, CHAPTERS, nextAfter, encoreOf, isCoda, isExtra, numberOf, two, parOf, solved, modeOf } from './course.js';
import { audio, newSheet, show, paintBack, hooks } from './view.js';
import { beatAt } from './poster.js';
import { pieceOf, print, fieldOf, legs } from './piece.js';
import { forget, caption } from './coach.js';

let shown = null; // 海报页上正摆着的那一张。gallery = 从海报墙点进来看的，不是刚过关
let rerun = false; // 刚过的这一关，早就解开过
const onward = l => (isCoda(l.ch) ? null : nextAfter(l, rerun)); // 终曲之后不是下一关，是把这一卷连起来听
// 去的不是挨着的那一关，就把号码写出来。中间只隔着一关加演的，也算挨着
const nameOf = (l, nx) => {
  const n = numberOf(nx) - numberOf(l);
  return n === 1 || (n === 2 && isExtra(LEVELS[numberOf(l)])) ? '下一关' : `去第 ${numberOf(nx)} 关`;
};
const here = () => LEVELS.find(l => l.id === G.L.id);
function log(path) {
  // 这一局留在纸上的痕迹：试过又退掉的路，和想得最久的那一步
  const end = new Set();
  trace(G.C, path).forEach(b => b.act.forEach((a, v) => legs(a, v).forEach(e => end.add(e))));
  let t = 0;
  let ms = 0;
  G.stack.forEach((q, i) => {
    if (q.think > ms) {
      ms = q.think;
      t = i;
    }
  });
  return {
    tried: [...G.log.tried].filter(
      e => !end.has(e) && !end.has(Math.floor(e / 1e4) * 1e4 + (e % 100) * 100 + Math.floor((e % 1e4) / 100)),
    ),
    pause: ms > 3000 ? [t, Math.min(3600, Math.round(ms / 1000))] : null,
    ...(G.L.tape && { tape: G.L.echo.find(f => f.keys).keys }),
  };
}
let skipped = false; // 过关后不想听，直接要海报
export function skip() {
  skipped = true;
  audio.stop();
  G.release?.();
}
export async function win() {
  const run = G.run;
  const live = () => run === G.run;
  const { C, L, tune, skin, scene } = G;
  const path = [...G.S.hist];
  const l = here();
  G.won = true;
  G.wonAt = performance.now();
  skipped = false;
  G.pending.length = 0;
  thump('heavy');
  scene.queue = scene.trail = []; // 过关了，不再指下一步
  forget();
  rerun = solved(l);
  store.solve(l.id, path, log(path));
  const novice = LEVELS.filter(solved).length <= 3;
  if (novice) caption('你们俩同时站上了靶子：过关！');
  audio.pedal(0);
  audio.land(tune.end);
  $('play').classList.add('quiet');
  $('band').classList.add('quiet');
  $('desk').inert = true; // 看不见的按钮不该还按得到
  toBoard();
  const nx = onward(l);
  const b = $('b-next');
  b.textContent = nx ? nameOf(l, nx) : '海报';
  b.hidden = false;
  say('对上了，过关。');
  await sleep(110);
  if (!live()) return;
  audio.fx('register', 0.85);
  scene.glow = C.mark.map(() => 1);
  if (motion()) scene.burst = performance.now();
  G.dirty = 2;
  await sleep(novice && !skipped ? 1500 : 520); // 头几关多停一会儿，看清两个人都站在靶子上
  if (!live()) return;
  const score = compose(C, path, modeOf(L), tune, skin);
  const beats = trace(C, path);
  audio.prepare(partsOf(score));
  if (motion() && !skipped) {
    const gap = Math.min(26, 320 / path.length);
    for (let i = G.stack.length - 1; i >= 0; i--) {
      scene.back(i ? G.stack[i - 1].S : initial(C), G.stack[i].b.act, performance.now(), gap + 6);
      G.dirty = 3;
      await sleep(gap);
      if (!live()) return;
    }
  }
  if (document.hidden) {
    while (document.hidden) await sleep(200); // 人切走了就先不演，等他回来、声卡醒了再开始
    await sleep(400);
    if (!live()) return;
  }
  if (novice && !skipped) caption('你刚才按的每一下，都是一个音。连起来听一遍：');
  if (!skipped) await perform(score, beats);
  if (!live()) return;
  G.onBeat = null;
  await poster(l);
}
// 演奏：画面跟着声卡的时钟走。短的先独奏、再二重、再全奏
export function perform(score, beats) {
  const { C, scene } = G;
  const P = audio.perform(score);
  const clock = P ? () => audio.time : () => performance.now() / 1000;
  const t0 = P ? P.t0 : clock() + 0.1;
  const b = P ? P.beat : 30 / score.bpm;
  const laps = passes(score);
  const len = lap(score);
  let at = -1;
  let pass = 0;
  const fresh = p => {
    scene.set(initial(C));
    scene.paths = C.start.map(() => []);
    scene.queue = [];
    at = -1;
    pass = p;
  };
  fresh(0);
  return new Promise(done => {
    G.release = done;
    G.onBeat = now => {
      const all = (clock() - t0) / b;
      const p = clamp(Math.floor(all / len), 0, laps - 1);
      const x = all - p * len;
      const k = Math.floor(x);
      if (p !== pass) fresh(p);
      while (at < Math.min(k, beats.length - 1)) {
        const q = beats[++at];
        scene.set(q.after, q.act, now, Math.min(170, b * 800), b * 960);
        q.act.forEach((a, v) => {
          for (let i = 1; i < a.way.length; i++) scene.paths[v].push([a.way[i - 1], a.way[i], now + (i - 1) * 60]); // 跳过去的那一段不画线
        });
        G.dirty = 3;
      }
      G.perform = clamp(x, 0, beats.length - 0.001);
      G.dirty = 2;
      if (p === laps - 1 && k >= beats.length + 2) {
        G.onBeat = null;
        done();
      }
    };
  });
}
export async function poster(l, gallery = false) {
  if (gallery) audio.quiet(); // 刚过关的，让最后一个音自己收尾
  const p = pieceOf(l);
  const parts = partsOf(p.score);
  if (gallery) audio.prepare(parts); // 重新打开网页后还没算过这些音：先交给后台，不在主线程上现算
  const rec = store.data.solved[l.id];
  const nx = onward(l);
  const extra = gallery ? null : isCoda(l.ch) ? nextAfter(l) : encoreOf(l); // 主按钮旁边多给的一条路
  const look = p.look;
  shown = { ...p, gallery };
  head = null;
  await newSheet(
    () => {
      G.perform = -1; // 纸翻过去以后再放手，不然谱带会先跳回没演奏的样子
      show('win');
      $('win').setAttribute('aria-label', gallery ? '海报' : '过关');
      paintBack();
      $('w-name').textContent = l.name;
      const n = LEVELS.filter(solved).length;
      const first = !gallery && n === 1;
      $('win').classList.toggle('few', !gallery && n <= 3); // 头几张先只给「下一关」，存图片、存音频晚点再说
      $('w-stat').textContent =
        `${first ? '你的走法，印成了这张海报。\n' : ''}${rec.n} 步，${rec.n <= parOf(l) ? '没有更短的了' : `最短是 ${parOf(l)} 步`}。`;
      $('w-next').textContent = gallery ? '重玩这关' : nx ? nameOf(l, nx) : '整卷连起来听';
      $('w-wall').hidden = !gallery;
      $('w-again').hidden = gallery;
      $('w-extra').hidden = !extra || extra === nx;
      $('w-extra').textContent = !extra ? '' : isCoda(l.ch) ? `接着玩「${CHAPTERS[extra.ch].name}」` : `加演 ${two(extra)}，难一点`;
      $('w-sheet').replaceChildren();
      $('w-next').focus({ preventScroll: true });
      const runs = !motion()
        ? [[1, 1, 1]]
        : look.three
          ? [
              [0, 1, 0],
              [1, 1, 0],
              [1, 1, 1],
            ]
          : [
              [0, 1, 1],
              [1, 1, 1],
            ];
      const run = G.run; // 海报也是一块版一块版印上去的
      (async () => {
        for (const reveal of runs) {
          if (run !== G.run) return;
          const c = print(p, 900, { reveal, dpr: 1.6 });
          roll($('w-sheet'), c, motion() ? 420 : 0);
          audio.fx('roller', 0.4);
          if (motion()) await sleep(300);
        }
        for (let i = 0; gallery && run === G.run && !audio.ready(parts) && i < 80; i++) await sleep(60);
        if (gallery && document.hidden) {
          while (document.hidden && run === G.run) await sleep(200); // 切走了就等人回来、声卡醒了再放
          await sleep(400);
        }
        if (gallery && run === G.run && !audio.playing) replay(); // 墙上的每一张都是一首曲子，翻开就放
      })();
    },
    look,
    fieldOf(l),
  );
}
// 显卡重置过，海报重印
export const redo = () => $('w-sheet').replaceChildren(print(shown, 900, { dpr: 1.6 }));
export function next() {
  if (G.mode !== 'win') {
    const nx = onward(here());
    nx ? go.open(nx) : skip();
    return;
  }
  const nx = onward(shown.l);
  if (shown.gallery) again();
  else if (nx) go.open(nx);
  else go.suite(CHAPTERS[shown.l.ch].vol);
}
// 海报上按 → 也是往下走：刚学会按 → 的人，最先试的就是它
export const forward = () => shown.gallery || next();
export const again = () => go.open(shown.l, { card: false });
export const encore = () => go.open(isCoda(shown.l.ch) ? nextAfter(shown.l) : encoreOf(shown.l));
export const leave = () => (shown.gallery ? go.wall() : go.title());

// 再听一遍：海报底下的谱上走一条线，听到哪走到哪
let head = null;
export function replay() {
  const P = audio.perform(shown.score);
  head = P && { ...P, lap: lap(shown.score), laps: passes(shown.score), T: shown.beats.length };
}
hooks.frame.push(() => {
  const e = $('w-head');
  const at = head && G.mode === 'win' && audio.playing ? (audio.time - head.t0) / head.beat : -1;
  const x = head ? at - Math.min(head.laps - 1, Math.floor(at / head.lap)) * head.lap : 0; // 最后一遍走完就收，不再从头走
  e.hidden = at < 0 || x > head.T - 0.3;
  if (!e.hidden) e.style.left = `${beatAt(x, head.T) * 100}%`;
});
const title = p => `对位-${two(p.l)}-${p.l.name}`;
export const picture = () => savePicture(print(shown, FINE.poster, { dpr: (2.7 * FINE.poster) / 1600 }), title(shown) + '.png');
export const wave = b => record(b, [shown.score], title(shown) + '.wav');
export async function record(b, scores, name) {
  const text = b.textContent;
  const held = document.activeElement === b; // 按钮一禁用焦点就丢，录完要还给它
  b.textContent = '正在录…';
  b.disabled = true;
  try {
    saveWave(await audio.wav(scores), name);
  } catch {
    toast('这个浏览器录不了音频');
  } finally {
    b.textContent = text;
    b.disabled = false;
    if (held && document.activeElement === document.body) b.focus({ preventScroll: true });
  }
}
