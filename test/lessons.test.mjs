// 练习：最短的走法就是教的那条；怎么乱走都走不进死路，走得进的都叫人从头来；教的每一步都有话说。
// 练习和头三关里说的话：把到得了的每个局面都念一遍，句子里说的事得真是那样。
// node test/lessons.test.mjs
import { compile, initial, step, won, key, pressed, open, heard } from '../src/core.js';
import { solve } from '../src/solve.js';
import { LESSONS } from '../src/lessons.js';
import { LEVELS } from '../src/levels.js';
import { GUIDED, guide, route, arrows, fits, lesson, AGAIN } from '../src/guide.js';

let bad = 0;
const must = (good, why) => {
  if (good) return;
  bad++;
  console.log('✗ ' + why);
};
for (const q of LESSONS) {
  const C = compile(q);
  const taught = Object.keys(q.say).sort((a, b) => a.length - b.length);
  must(
    LEVELS.some(l => l.id === q.for && l.ch === q.ch),
    `${q.id} 排在 ${q.for} 前面，但没有这一关，或者不是同一章`,
  );
  taught.forEach((k, i) => {
    must(k.length === i && taught.at(-1).startsWith(k), `${q.id} 第 ${i} 步缺一句，或者接不上：「${k}」`);
    const next = q.say[k][1];
    if (taught[i + 1]) must('URDL'[next] === taught[i + 1].at(-1), `${q.id}「${k}」叫人按的和下一句对不上`);
  });
  // 教的路走得通，而且没有更短的
  let S = initial(C);
  for (const k of taught) {
    must(!won(C, S), `${q.id} 走到「${k}」就已经过了`);
    const next = q.say[k][1];
    S = step(C, S, typeof next === 'number' ? next : 0).S;
  }
  must(won(C, S), `${q.id} 照着教的走，过不了`);
  const { len } = solve(C, initial(C));
  must(len === taught.length, `${q.id} 最短 ${len} 步，教的是 ${taught.length} 步`);
  if (typeof q.say[taught.at(-1)][1] === 'string') {
    // 说「随便按哪个方向」的，四个方向都得过
    let B = initial(C);
    for (const c of taught.at(-1)) B = step(C, B, 'URDL'.indexOf(c)).S;
    for (let u = 0; u < 4; u++) must(won(C, step(C, B, u).S), `${q.id} 最后一下按 ${'URDL'[u]} 过不了`);
  }
  // 走得到的每个局面都还有救
  const seen = new Set([key(C, initial(C))]);
  const todo = [initial(C)];
  let dead = 0;
  while (todo.length) {
    const S = todo.pop();
    if (won(C, S)) continue;
    if (solve(C, S).len < 0) dead++;
    for (let u = 0; u < 4; u++) {
      const n = step(C, S, u).S;
      const k = key(C, n);
      if (!seen.has(k)) {
        seen.add(k);
        todo.push(n);
      }
    }
  }
  must(!dead === !q.stuck, `${q.id} 有 ${dead} 个局面走不通，${q.stuck ? '却' : '没'}写着走不通说什么`);
  console.log(`${q.id}  ${q.name}  ${taught.length} 步，${seen.size} 个局面`);
}
// ---------- 说的话对不对得上 ----------
// 每个局面，连同是怎么走到的（上一拍的局面、有没有撞墙）
const KEYS = '↑→↓←';
function* everywhere(C) {
  const first = { S: initial(C), before: null, bump: false, by: '' };
  const seen = new Set([`${key(C, first.S)}|`]);
  const todo = [first];
  while (todo.length) {
    const q = todo.shift();
    if (won(C, q.S)) continue;
    yield q;
    for (let u = 0; u < 4; u++) {
      const r = step(C, q.S, u);
      const n = { S: r.S, before: q.S, bump: r.act[0].bump, by: q.by + KEYS[u] };
      const k = `${key(C, n.S)}|${key(C, q.S)}|${n.bump}`;
      if (!seen.has(k)) {
        seen.add(k);
        todo.push(n);
      }
    }
  }
}
// 话里提到的事 → 局面得是这样。me、it = 你、回声在不在靶子上；goes = 回声下一拍会去哪；walls = 你旁边有没有墙
const CLAIMS = [
  [/^你到了|^你已经在靶子上了/, q => q.me && !q.it],
  [/^回声到了|^回声刚到/, q => q.it && !q.me],
  [/^两个靶子都在右边/m, q => !q.me && !q.it],
  [/不会走开/, q => q.goes === q.at],
  [/箭头走开|也会往左走/, q => q.goes !== q.at],
  [/下一拍就到|下一拍也到/, q => q.goes === q.C.mark[1] && !q.it],
  [/能和它同时到/, q => q.C.next.some(f => f[q.S.pos[0]] === q.C.mark[0])],
  [/撞一下墙|撞墙也算一拍|往墙上撞/, q => q.C.next.some(f => f[q.S.pos[0]] < 0)],
  [/^桥通了/, q => q.press],
  [/^它上桥了|^它在桥上了/, q => q.C.bridge[q.at]],
  [/^你一走，桥就断了/, q => !q.press && q.C.pedal[q.was[0]]],
  [/^在踏板上往右按|踩着别走，照/m, q => q.C.pedal[q.S.pos[0]]],
  [/踩住踏板|^有人踩着踏板/, q => !q.C.pedal[q.S.pos[0]]],
  [/你没动/, q => q.bump],
  [/方框里的箭头/, q => q.way.length],
  [/你被关在这边了/, q => solve(q.C, q.S).len < 0],
  [/去踩住踏板|回去踩着别走/, q => q.way.every(([, , who]) => who === 0)],
  [/踩着别走，照/, q => q.way.every(([, d]) => q.C.next[d][q.S.pos[0]] < 0)],
  // 按错了一下：它原来要的真是那个键；退回去改按那个键，就近了一步
  [
    /^回声要的是\s(.)，你按了\s(.)，它也会照着走/,
    (q, [, want, did]) => {
      const need = route(q.C, q.before);
      const redo = step(q.C, q.before, KEYS.indexOf(want)).S;
      return (
        KEYS[need[0][1]] === want &&
        KEYS[q.S.hist.at(-1)] === did &&
        q.goes !== q.at &&
        q.way.length > need.length &&
        route(q.C, redo).length === need.length - 1
      );
    },
  ],
  [
    /^你按了\s(.)，回声也会照着走，就离开靶子了/,
    (q, [, did]) => KEYS[q.S.hist.at(-1)] === did && (q.at === q.C.mark[1] || !q.it) && q.goes !== q.C.mark[1],
  ],
  [/先退一步/, q => left(q.C, q.before) > 0 && !(left(q.C, q.S) < left(q.C, q.before))], // 退一步从来不吃亏
  // 叫你自己走的：画的是你的路，头一步真的近了一步，而且走完还剩一步没画
  [
    /你也回靶子|你可以走了/,
    q =>
      q.way.every(([, , who]) => who === 0) &&
      left(q.C, step(q.C, q.S, q.way[0][1]).S) === left(q.C, q.S) - 1 &&
      left(q.C, q.S) === q.way.length + 1,
  ],
  [/还差一格/, q => q.C.cells[q.C.mark[1]].x - q.C.cells[q.at].x === 1],
];
const left = (C, S) => (won(C, S) ? 0 : solve(C, S).len);
const look = (id, C, q) => {
  const [p, at] = q.S.pos;
  const press = pressed(C, q.S.pos);
  const d = heard(C.voices[0], q.S.t, q.S.ear);
  const to = d < 0 ? at : C.next[d][at];
  return {
    ...q,
    C,
    at,
    press,
    was: q.before?.pos ?? C.start,
    me: p === C.mark[0],
    it: at === C.mark[1],
    goes: d >= 0 && open(C, to, q.S) ? to : at,
    way: arrows(id, C, q.S),
  };
};
let read = 0;
const check = (id, C, q, text) => {
  read++;
  for (const [say, so] of CLAIMS) {
    const hit = say.exec(text);
    must(
      !hit || so(look(id, C, q), hit),
      `${id} 走 ${q.by || '开头'}：「${text.replaceAll('\n', ' ')}」说得不对（${say}）`,
    );
  }
};
for (const id of GUIDED) {
  const l = LEVELS.find(q => q.id === id);
  const C = compile(l);
  for (const q of everywhere(C)) {
    const text = guide(id, C, q.S, q.before);
    must(text, `${id} 走 ${q.by || '开头'}：没话说`);
    check(id, C, q, text);
    const { len } = solve(C, q.S);
    must(!(len > 0 && len < 3 && fits(l, C, q.S, len)), `${id} 只差 ${len} 步了，还在念窍门`);
    // 不管走岔到哪儿，只管照着箭头按，没箭头了再自己走最后一步，总能过关，不会叫人来回兜圈子
    let G = q.S;
    let k = 0;
    if (len > 0) for (; !won(C, G) && k < 12; k++) G = step(C, G, arrows(id, C, G)[0]?.[1] ?? solve(C, G).path[0]).S;
    must(len < 0 || won(C, G), `${id} 走 ${q.by || '开头'}：照着箭头走兜圈子了`);
  }
  // 照着画的箭头按完，再走一两步回家，就是最短的走法
  let S = initial(C);
  let n = 0;
  const press = u => {
    S = step(C, S, u).S;
    n++;
  };
  if (id === 'c3') must(!route(C, S).length, 'c3 桥还断着，就画了回声的路');
  for (let way; (way = arrows(id, C, S)).length && n < 20;) press(way[0][1]);
  const { path } = solve(C, S);
  path.forEach(press);
  must(won(C, S) && n === l.par, `${id} 照着箭头走要 ${n} 步，最短是 ${l.par} 步`);
}
for (const L of LESSONS) {
  const C = compile(L);
  for (const q of everywhere(C)) {
    const [text, next] = lesson(L, C, q.S, q.bump);
    if (C.voices.length === 1) check(L.id, C, q, text);
    if (left(C, q.S) < 0) {
      must(text === L.stuck && next === AGAIN, `${L.id} 走 ${q.by}：走不通了，该叫人从头来`);
      continue;
    }
    // 照着它指的键一直按，一步也不绕
    must(left(C, step(C, q.S, next).S) === left(C, q.S) - 1, `${L.id} 走 ${q.by || '开头'}：叫人按的那个键绕远了`);
  }
}
console.log(`念了 ${read} 句`);
console.log(bad ? `练习：${bad} 处不对` : '练习：全部合格');
process.exit(bad ? 1 : 0);
