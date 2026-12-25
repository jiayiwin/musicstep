// 教练：头三关走一步说一句；第一次遇到某件事时说一句；走进死路太久时提醒；按 H 时由浅到深给提示。
import { initial, step, pressed, open, readAt } from './core.js';
import { ask, keyBeat, why, rescue } from './hint.js';
import { guide, arrows, stray, fits, TIPS } from './guide.js';
import { cap } from './rows.js';
import { G, go, $, button, sleep, say, touch, hand, early } from './state.js';
import { store } from './store.js';
import { LEVELS, nextAfter, levelOf, noteOf, led, solved } from './course.js';
import { frameBoard } from './view.js';

const rank = () => LEVELS.indexOf(levelOf(G.L.id)); // 第几关，从 0 数；练习是 -1
// ---------- 棋盘底下那一行 ----------
let noteT = 0;
let heldTo = 0; // 刚说出来的话至少留到什么时候
let lead = null; // 这句话后面还要画出该按的键：键前头说什么；null 就是不画
let pushed = -1; // 推一把的时候，直接叫他按这个键
// now = 贴成一张醒目的纸条
function note(text, now, before = null, key = -1) {
  clearTimeout(noteT);
  $('p-note').textContent = hand(text);
  $('p-note').classList.toggle('now', now);
  lead = before;
  pushed = key;
  mark();
  frameBoard(true);
}
// 头三关叫人照着方框按、叫人退一步的时候，那个键也画成键帽跟在话后面，点一下等于按了
function mark() {
  $('p-note').querySelector('.then')?.remove();
  if (lead === null || !led(G.L)) return;
  const d = pushed >= 0 ? pushed : guided().includes('方框里') ? (arrows(G.L.id, G.C, G.S)[0]?.[1] ?? -1) : -1;
  let k;
  if (off()) {
    k = document.createElement('kbd');
    k.className = 'keycap word';
    k.textContent = touch() ? '退一步' : 'Z';
    k.onclick = () => go.undo();
  } else if (d >= 0) {
    k = cap(d);
    k.onclick = () => go.press(d);
  } else return;
  const span = document.createElement('span');
  span.className = 'then';
  span.append(hand(lead), k);
  $('p-note').append(span);
}
const before = () => (G.stack.length ? (G.stack.at(-2)?.S ?? initial(G.C)) : null);
const guided = () => guide(G.L.id, G.C, G.S, before());
export const off = () => led(G.L) && !!stray(G.C, G.S, before()); // 刚按错了一下，把回声带远了
// 头三关每走一步都照着局面换一句；第一关开头连怎么走一起说，跳过练习的人也接得上
const advice = () =>
  (rank() || G.S.t ? '' : `照方框里的箭头${touch() ? '滑' : '按方向键'}，回声下一拍照着走。`) + guided();
// 平时留在那儿的话
export function rest() {
  const { L } = G;
  if (L.for) {
    note('', false); // 练习的话写在底下那条纸上
    return;
  }
  heldTo = 0;
  note(led(L) ? advice() : noteOf(L), led(L) || !!L.note, '');
  linger();
}
// 头几关过关时说一声：凭什么过的，接下来放的是什么
export function caption(text) {
  note(text, true);
  $('p-note').classList.add('won');
}

