// 课程表：解锁顺序、下一关是谁、终曲放哪卷录音、旧存档核对、规则文案。node test/course.test.mjs
import { compile, initial, step, won, key, pressed, open, readIndex, heard } from '../src/core.js';
import { sayStep, sayEcho, names } from '../src/say.js';
import { why, keyBeat } from '../src/hint.js';
import { compose } from '../src/music.js';
import { solve } from '../src/solve.js';

const disk = new Map();
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: { getItem: k => disk.get(k) ?? null, setItem: (k, v) => disk.set(k, String(v)) },
});
const { store } = await import('../src/store.js');
const course = await import('../src/course.js');
const { LEVELS, VOLUMES, levelOf, inChapter, inVolume, codaOf, unlocked, chapterOpen, nextAfter, isExtra } = course;
const { trim, deal, parOf, checkSave, ruleOf, signOf, lockOf, isCoda } = course;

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
const main = v => inVolume(v).filter(l => !isExtra(l)); // 终曲排在每一卷末尾
same('一路「下一关」的顺序', ids(walk), ids([...VOLUMES.flatMap((_, v) => main(v)), ...LEVELS.filter(isExtra)]));
same('加演是每章最后一关', ids(LEVELS.filter(isExtra)), 'c7 i7 r7 f7 n7 m7 s7 q7 g7 p7 b7 l7 w7 d7 z7');
same('一共多少关', LEVELS.length, 108);
same('三首终曲各在卷末', ids(VOLUMES.map((_, v) => inVolume(v).at(-1))), 'end coda2 coda3');
ok('没有重名', new Set(LEVELS.map(l => l.name)).size === LEVELS.length, `${LEVELS.length - new Set(LEVELS.map(l => l.name)).size} 个重复`);
ok('没有两张一样的棋盘', new Set(LEVELS.filter(l => !l.tape).map(l => JSON.stringify([l.grid, l.start, l.mark, l.echo]))).size === LEVELS.length - 3);
same('音叉都用同一张键盘', new Set(LEVELS.filter(l => l.name.startsWith('音叉')).map(l => String(l.keys))).size, 1);

// 跳着玩的人：走到头会回来找漏掉的主线
clean();
pass1('c1', 'c2', 'c3', 'c4', 'i1', 'i2', 'i3', 'i4', 'r1', 'r2', 'r3', 'r4', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6');
ok('第四章过半，第二卷也开了', chapterOpen('contra'));
same('漏了的关会补上，先不去下一卷', nextAfter(levelOf('f6'))?.id, 'c5');
pass1('c5', 'c6', 'i5', 'i6', 'r5', 'r6');
same('主线齐了进终曲', nextAfter(levelOf('r6'))?.id, 'end');
delete store.data.solved.c4;
ok('没解过「送行」，终曲不开', !chapterOpen('coda'));
same('先回去解「送行」', nextAfter(levelOf('r6'))?.id, 'c4');
pass1('c4', 'end');
same('听完终曲去第二卷', nextAfter(levelOf('end'))?.id, 'n1');
same('重玩解过的关，下一关就是挨着的那一关', nextAfter(levelOf('c2'), true)?.id, 'c3');
same('头一回解开，下一关跳过解过的', nextAfter(levelOf('c2'))?.id, 'n1');
same('锁着的终曲怎么说', lockOf(levelOf('coda2')), '这一卷各章的「音叉」和「桥上歇脚」都解开才开');
same('录音就是音叉的那首', lockOf(levelOf('coda3')), '这一卷各章的「音叉」都解开才开');

// ---------- 录音 ----------
let seed = 7;
const rnd = n => ((seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff) >>> 16) % n; // 低位走几下就循环，要取高位
for (const coda of LEVELS.filter(l => l.tape)) {
  const from = levelOf(coda.tape);
  const C = compile(from);
  const tapeOf = () => deal(coda).L.echo.at(-1).keys;
  const DIST = new Map(); // 离过关还有几步，瞎走的时候用来避开死路
  const left = S => {
    const k = key(C, S);
    if (!DIST.has(k)) DIST.set(k, solve(C, S).len);
    return DIST.get(k);
  };
  // 一个会乱走、但最后总能解开的人
  const wander = mess => {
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
  };
  let cut = 0;
  let longest = 0;
  let badTrim = 0;
  let badTape = 0;
  let spare = 0;
  for (let i = 0; i < 150; i++) {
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
    if (String(tape) !== String(want)) spare++;
    if (!won(C, run(C, tape)) || !(parOf(coda) > 0)) badTape++;
  }
  const who = `「${coda.name}」`;
  ok(`${who}剪掉绕圈：还过得了关，而且不再绕圈`, !badTrim, `${badTrim} 条不对`);
  ok(`${who}剪的时候真的剪到过`, cut > 50, `150 条里只剪了 ${cut} 条`);
  ok(`${who}放的录音走得通，终曲也解得开`, !badTape, `${badTape} 条不对`);
  // 换了站法，乱走出来的录音有一成上下配不上（站着不动就过，或者走不通），那时换备用的，字条也照实说
  ok(`${who}放的多半是自己的第一次，太长才换成最短的`, spare <= 20, `150 卷里有 ${spare} 卷用不上`);
  ok(`${who}录音不超过 16 步`, longest <= 16, `最长 ${longest}`);
  clean();
  const text = keys => keys.map(u => 'URDL'[u]).join('');
  same(`${who}没有录音就用准备好的`, text(tapeOf()), coda.take);
  const says = () => {
    const { L, C: K } = deal(coda);
    return [L.note, ruleOf(L), names(K).join('、')].join('｜');
  };
  ok(`${who}放备用的，字条、规则、念的都不说是从前的你`, !says().includes('从前') && says().split('备好').length === 3, says());
  ok(`${who}准备好的录音过得了原来那关`, won(C, run(C, tapeOf())));
  store.solve(from.id, SHORT[from.id]);
  ok(`${who}放自己那次，字条、规则、念的都说是从前的你`, says().split('从前的你').length === 4 && !says().includes('备好'), says());
  const kept = [...tapeOf()];
  store.solve(coda.id, best(deal(coda).L), { tried: [], pause: null, tape: kept });
  delete store.data.solved[from.id];
  store.solve(from.id, wander(9));
  same(`${who}解开以后录音定住`, tapeOf(), kept);
  checkSave();
  ok(`${who}核对存档时留得住`, !!store.data.solved[coda.id]);
}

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
    LEVELS.filter(l => l.tape).forEach(parOf);
    ok('坏存档', store.data.opts.music === 0.8);
  } catch (e) {
    ok('坏存档也得能开', false, `${junk} → ${e.message}`);
  }
}

