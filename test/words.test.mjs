// 说的话对不对得上：读屏念的「回声接下来」「棋盘」、按 H 时说的理由、终曲的字条，拿去和规则真走出来的结果比。
// 每一关、每一张练习各乱走几十条路，加上一条最短的。node test/words.test.mjs
import { compile, initial, step, won, open } from '../src/core.js';
import { solve } from '../src/solve.js';
import { sayBoard, sayEcho, WAY } from '../src/say.js';
import { why } from '../src/hint.js';
import { LESSONS } from '../src/lessons.js';

const disk = new Map();
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: { getItem: k => disk.get(k) ?? null, setItem: (k, v) => disk.set(k, String(v)) },
});
const { store } = await import('../src/store.js');
const { LEVELS, deal, levelOf, trim, ruleOf, signOf, lockOf, chapterOf } = await import('../src/course.js');

const wrong = new Map(); // 错法 → [几次, 头一个例子]
const must = (good, kind, more) => {
  if (good) return;
  const w = wrong.get(kind) ?? [0, more];
  wrong.set(kind, [w[0] + 1, w[1]]);
};
let seed = 7;
const dice = n => ((seed = (seed * 48271) % 2147483647) >> 4) % n;
const abc = path => path.map(u => 'URDL'[u]).join('');

let boards = 0;
let echoes = 0;
let reasons = 0;
for (const l of [...LEVELS, ...LESSONS]) {
  const { C } = deal(l);
  const best = solve(C, initial(C)).path;
  for (let n = 0; n < 40; n++) {
    // 走到一半，后面几步也先定好：念的时候不知道，走完了回头对
    const path = n ? Array.from({ length: 4 + dice(10) }, () => dice(4)) : best;
    const S = [initial(C)];
    const act = [];
    for (const u of path) {
      const r = step(C, S.at(-1), u);
      S.push(r.S);
      act.push(r.act);
    }
    path.forEach((_, t) => {
      const at = `${l.id} 走了「${abc(path.slice(0, t))}」`;
      // 回声接下来：念「停」的那一拍真没动，念方向的真往那边走，念「照你第 N 步」的真照了
      sayEcho(C, S[t])
        .replace(/。$/, '')
        .split('；')
        .forEach((part, k) => {
          const list = part.split('接下来：')[1];
          if (list === '不动') return;
          list.split('、').forEach((word, i) => {
            const a = act[t + i]?.[k + 1];
            if (!a) return;
            echoes++;
            if (word === '停') must(a.d < 0, '念「停」却走了', at);
            else if (word.startsWith('照你第')) must(a.src + 1 === +word.match(/\d+/)[0] && a.d >= 0, '念「照你第几步」却没照', at);
            else must(WAY[a.d] === word[0], '念的方向不对', at);
          });
        });
      // 棋盘：每座桥通还是断，念的和走得上去走不上去是一回事
      const said = sayBoard(C, S[t]);
      C.cells.forEach((c, i) => {
        if (!C.gate[i] && !C.bridge[i]) return;
        boards++;
        const row = said.split(`第 ${c.y + 1} 行：`)[1].split('。')[0];
        const cell = row.split('，').join('、').split(/、(?=\d+ 列)/).find(q => q.startsWith(`${c.x + 1} 列`)) ?? '';
        must(/通着/.test(cell) === open(C, i, S[t]), '桥通没通念错了', `${at}：${cell}`);
      });
      // 理由：只问还走得通的局面
      if (n > 6 && l.tape) return;
      const r = solve(C, S[t], { maxDepth: 40, maxStates: 4e4 });
      if (r.len < 1) return;
      reasons++;
      const text = why(C, S[t], r.path[0], r.path);
      const me = step(C, S[t], r.path[0]).act[0];
      must(!/另一头/.test(text) || (me.to !== me.from && me.to !== me.way.at(-1)), '说到了另一头，人却没动', `${at}：${text}`);
      must(!/人没动/.test(text) || (me.to === me.from && !me.bump), '说人没动，却动了', `${at}：${text}`);
      must(!/走不动|撞一下/.test(text) || me.bump, '说撞墙，却走通了', `${at}：${text}`);
      must(!/听不见/.test(text) || C.hush[S[t].pos[0]] === 1 || C.hush[S[t].pos[0]] === true, '说它听不见，却听得见', `${at}：${text}`);
    });
  }
}

// 不经过 hand() 的几处不能写「按」：手机上是滑的
for (const l of LEVELS)
  for (const [where, text] of Object.entries({ 关名: l.name, 规则: ruleOf(l), 格子: signOf(l), 怎么开: lockOf(l), 章名卡: chapterOf(l).line }))
    must(!/按/.test(text ?? ''), `${where}里写着「按」`, `${l.id}：${text}`);

// 终曲的字条：放的是玩家自己那次才说「你那次」，放的是备好的一卷就照实说
const clean = () => {
  disk.clear();
  store.load();
  store.reset();
};
for (const l of LEVELS.filter(l => l.tape)) {
  const own = () => deal(l).L.note === l.note;
  const spare = () => deal(l).L.note === l.spare;
  must(l.note && l.spare && l.note !== l.spare, '终曲少一句字条', l.id);
  clean();
  must(spare(), '没解过原来那关，字条却说是你那次', l.id);
  const take = [...l.take].map(c => 'URDL'.indexOf(c));
  store.solve(l.tape, take);
  must(own(), '你那次刚好和备好的一样，也算你的', l.id);
  // 原来那关乱走几百遍，过得了的都当成玩家的解法放进来
  const C = compile(levelOf(l.tape));
  for (let n = 0, hits = 0; n < 4000 && hits < 60; n++) {
    const path = [];
    let S = initial(C);
    while (path.length < 14 && !won(C, S)) {
      path.push(dice(4));
      S = step(C, S, path.at(-1)).S;
    }
    if (!won(C, S)) continue;
    hits++;
    clean();
    store.solve(l.tape, path);
    const keys = deal(l).L.echo.at(-1).keys;
    const mine = abc(trim(C, path)) === abc(keys); // 录音里会剪掉谁都没动的几拍
    must(mine ? own() : spare(), '字条和放的录音对不上', `${l.id}：你走的 ${abc(path)}，放的 ${abc(keys)}`);
  }
}
console.log(`对了 ${echoes} 句「接下来」、${boards} 座桥、${reasons} 条理由`);
for (const [kind, [n, more]] of wrong) console.log(`✗ ${kind}：${n} 次，比如 ${more}`);
console.log(wrong.size ? `有 ${wrong.size} 种说错了` : '说的话：全部对得上');
process.exit(wrong.size ? 1 : 0);