// ---------- 只说一次的话 ----------
// 一拍里可能好几件都是头一回，只说排在最前面的那件，别的等下次
function tip(...news) {
  const id = news.find(q => q && !store.data.seen[q]);
  if (!id) return false;
  store.data.seen[id] = 1;
  store.save();
  const help = touch() ? '想不出来就点「提示」，一层一层给。' : '想不出来就按 H，提示一层一层给。';
  note(TIPS[id] ?? help, true, TIPS[id] ? '接着按' : null); // 插一句话，别把正事盖掉
  heldTo = performance.now() + 2600;
  noteT = setTimeout(rest, !TIPS[id] ? 15000 : led(G.L) ? 3600 : 5200); // 头三关还有话要接着说，别占太久
  return true;
}
let nudgeT = 0;
let stuckT = 0;
const idle = (ms, f) => setTimeout(() => G.mode === 'play' && !G.won && !G.busy && f(), ms);
// 头三关停着不动：先推一把，再告诉他去哪儿要提示
function linger() {
  clearTimeout(nudgeT);
  clearTimeout(stuckT);
  const n = rank();
  if (n < 0 || !led(G.L) || G.won) return;
  const bare = f => () => $('p-note').querySelector('.keycap') || f(); // 字条上已经画着该按的键，就别换掉
  if (n === 0)
    nudgeT = idle(
      12000,
      bare(() => {
        const [d, ...more] = ask(G.C, G.S).path;
        if (!more.length) return; // 只差最后一步，留给他自己想
        note(advice(), true, '试试按', d);
      }),
    );
  if (n === 1 && !G.log.bumps) nudgeT = idle(12000, () => tip('wall'));
  stuckT = idle(
    45000,
    bare(() => tip('stuck')),
  );
}
let idleT = 0;
let level = 0; // 提示给到第几层了
let alive = 0; // 退到第几步肯定还走得通
let dead = false; // 已经说过「走不通了」
export function forget() {
  clearTimeout(idleT);
  clearTimeout(nudgeT);
  clearTimeout(stuckT);
  $('p-note').classList.remove('won');
  level = alive = 0;
  dead = false;
  $('b-dead').hidden = true;
  closeHint();
}
function warn() {
  const b = $('b-dead');
  const back = G.stack.length - alive;
  b.textContent = `这里走不通了，退 ${back} 步`;
  b.onclick = e => early(e) || rewind(back);
  b.hidden = false;
  frameBoard(true);
}
// 每走一步、退一步之后调用
export function watch(before, moves) {
  const { C, S } = G;
  clearTimeout(idleT);
  let told = false;
  const lost = off();
  if (moves) {
    const a = pressed(C, before.pos);
    const b = pressed(C, S.pos);
    const me = moves[0];
    const door = me.bump ? C.next[me.d][me.from] : -1; // 你撞的要是一座桥，而它这一拍刚好通了
    const mine = q => q.d >= 0 && G.stack[q.src]?.b.act[0].bump; // 它这一步，走的是你撞墙的那一下
    const n = rank();
    const heeded = S.ear.at(-1) >= 0 && C.voices.some(f => readAt(f, S.t - 1) >= 0); // 刚按的这一下，真有回声会学
    const { log } = G;
    log.steps++;
    if (me.bump) log.bumps++;
    told =
      !lost &&
      tip(
        moves.some((q, v) => v && mine(q) && !q.bump) && 'knock',
        n === 1 && moves.some((q, v) => v && mine(q) && q.bump) && 'both',
        door >= 0 && !open(C, door, before) && open(C, door, S) && 'late',
        n && me.bump && heeded && 'bump',
        n === 1 && log.steps >= 4 && !log.bumps && 'wall',
        n > 2 && S.pos.some((p, v) => v && C.bridge[p] && C.bridge[p] < 16 && !(b & C.bridge[p])) && 'stay',
        n < 3 && log.steps >= 40 && 'stuck',
      );
  }
  const read = performance.now() > heldTo; // 插进来的话已经摆够久了
  if (!told && (rank() < 3 ? lost || read : heldTo && read)) rest();
  else {
    mark(); // 话还留着，键得换成眼前该按的
    linger();
  }
  // 说过走不通以后，退到走得通的地方之前一直留着这句话，步数跟着变
  if (dead && G.stack.length > alive) {
    warn();
    return;
  }
  if (dead) {
    dead = false;
    $('b-dead').hidden = true;
    frameBoard(true);
  }
  alive = Math.min(alive, G.stack.length);
  // 停下来想的时候，顺便看看是不是已经走不通了。走错六步以上才提醒，早了像是在泄底；
  // 但头三关、或者你正站在自己的靶子上（看着像成功了一半），就马上说
  idleT = setTimeout(() => {
    if (G.mode !== 'play' || G.won || G.busy) return;
    const back = rescue(C, G.stack, alive);
    if (!back) {
      alive = G.stack.length;
      return;
    }
    alive = G.stack.length - back;
    if (back < 6 && S.pos[0] !== C.mark[0] && rank() > 2) return;
    dead = true;
    warn();
    say($('b-dead').textContent);
  }, 900);
}
async function rewind(n) {
  closeHint();
  G.swapAt = performance.now();
  const run = G.run;
  const to = G.stack.length - n; // 认准停在第几步：退的时候按钮还在，连点两下就有两轮在退
  while (G.stack.length > to && run === G.run && !G.busy) {
    go.undo();
    await sleep(45);
  }
}

