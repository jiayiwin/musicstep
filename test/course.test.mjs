// 课程表：解锁顺序、下一关是谁、终曲放哪卷录音、旧存档核对、规则文案。node test/course.test.mjs
import { compile, initial, step, won, key, pressed, open, readIndex, heard } from '../src/core.js';
import { sayStep, sayEcho } from '../src/say.js';
import { why, keyBeat } from '../src/hint.js';
import { compose } from '../src/music.js';
import { solve } from '../src/solve.js';

const disk = new Map();
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: { getItem: k => disk.get(k) ?? null, setItem: (k, v) => disk.set(k, String(v)) },
});
const { store } = await import('../src/store.js');
const { LEVELS, levelOf, inChapter, unlocked, chapterOpen, nextAfter, isExtra, trim, deal, parOf, checkSave, ruleOf } =
  await import('../src/course.js');

let pass = 0;
let fail = 0;
const ok = (what, good, more = '') => {
  if (good) pass++;
  else {
    fail++;
    console.log(`✗ ${what}${more && `：${more}`}`);
  }
};
const same = (what, a, b) => ok(what, String(a) === String(b), `${a}，应为 ${b}`);
const best = l => solve(compile(l), initial(compile(l))).path;
const run = (C, path) => path.reduce((S, u) => step(C, S, u).S, initial(C));
const ids = list => list.map(l => l?.id ?? '无').join(' ');
const clean = () => {
  disk.clear();
  store.load();
  store.reset();
  store.data.opts.all = false;
};
const SHORT = Object.fromEntries(LEVELS.filter(l => !l.tape).map(l => [l.id, best(l)]));
const pass1 = (...list) => list.forEach(id => store.solve(id, SHORT[id] ?? best(deal(levelOf(id)).L)));

// ---------- 解锁 ----------
clean();
same('新存档只开第一章', ids(LEVELS.filter(unlocked)), ids(inChapter('canon')));
pass1('c1', 'c2', 'c3');
ok('解三关还不开第二章', !chapterOpen('inv'));
pass1('c5');
ok('解四关开第二章', chapterOpen('inv') && !chapterOpen('crab'));

// 一直按「下一关」的人：主线走完进终曲，然后才轮到加演
clean();
const walk = [];
for (let l = LEVELS[0]; l; l = nextAfter(l)) {
  walk.push(l);
  pass1(l.id);
}
const main = LEVELS.filter(l => !l.tape && !isExtra(l));
same('一路「下一关」的顺序', ids(walk), ids([...main, levelOf('end'), ...LEVELS.filter(isExtra)]));
same('加演是每章最后一关', ids(LEVELS.filter(isExtra)), 'c7 i7 r7 f7');
same('四把音叉用同一张键盘', new Set(LEVELS.filter(l => l.name === '音叉').map(l => String(l.keys))).size, 1);

