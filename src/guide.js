// 照着眼前的局面说话：练习底下那句、头三关的字条和画在格子上的箭头、窍门还用不用得上。
// 只看眼前的局面和刚按的那一下，不看更早：走岔了再绕回来，听到的和一路走对的人一样。只算不画，测试会把每个局面都念一遍。
import { initial, step, won, pressed, heard, open, key } from './core.js';
import { solve } from './solve.js';

// 回声下一拍会站到哪格；没路就还在原地
function ahead(C, S) {
  const at = S.pos[1];
  const d = heard(C.voices[0], S.t, S.ear);
  if (d < 0) return at;
  const to = C.next[d][at];
  return open(C, to, S) ? to : at;
}

// ---------- 头三关 ----------
export const GUIDED = ['c1', 'c2', 'c3'];
// 从一格走到最近的一处 there，返回 [从哪一格, 往哪走] 的列表；断着的桥不算路，走不到就是空的。
// on = 哪几格眼下站着人：桥上有人就不断。只有马上要走的人才用得上，回声走到时人早挪开了
function walk(C, S, from, there, on = []) {
  const press = pressed(C, S.pos);
  const came = new Map([[from, null]]);
  for (const i of came.keys())
    C.next.forEach((f, d) => {
      const to = f[i];
      if (to >= 0 && !came.has(to) && open(C, to, { t: S.t, pos: on }, press)) came.set(to, [i, d]);
    });
  const way = [];
  for (let q = came.get([...came.keys()].find(there)); q; q = came.get(q[0])) way.unshift(q);
  return way;
}
// 回声还有哪几步没人替它按：从它下一拍站的地方走到靶子
export const route = (C, S) => walk(C, S, ahead(C, S), i => i === C.mark[1]);
// 画在格子上的箭头，头一个就是接下来该按的键。先画回声的路；它用不着你了，就画你回家的路，只留最后一步给你自己想；
// 第三关桥还断着，画的是你去踩踏板的路。比 route 多一项：这是谁要走的（0 是你）
export function arrows(id, C, S) {
  const way = route(C, S).map(q => [...q, 1]);
  if (way.length) return way;
  const mine = there => walk(C, S, S.pos[0], there, S.pos).map(q => [...q, 0]);
  if (ahead(C, S) === C.mark[1]) return mine(i => i === C.mark[0]).slice(0, -1);
  return id === 'c3' ? mine(i => C.pedal[i]) : [];
}
const KEYS = '↑→↓←';
// 刚按的这一下把回声带远了，或者带下了靶子：返回该说的话，没有就是空的。before = 上一拍的局面
export function stray(C, S, before) {
  if (!before) return '';
  const did = `你按了\u00a0${KEYS[S.hist.at(-1)]}`; // 箭头别单独甩到下一行
  if (ahead(C, before) === C.mark[1])
    return ahead(C, S) === C.mark[1] ? '' : `${did}，回声也会照着走，就离开靶子了。先退一步。`;
  const [want] = route(C, before);
  if (!want || S.hist.at(-1) === want[1] || route(C, S).length <= route(C, before).length) return '';
  return `回声要的是\u00a0${KEYS[want[1]]}，${did}，它也会照着走。先退一步。`;
}
const BOTH = '让你们俩同时站上自己的靶子。';
const HOME = '你也回靶子：照方框里的箭头按。';
const OWN = {
  c1: (C, S, me) => (me ? '你到了，回声还没到。照方框里的箭头再按一下，送它过去。' : BOTH),
  c2: (C, S, me) =>
    me
      ? '你已经在靶子上了，先送回声：照方框里的箭头，一个个按完再回来。'
      : '照方框里的箭头，一个个按完，再回你自己的靶子。',
  c3: (C, S, me, was) => {
    const [p, q] = S.pos;
    const fetch = arrows('c3', C, S).length
      ? '先去踩住踏板，桥就通了：照方框里的箭头按。'
      : '桥断了，你被关在这边了。退几步再来。';
    if (q === C.start[1]) {
      if (C.pedal[p]) return '桥通了。踩着别走，照方框里的箭头按，它就从桥上过来。';
      if (C.pedal[was[0]]) return '你一走，桥就断了。照方框里的箭头按，回去踩着别走。';
      if (!route(C, S).length) return fetch;
    }
    if (C.bridge[q] && ahead(C, S) === C.mark[1] && C.pedal[p])
      return '它上桥了，桥就不会断。你可以走了：照方框里的箭头按。';
    if (route(C, S).length) return '照方框里的箭头按，把回声送上靶子。';
    return ahead(C, S) === C.mark[1] ? `回声下一拍就到靶子了。${HOME}` : fetch;
  },
};
export function guide(id, C, S, before = null) {
  const [p, q] = S.pos;
  const [me, it] = S.pos.map((c, v) => c === C.mark[v]);
  const next = ahead(C, S);
  const oops = stray(C, S, before);
  if (oops) return oops;
  if (S.t && it && !me) {
    if (next !== q) return '回声到了，可它下一拍还会照圈里的箭头走开。';
    return arrows(id, C, S).length ? `回声到了，不会走开。${HOME}` : '回声到了，它前面没路，不会走开。就差你。';
  }
  if (next !== q && next === C.mark[1]) {
    if (me) return '回声下一拍就到。你撞一下墙，原地等它。';
    if (C.next.some(f => f[p] === C.mark[0])) return '回声下一拍就到靶子了。你往哪走，能和它同时到？';
  }
  return OWN[id](C, S, me, before?.pos ?? C.start);
}
// 按 H 先给的那句窍门还用不用得上：只差一两步了、窍门说的事已经做完了，就直接说下一步
export const fits = (l, C, S, left) => left > 2 && !(l.id === 'c3' && S.pos[1] !== C.start[1]);