// ---------- 提示：方向 → 关键的一拍 → 下一步和理由 → 走给你看 ----------
// 提示框摊开时，棋盘挪一挪，不让它盖住
let boxAt = 0;
// 按钮是原地换掉的，第二下会点到换上来的那个：头 400 毫秒的鼠标、手指点击不算
$('hint').addEventListener('click', e => e.detail && performance.now() - boxAt < 400 && e.stopPropagation(), true);
// 点完提示框里的按钮，框就收了，底下露出别的按钮：连点的第二下也不算
$('hint').addEventListener('click', e => {
  if (e.detail) G.swapAt = performance.now();
});
function box(text, ...buttons) {
  boxAt = performance.now();
  $('hint-text').textContent = hand(text);
  $('hint-row').replaceChildren(...buttons, button('知道了', closeHint));
  $('hint').hidden = false;
  G.dirty = 2;
  frameBoard(true);
}
export function closeHint() {
  if (G.scene?.ghost) G.scene.ghost = null;
  G.dirty = 2;
  if ($('hint').hidden) return;
  $('hint').hidden = true;
  frameBoard(true);
}
export function hint() {
  const { C, S, L, scene } = G;
  if (G.mode !== 'play' || G.won || G.busy || L.for) return; // 练习里该按什么一直写着
  const r = ask(C, S);
  if (r.len < 0) {
    const n = rescue(C, G.stack, 0);
    box(
      n ? '从这里已经走不通了。' : '这里太绕了，我也没算出来。',
      ...(n ? [button(`退 ${n} 步`, () => rewind(n), true)] : []),
    );
    return;
  }
  const deeper = t =>
    button(
      t,
      () => {
        level++;
        hint();
      },
      true,
    );
  if (level === 0 && L.hint && fits(L, C, S, r.len)) {
    box(L.hint, deeper('再说明白点'));
    return;
  }
  if (level <= 1) {
    level = 1;
    const k = keyBeat(C, S, r.path);
    if (k.t > 0) {
      scene.ghost = k.pos;
      box('让你们同时站到画虚线圈的地方。', deeper('告诉我下一步'));
      return;
    }
    level = 2;
  }
  scene.ghost = null;
  box(
    why(C, S, r.path[0], r.path),
    button(
      '走这一步',
      () => {
        level = 2;
        go.act(r.path[0]);
      },
      true,
    ),
    button('整段走给我看', () => demo(r.path)),
  );
}
async function demo(path) {
  // 演示只是演示：看完回到原来的地方，还是你来解
  const { C, scene } = G;
  const home = G.S;
  const stack = G.stack;
  const run = G.run;
  let S = home;
  closeHint();
  note('', false); // 底下的话说的是演示之前的局面
  G.busy = G.demo = true;
  G.demoAt = performance.now();
  for (const u of path) {
    const r = step(C, S, u);
    S = r.S;
    G.stack = [...G.stack, { S, b: { act: r.act }, think: 0 }];
    G.S = S;
    const now = performance.now();
    scene.set(S, r.act, now);
    G.stepAt = now;
    go.queue();
    go.count();
    go.sound(r.act);
    await sleep(700);
    if (run !== G.run) return;
    if (!G.demo) break; // 看够了，按任何键都能停
  }
  if (G.demo) await sleep(700);
  if (run !== G.run) return;
  G.S = home;
  G.stack = stack;
  scene.set(home);
  G.stepAt = -1e9;
  go.queue();
  go.count();
  G.busy = G.demo = false;
  rest();
  const l = levelOf(G.L.id);
  const other = nextAfter(l, solved(l)); // 看完还是不想碰这一关，就先放着
  G.plan = [...home.hist, ...path];
  box(
    '轮到你了。刚才的走法，淡淡地写在底下的谱上。',
    button('再看一遍', () => demo(path)),
    ...(other ? [button('先去下一关', () => go.open(other))] : []),
  );
}
