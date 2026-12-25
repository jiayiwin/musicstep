// 练习怎么开、怎么说、怎么过。棋盘、走步、声音都和正式关卡共用，不同的是底下那条纸：不放谱带，专门说话。
import { LESSONS } from './lessons.js';
import { lesson, AGAIN } from './guide.js';
import { WAY } from './say.js';
import { G, go, $, touch, hand, motion } from './state.js';
import { store } from './store.js';
import { LEVELS, solved, numberOf } from './course.js';
import { cap, rows } from './rows.js';
import { audio } from './view.js';

export const FIRST = LESSONS[0]; // 基本功，「怎么玩」里也能重走
export const met = q => !!store.data.seen['x' + q.for]; // 存档里记着哪几张练过了，或者跳过了
// 开这一关之前还差哪几张没练。基本功是头一张：才解开几关的人，从哪一关进来都先练
export const due = l =>
  LESSONS.filter(q => !met(q) && (q.for === l.id ? !solved(l) : q === FIRST && LEVELS.filter(solved).length < 4));

let out = null; // 这一张练完了、跳过了，告诉等着的人。从菜单里走掉的，就没人再等
let label = '';
export async function practise(list, to) {
  for (const [i, q] of list.entries()) {
    label = list[i + 1] ? '继续' : `${store.half(to.id).length ? '回' : '开始'}第 ${numberOf(to)} 关`;
    await new Promise(done => {
      out = done;
      go.sheet(q);
    });
    store.data.seen['x' + q.for] = 1;
    store.save();
  }
}
export function onward() {
  const f = out;
  out = null;
  f?.();
}

function speak(text, next) {
  $('x-text').textContent = hand(text);
  $('x-next').hidden = true;
  if (next === AGAIN) {
    const k = document.createElement('kbd');
    k.className = 'keycap word';
    k.textContent = touch() ? '从头来' : 'R';
    k.onclick = () => go.again();
    $('x-do').replaceChildren(...(touch() ? [k] : ['按', k, '从头来']));
  } else if (typeof next === 'number') {
    const k = cap(next);
    k.onclick = () => go.press(next); // 键帽点一下，等于按了
    $('x-do').replaceChildren(touch() ? `往${WAY[next]}滑` : '按方向键', k);
  } else $('x-do').replaceChildren(...[next ?? []].flat());
}
// 每走一步、退一步之后，照着局面说一句，再指一步。走岔了不拦着
export function tell() {
  const { C, L, S, stack } = G;
  $('x-do').classList.remove('both');
  $('band').classList.remove('passed');
  speak(...lesson(L, C, S, !!stack.at(-1)?.b.act[0].bump));
}
export function pass() {
  const { C, S, L, tune, scene } = G;
  G.won = true;
  G.wonAt = performance.now();
  G.pending.length = 0;
  audio.pedal(0);
  audio.land(tune.end);
  audio.fx('register', 0.7, { delay: 0.1 });
  scene.glow = C.mark.map(() => 1);
  if (motion()) scene.burst = performance.now() + 110; // 等最后一步站稳
  scene.queue = []; // 过关了，圈里不再指下一步
  G.dirty = 2;
  // 头一张过了，把两排按键并着摆出来：走的一样，只是错开一拍。后面每一关底下的谱带就是它
  const both =
    L === FIRST &&
    rows(S.hist, [
      [hand('你按的'), 0],
      ['回声走的', 1],
    ]);
  speak(L.done, both || '');
  $('x-do').classList.toggle('both', !!both);
  $('band').classList.add('passed');
  $('x-next').textContent = label;
  $('x-next').hidden = false;
  $('x-next').focus({ preventScroll: true });
}
