// 提示的「想」：从当前局面找一条解，挑出最关键的一拍，并说清下一步为什么这么走。只算不画。
import { initial, key, open, pressed, step, trace } from './core.js';
import { solve } from './solve.js';
import { WAY } from './say.js';

const LIMIT = { maxDepth: 80, maxStates: 1.2e6 };
export const ask = (C, S, o = LIMIT) => solve(C, S, o);

// 关键的一拍：有人撑着、有人过桥，或者两人对调 > 跳过去、你撞墙而它走通 > 你走通而它撞墙。取最靠前的一个。
// 大家现在就站着的位置不算，指给人看等于没说；走一两步就到的也不算，那是下一层提示的事。一个都挑不出来，t 就是 0
// 圈只说站在哪，不说按过什么。直奔过去的几种走法里，只要有一种会走进死路，这个位置就不能拿来指路
function honest(C, S, pos) {
  const seen = new Set([key(C, S)]);
  for (let now = [S]; now.length; ) {
    const there = now.filter(q => q.pos.every((p, v) => p === pos[v]));
    if (there.length) return there.every(q => solve(C, q, LIMIT).len >= 0);
    now = now.flatMap(q => [0, 1, 2, 3].map(u => step(C, q, u).S)).filter(q => !seen.has(key(C, q)) && seen.add(key(C, q)));
  }
  return false;
}
export function keyBeat(C, S, path) {
  const beats = trace(C, path, S);
  const lead = [...trace(C, S.hist), ...beats].map(b => b.act[0]);
  const still = t => beats[t].before.pos.every((p, v) => p === S.pos[v]);
  const last = path.length - 1;
  const near = last > 6 ? 3 : last > 2 ? 2 : 1;
  const list = still(last) ? [] : [{ w: 0.5, t: last }];
  beats.forEach((b, t) => {
    if (t < near || t === last || still(t)) return;
    const press = b.before.pos.map(p => C.pedal[p]);
    let w = b.act[0].swap ? 3 : 0;
    b.act.forEach((a, v) => {
      if (a.d < 0) return;
      const over = a.way.slice(1).map(i => C.bridge[i]).find(q => q && q < 16) ?? 0;
      if (over && press.some((p, i) => i !== v && p & over)) w = Math.max(w, 3);
      if (!a.swap && a.to !== a.way.at(-1)) w = Math.max(w, 2.5);
      if (v && a.way.slice(1).some(i => C.gate[i])) w = Math.max(w, 1.5);
      if (v && lead[a.src]) {
        if (lead[a.src].bump && !a.bump) w = Math.max(w, 2);
        if (!lead[a.src].bump && a.bump) w = Math.max(w, 1);
      }
    });
    list.push({ w, t }); // w = 0 的平平无奇，前面几个都会带人走进死路才用得上
  });
  list.sort((a, b) => b.w - a.w || a.t - b.t);
  const { t } = list.find(q => honest(C, S, beats[q.t].before.pos)) ?? { t: 0 };
  return { t, pos: beats[t].before.pos };
}
// 下一步往哪走、为什么
export function why(C, S, u, path) {
  const beats = trace(C, path, S);
  const act = beats[0].act;
  const me = act[0];
  const dir = `往${WAY[u]}。`;
  const say = text => dir + text;
  const door = i => i >= 0 && (C.bridge[i] || C.gate[i]) && !open(C, i, S);
  const used = t => beats[t]?.act.some((a, v) => v && a.src === S.t && !a.bump); // 第 t 拍有回声照着这一步走通了
  if (me.swap && me.to === act[1].to) return say('你们俩同一拍踩上换位格，换了等于没换。');
  if (act.some(a => a.swap)) return say(C.swap[me.way.at(-1)] && !me.bump ? '踩上换位格，你们俩对调。' : '它这一拍踩上换位格，你们俩对调。');
  if (C.hush[S.pos[0]]) return say(me.bump ? '站在休止格上按的，它听不见，正好等一拍。' : '在休止格上按的，它听不见，不会跟着你走。');
  if (me.bump) {
    // 撞墙：它之后会怎么用这一步
    const j = beats.findIndex((_, t) => t && used(t));
    if (j > 0) return say(`你走不动，可 ${j} 拍以后它走得动。`);
    if (C.pedal[S.pos[0]]) return say('你站着不动，踏板就一直踩着。');
    if (door(C.next[u][S.pos[0]])) return say('桥还断着。撞一下，等它通。');
    return say('撞一下，等它一拍。');
  }
  if (me.to === me.from) return say('踩上旁边的记号格，又从脚下这个出来：人没动，这一步它照样学。');
  if (me.to !== me.way.at(-1)) return say('踩上记号，你就到另一头了。');
  if (me.way.slice(1).some(i => C.bridge[i] || C.gate[i])) return say('桥正通着，趁现在过。');
  if (C.pedal[me.to]) return say('去踩踏板。');
  if (beats.every(b => b.after.pos[0] === C.mark[0])) return say('站上你的靶子。'); // 只是路过的不算
  if (me.way.length > 2) return say('会一直滑到头。');
  const k = beats.findIndex((b, t) => t && b.act.some((a, v) => v && a.src === S.t && !a.bump && C.pedal[a.to]));
  if (k > 0) return say(`${k} 拍以后，它会照着这一步踩上踏板。`);
  const ped = C.pedal[S.pos[0]] & ~pressed(C, beats[0].after.pos); // 你正踩着的这块，走了就没人踩了
  if (ped) return say('这里踩够了，可以走了。');
  const loop = C.voices.length === 1 && C.voices[0].kind === 'loop' ? C.voices[0].delay : 0;
  return loop && S.t < loop ? say(`这是它要学的第 ${S.t + 1} 步。`) : dir;
}
// 走进死路了吗？返回要退几步才活过来（0 = 还活着，或者算不出来）。
// 一旦走死，后面每一步都是死的，所以可以对半找；alive = 已经确认活着的步数，不重复算
export function rescue(C, stack, alive = 0) {
  const at = k => (k ? stack[k - 1].S : initial(C));
  const dead = k => {
    const r = solve(C, at(k), { maxDepth: 80, maxStates: 3e5 });
    return r.len < 0 && !r.over;
  };
  if (!stack.length || !dead(stack.length)) return 0;
  let lo = alive;
  let hi = stack.length;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (dead(m)) hi = m;
    else lo = m;
  }
  return stack.length - lo;
}