// 头一回遇到才说的话，说过就不再说
export const TIPS = {
  knock: '你撞的墙，就是回声走的路。',
  both: '你撞的那一下，回声也学了，只是它那边也没路。',
  late: '桥等大家走完这一拍才变，下一拍就能过。',
  bump: '撞墙也算一拍，回声照样会学。',
  wall: '没路的方向也能按：你不动，回声照样走。',
  stay: '桥上有人就不会断，你也能上。',
};

// ---------- 练习 ----------
const spot = (C, S, bump) => `${key(C, S)}${bump ? ' 撞' : ''}`;
const known = new Map();
function lines(L, C) {
  if (known.has(L)) return known.get(L);
  const m = new Map();
  for (const [list, line] of Object.entries({ ...L.say, ...L.astray }))
    for (const keys of list.split(' ')) {
      let S = initial(C);
      let bump = false;
      for (const c of keys) {
        const r = step(C, S, 'URDL'.indexOf(c));
        S = r.S;
        bump = r.act[0].bump;
      }
      m.set(spot(C, S, bump), line);
    }
  known.set(L, m);
  return m;
}
export const AGAIN = 'again'; // 教歪了，再往下走也救不回来：指的不是方向，是「从头来」
// 返回 [说的话, 接着该按哪个方向]。该按哪个由求解器现算：几个键一样近，先挑接得回教的那条路的，再挑走得动的
export function lesson(L, C, S, bump) {
  const m = lines(L, C);
  const line = m.get(spot(C, S, bump)) ?? L.lost;
  if (Array.isArray(line)) return line;
  const left = q => (won(C, q) ? 0 : solve(C, q).len);
  const now = left(S);
  if (now < 0) return [L.stuck, AGAIN];
  const good = [0, 1, 2, 3].map(u => ({ u, ...step(C, S, u) })).filter(r => left(r.S) === now - 1);
  const best =
    good.find(r => Array.isArray(m.get(spot(C, r.S, r.act[0].bump)))) ?? good.find(r => !r.act[0].bump) ?? good[0];
  return [line, best.u];
}
