// 提示的「想」：从当前局面找一条解，挑出最关键的一拍，并说清下一步为什么这么走。只算不画。
import { initial, pressed, trace } from './core.js';
import { solve } from './solve.js';
import { WAY } from './say.js';

const LIMIT = { maxDepth: 80, maxStates: 1.2e6 };
export const ask = (C, S, o = LIMIT) => solve(C, S, o);

// 关键的一拍：有人撑着、有人过桥 > 你撞墙而它走通 > 你走通而它撞墙。取最靠前的一个。
// 大家现在就站着的位置不算，指给人看等于没说；一个都挑不出来，t 就是 0
export function keyBeat(C, S, path) {
  const beats = trace(C, path, S);
  const lead = [...trace(C, S.hist), ...beats].map(b => b.act[0]);
  const still = t => beats[t].before.pos.every((p, v) => p === S.pos[v]);
  const last = path.length - 1;
  let best = { w: 0, t: still(last) ? 0 : last };
  beats.forEach((b, t) => {
    if (t === last || still(t)) return;
    const press = b.before.pos.map(p => C.pedal[p]);
    let w = 0;
    b.act.forEach((a, v) => {
      if (a.d < 0) return;
      const br = a.bump ? 0 : C.bridge[a.to];
      if (br && br < 16 && press.some((p, i) => i !== v && p & br)) w = Math.max(w, 3);
      if (v && lead[a.src]) {
        if (lead[a.src].bump && !a.bump) w = Math.max(w, 2);
        if (!lead[a.src].bump && a.bump) w = Math.max(w, 1);
      }
    });
    if (w > best.w) best = { w, t };
  });
  return { t: best.t, pos: beats[best.t].before.pos };
}
// 下一步往哪走、为什么
export function why(C, S, u, path) {
  const beats = trace(C, path, S);
  const me = beats[0].act[0];
  const dir = `往${WAY[u]}。`;
  const ped = C.pedal[S.pos[0]] & ~pressed(C, beats[0].after.pos); // 你正踩着的这块，走了就没人踩了
  if (me.bump) {
    // 撞墙：它之后会怎么用这一步
    const j = beats.findIndex((b, t) => t && b.act.some((a, v) => v && a.src === S.t && !a.bump));
    if (j > 0) return `${dir}你走不动，可 ${j} 拍以后它走得动。`;
    if (C.pedal[S.pos[0]]) return `${dir}你站着不动，踏板就一直踩着。`;
    return `${dir}撞一下，等它一拍。`;
  }
  if (C.bridge[me.to]) return `${dir}桥正通着，趁现在过。`;
  if (C.pedal[me.to]) return `${dir}去踩踏板。`;
  if (me.to === C.mark[0]) return `${dir}站上你的靶子。`;
  const k = beats.findIndex((b, t) => t && b.act.some((a, v) => v && a.src === S.t && !a.bump && C.pedal[a.to]));
  if (k > 0) return `${dir}${k} 拍以后，它会照着这一步踩上踏板。`;
  return ped ? `${dir}这里踩够了，可以走了。` : dir;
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