// ---------- 另一页改了设置、存满了 ----------
clean();
let heeds = 0;
store.heed = () => heeds++;
store.set('music', 0.3);
store.keep('c1', [1]);
same('自己改的设置，不用再提醒自己', heeds, 0);
const other = JSON.parse(disk.get('duiwei.v1'));
other.opts.music = 0;
disk.set('duiwei.v1', JSON.stringify(other));
store.keep('c1', [1, 1]);
same('另一页把音量拉到 0，走一步就跟上', `${store.data.opts.music} ${heeds}`, '0 1');
const put = localStorage.setItem;
localStorage.setItem = () => {
  throw Error('满了');
};
store.set('music', 0.5);
store.set('arrows', false);
store.keep('c1', [1]);
store.keep('c1', [1, 1]);
ok('存满了，改过的设置也留得住', store.data.opts.music === 0.5 && store.data.opts.arrows === false && !store.persistent);
localStorage.setItem = put;
store.keep('c1', [1]);
same('腾出地方以后，存进去的是新的', JSON.parse(disk.get('duiwei.v1')).opts.music, 0.5);

// ---------- 文案 ----------
const RULE = {
  c1: '回声慢你 1 拍',
  i1: '回声慢你 1 拍，上下反着走',
  r1: '2 拍一节，回声把上一节倒着走回去',
  f1: '蓝环慢 1 拍，黄环慢 2 拍',
  f6: '蓝环慢 1 拍，上下反着走；黄环 2 拍一节，倒着走回去',
  f7: '蓝环慢 1 拍；黄环慢 2 拍，上下反着走',
  n1: '回声慢你 1 拍，方向全反',
  m1: '回声慢你 1 拍，方向右转；你往上，它往右',
  s1: '回声慢你 1 拍，两拍走一步；只学你的单数步',
  q1: '回声慢你 1 拍，一步走两格',
  g1: '回声学完你前 2 步，就一直反复',
  coda2: '它照从前的你走，你一步走两格',
  coda3: '蓝环慢你 1 拍；黄环照从前的你走',
};
for (const id in RULE) same(`${id} 的规则`, ruleOf(levelOf(id)), RULE[id]);
ok(
  '每关都有规则',
  LEVELS.every(l => ruleOf(l) && !/undefined|NaN/.test(ruleOf(l))),
);
ok(
  '第三卷每关都写着记号管什么用，前两卷不写',
  LEVELS.every(l => !!signOf(l) === (inVolume(2).includes(l) && !isCoda(l.ch))),
);