// 跳着玩的人：走到头会回来找漏掉的主线
clean();
pass1('c1', 'c2', 'c3', 'c4', 'i1', 'i2', 'i3', 'i4', 'r1', 'r2', 'r3', 'r4', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6');
same('漏了的关会补上', nextAfter(levelOf('f6'))?.id, 'c5');
pass1('c5', 'c6', 'i5', 'i6', 'r5', 'r6');
same('主线齐了进终曲', nextAfter(levelOf('r6'))?.id, 'end');
delete store.data.solved.c4;
ok('没解过「送行」，终曲不开', !chapterOpen('coda'));
same('先回去解「送行」', nextAfter(levelOf('r6'))?.id, 'c4');

// ---------- 录音 ----------
const coda = levelOf('end');
const from = levelOf(coda.tape);
const C = compile(from);
let seed = 7;
const rnd = n => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n;
const tapeOf = () => deal(coda).L.echo[0].keys;
const DIST = new Map(); // 离过关还有几步，瞎走的时候用来避开死路
const left = S => {
  const k = key(C, S);
  if (!DIST.has(k)) DIST.set(k, solve(C, S).len);
  return DIST.get(k);
};
// 一个会乱走、但最后总能解开的人
function wander(mess) {
  const path = [];
  let S = initial(C);
  while (!won(C, S)) {
    const all = [0, 1, 2, 3].map(u => [u, step(C, S, u).S]).filter(([, q]) => left(q) >= 0);
    const good = all.filter(([, q]) => left(q) < left(S));
    const pool = mess-- > 0 ? all : good;
    const [u, q] = pool[rnd(pool.length)];
    path.push(u);
    S = q;
  }
  return path;
}
let cut = 0;
let longest = 0;
let badTrim = 0;
let badTape = 0;
for (let i = 0; i < 300; i++) {
  const path = wander(rnd(40));
  const short = trim(C, path);
  const seen = new Set([key(C, initial(C))]);
  let S = initial(C);
  let loops = false;
  for (const u of short) {
    S = step(C, S, u).S;
    if (seen.has(key(C, S))) loops = true;
    seen.add(key(C, S));
  }
  if (!won(C, S) || loops || short.length > path.length) badTrim++;
  cut += short.length < path.length;
  clean();
  store.solve(from.id, path);
  store.solve(from.id, SHORT[from.id]);
  const tape = tapeOf();
  longest = Math.max(longest, tape.length);
  const want = short.length <= 16 ? short : SHORT[from.id];
  if (String(tape) !== String(want) || !won(C, run(C, tape)) || !(parOf(coda) > 0)) badTape++;
}
ok('剪掉绕圈：还过得了关，而且不再绕圈', !badTrim, `${badTrim} 条不对`);
ok('剪的时候真的剪到过', cut > 100, `300 条里只剪了 ${cut} 条`);
ok('录音是自己的第一次，太长才换成最短的，终曲都解得开', !badTape, `${badTape} 条不对`);
ok('录音不超过 16 步', longest <= 16, `最长 ${longest}`);
clean();
same(
  '没有录音就用准备好的',
  tapeOf()
    .map(u => 'URDL'[u])
    .join(''),
  coda.take,
);
store.solve(from.id, SHORT[from.id]);
const kept = [...tapeOf()];
store.solve('end', best(deal(coda).L), { tried: [], pause: null, tape: kept });
delete store.data.solved[from.id];
store.solve(from.id, wander(9));
same('终曲解开以后录音定住', tapeOf(), kept);

// ---------- 旧存档 ----------
clean();
pass1('c1', 'c2', 'c3', 'c4');
store.data.solved.c2.p = 'UU'; // 关卡改过，旧解过不了
store.data.solved.c2.a = 'UU';
store.data.solved.c3.a = 'UUU'; // 只有第一次那条过不了
const before = JSON.stringify(store.data.solved.c4);
checkSave();
ok('过不了关的旧解丢掉', !store.data.solved.c2);
same('第一次那条坏了，用最短的顶上', store.data.solved.c3?.a, store.data.solved.c3?.p);
same('好的不动', JSON.stringify(store.data.solved.c4), before);
const JUNK = [
  '{',
  'null',
  '{"v":1,"solved":null}',
  '{"v":1,"solved":{"c1":{"n":3}},"opts":null}',
  '{"v":1,"solved":{"zz":{"n":3,"p":"U"},"c1":{"n":3,"p":"横竖"},"c2":7},"now":7,"seen":[],"opts":{"music":"大"}}',
  '{"v":1,"solved":{"end":{"n":2,"p":"UU","l":{"tried":[],"tape":5}}},"now":{"id":"c1"}}',
];
for (const junk of JUNK) {
  disk.set('duiwei.v1', junk);
  try {
    store.load();
    checkSave();
    LEVELS.forEach(l => [unlocked(l), store.half(l.id), store.path(l.id)]);
    nextAfter(LEVELS[0]);
    parOf(coda);
    ok('坏存档', store.data.opts.music === 0.8);
  } catch (e) {
    ok('坏存档也得能开', false, `${junk} → ${e.message}`);
  }
}

// ---------- 文案 ----------
const RULE = {
  c1: '回声慢你 1 拍',
  i1: '回声慢你 1 拍，上下反着走',
  r1: '2 拍一节，回声把上一节倒着走回去',
  f1: '蓝环慢 1 拍，黄环慢 2 拍',
  f6: '蓝环慢 1 拍，上下反着走；黄环 2 拍一节，倒着走回去',
  f7: '蓝环慢 1 拍；黄环慢 2 拍，上下反着走',
};
for (const id in RULE) same(`${id} 的规则`, ruleOf(levelOf(id)), RULE[id]);
ok(
  '每关都有规则',
  LEVELS.every(l => ruleOf(l) && !/undefined|NaN/.test(ruleOf(l))),
);

// ---------- 终曲不能白送 ----------
// 有人解「送行」时从没回头敲过门。照那卷录音，站在原地它也会自己走到；这种录音不收
const lazy = keys => {
  const C = compile(deal(levelOf('end')).L);
  let S = initial(C);
  for (let t = 0; t < keys; t++) {
    S = step(C, S, 0).S;
    if (won(C, S)) return true;
  }
  return false;
};
for (const text of ['RRRRDLLL', 'RRRRLDLL', 'RRRLRD']) {
  clean();
  const C = compile(levelOf('c4'));
  const path = [...text].map(c => 'URDL'.indexOf(c));
  if (!won(C, run(C, path))) continue;
  store.solve('c4', path);
  ok(`用 ${text} 当录音，站着不动过不了终曲`, !lazy(20));
}
// 坏掉的解法启动时丢掉，之后再存也不会从旧存档里并回来
clean();
pass1('c1', 'c2');
const broken = JSON.parse(disk.get('duiwei.v1'));
broken.solved.c2.p = broken.solved.c2.a = 'UU';
disk.set('duiwei.v1', JSON.stringify(broken));
store.load();
checkSave();
store.keep('c3', [0]);
same('坏的解法不会再并回来', Object.keys(JSON.parse(disk.get('duiwei.v1')).solved), 'c1');

// ---------- 读屏、提示与逆行配乐 ----------
let rseed = 1337;
const rand = n => (rseed = (rseed * 1103515245 + 12345) & 0x7fffffff) % n;
const WAY = ['上', '右', '下', '左'];

let badBridge = 0;
let badEcho = 0;
for (const l of LEVELS) {
  const cl = l.tape ? deal(l).L : l;
  const cc = compile(cl);
  const bridges = [];
  for (let i = 0; i < cc.cells.length; i++) if (cc.bridge[i]) bridges.push(i);
  for (let rep = 0; rep < 6; rep++) {
    let S = initial(cc);
    for (let st = 0; st < 60; st++) {
      const u = rand(4);
      const before = S;
      const { S: after, act } = step(cc, before, u);
      S = after;
      // 1. 读屏说的桥和实际一致
      const p0 = pressed(cc, before.pos);
      const p1 = pressed(cc, S.pos);
      let opened = false;
      let closed = false;
      for (const bi of bridges) {
        const o0 = open(cc, bi, p0, before.pos);
        const o1 = open(cc, bi, p1, S.pos);
        if (!o0 && o1) opened = true;
        if (o0 && !o1) closed = true;
      }
      const line = sayStep(cc, before, S, act);
      if (opened && !line.includes('桥通了')) badBridge++;
      if (closed && !line.includes('桥断了')) badBridge++;
      if (!opened && !closed && (line.includes('通了') || line.includes('断了'))) badBridge++;

      // 2. sayEcho 逐拍核对
      const parts = sayEcho(cc, S).replace(/。$/, '').split('；');
      const { voices } = cc;
      if (parts.length !== voices.length) {
        badEcho++;
      } else {
        for (let vi = 0; vi < voices.length; vi++) {
          const f = voices[vi];
          const seg = parts[vi].split('接下来：')[1];
          if (!seg) {
            badEcho++;
            continue;
          }
          const items = seg.split('、');
          for (let j = 0; j < items.length; j++) {
            const item = items[j];
            const t = S.t + j;
            if (f.keys) {
              const h = heard(f, t, S.hist);
              if (h < 0 ? item !== '停' && item !== '不动' : item !== WAY[h]) badEcho++; // 录音放完了就是「不动」
              continue;
            }
            const ri = readIndex(f, t);
            if (ri < 0) {
              if (item !== '停') badEcho++;
            } else if (ri < S.hist.length) {
              const h = heard(f, t, S.hist);
              if (item !== WAY[h]) badEcho++;
            } else {
              const m = item.match(/^照你第 (\d+) 步$/);
              if (!m || Number(m[1]) - 1 !== ri) badEcho++;
            }
          }
        }
      }
    }
  }
}
ok('读屏说的桥开关和实际一致', !badBridge, `${badBridge} 处不一致`);
ok('回声预报逐拍准确', !badEcho, `${badEcho} 处不符`);

// 3 & 4. 沿最短解检查 why 的「踩够了」与 keyBeat 的落点
let badWhy = 0;
let badBeat = 0;
for (const l of LEVELS) {
  const cl = l.tape ? deal(l).L : l;
  const cc = compile(cl);
  const full = solve(cc, initial(cc)).path;
  let S = initial(cc);
  for (let i = 0; i < full.length; i++) {
    const rest = full.slice(i);
    const w = why(cc, S, rest[0], rest);
    if (w && w.includes('踩够了') && !cc.pedal[S.pos[0]]) badWhy++;
    const kb = keyBeat(cc, S, rest);
    if (kb && kb.t !== 0 && kb.pos.every((p, idx) => p === S.pos[idx])) badBeat++;
    S = step(cc, S, rest[0]).S;
  }
}
ok('提示说「踩够了」时脚下确实有踏板', !badWhy, `${badWhy} 处不对`);
ok('keyBeat 不会画在原地（除非 t===0）', !badBeat, `${badBeat} 处画在原地`);

// 5. 逆行章走 200 步配乐耗时与和弦回文对称
for (const id of ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'f6']) {
  const l = levelOf(id);
  const cc = compile(l);
  const path = Array.from({ length: 200 }, () => rand(4));
  const t0 = performance.now();
  const score = compose(cc, path, l.ch);
  const dt = performance.now() - t0;
  ok(`${id} 200 步配乐在 100 毫秒内完成`, dt < 100, `花了 ${dt.toFixed(1)}ms`);
  const home = l.ch === 'crab' ? 'Am' : 'G';
  const names = [...score.chords.map(c => c.name), home];
  const sym = names.every((n, i) => n === names[names.length - 1 - i]);
  ok(`${id} 和弦序列首尾对称`, sym, names.slice(0, 8).join(','));
}

console.log(`课程表：通过 ${pass} 项，失败 ${fail} 项`);
process.exit(fail ? 1 : 0);