// ---------- 终曲不能白送 ----------
// 有人解「送行」时从没回头敲过门。照那卷录音，站在原地它也会自己走到；这种录音不收
const lazy = (keys, id = 'end') => {
  const C = compile(deal(levelOf(id)).L);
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
clean();
for (const { id } of LEVELS.filter(l => l.tape)) ok(`${id} 站着不动过不了`, !lazy(40, id));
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
const WAY = ['上', '右', '下', '左'];

let badBridge = 0;
let badEcho = 0;
for (const l of LEVELS) {
  const cl = l.tape ? deal(l).L : l;
  const cc = compile(cl);
  const bridges = [];
  for (let i = 0; i < cc.cells.length; i++) if (cc.bridge[i] || cc.gate[i]) bridges.push(i);
  for (let rep = 0; rep < 6; rep++) {
    let S = initial(cc);
    for (let st = 0; st < 60; st++) {
      const u = rnd(4);
      const before = S;
      const { S: after, act } = step(cc, before, u);
      S = after;
      // 1. 读屏说的桥和实际一致
      const p0 = pressed(cc, before.pos);
      const p1 = pressed(cc, S.pos);
      let opened = false;
      let closed = false;
      for (const bi of bridges) {
        const o0 = open(cc, bi, before);
        const o1 = open(cc, bi, S);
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
              const h = heard(f, t, S.ear);
              if (h < 0 ? item !== '停' && item !== '不动' : item !== WAY[h]) badEcho++; // 录音放完了就是「不动」
              continue;
            }
            const ri = readIndex(f, t);
            const h = heard(f, t, S.ear);
            const go = h < 0 ? '停' : WAY[h] + (f.stride > 1 ? '两格' : '');
            const mute = ri === S.t && cc.hush[S.pos[0]]; // 站在休止格上，下一步按什么它都听不见
            if (item !== (ri >= S.hist.length && !mute ? `照你第 ${ri + 1} 步` : go)) badEcho++;
          }
          const last = items.at(-1); // 一直报到还没定的那一拍
          if (!f.keys && f.kind !== 'loop' && !last.startsWith('照你第') && !(last === '停' && cc.hush[S.pos[0]])) badEcho++;
        }
      }
    }
  }
}
ok('读屏说的桥开关和实际一致', !badBridge, `${badBridge} 处不一致`);
ok('回声预报逐拍准确', !badEcho, `${badEcho} 处不符`);

// 从 S 出发，用最少的步数站到 pos 上，有几种走法就返回几个局面
function direct(C, S, pos) {
  const seen = new Set([key(C, S)]);
  for (let now = [S]; now.length; ) {
    const there = now.filter(q => String(q.pos) === String(pos));
    if (there.length) return there;
    const more = [];
    for (const q of now)
      for (let u = 0; u < 4; u++) {
        const t = step(C, q, u).S;
        if (seen.has(key(C, t))) continue;
        seen.add(key(C, t));
        more.push(t);
      }
    now = more;
  }
  return [];
}
// 3 & 4. 沿最短解检查 why 的「踩够了」与 keyBeat 的落点
let badWhy = 0;
let badBeat = 0;
const trap = new Set();
const near = new Set();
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
    if (kb.t) {
      const there = direct(cc, S, kb.pos);
      if (!there.length || there.some(q => solve(cc, q).len < 0)) trap.add(l.id);
      if (rest.length > 3 && kb.t < 2) near.add(l.id);
    }
    S = step(cc, S, rest[0]).S;
  }
}
ok('提示说「踩够了」时脚下确实有踏板', !badWhy, `${badWhy} 处不对`);
ok('keyBeat 不会画在原地（除非 t===0）', !badBeat, `${badBeat} 处画在原地`);
same('照着虚线圈直接走过去，不会走进死路', [...trap], '');
same('还差好几步的时候，虚线圈不画在一步之外', [...near], '');

// 5. 逆行章走 200 步配乐耗时与和弦回文对称
for (const id of ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'f6']) {
  const l = levelOf(id);
  const cc = compile(l);
  const path = Array.from({ length: 200 }, () => rnd(4));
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
