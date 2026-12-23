// 课程表：章节、解锁、下一关是谁、说明文字，以及终曲放哪一卷录音。关卡数据在 levels.js。
import { LEVELS } from './levels.js';
import { compile, initial, step, won, key } from './core.js';
import { solve } from './solve.js';
import { store } from './store.js';
import { GUIDED } from './guide.js';

export const CHAPTERS = {
  canon: { no: '第一章', name: '卡农', line: '一个先走，一个慢几拍，照着再走一遍。\n音乐里，这叫卡农。' },
  inv: { no: '第二章', name: '倒影', line: '你往上，它往下。' },
  crab: { no: '第三章', name: '逆行', line: '你走几步，它再把这几步倒着走回去。' },
  fugue: { no: '第四章', name: '赋格', line: '又来了一个回声。' },
  coda: { no: '终曲', name: '二重奏', line: '这一次，你是回声。' },
};
const NEED = 4; // 一章解开几关，下一章就开

export const levelOf = id => LEVELS.find(l => l.id === id);
export const chapterOf = l => CHAPTERS[l.ch];
export const numberOf = l => LEVELS.indexOf(l) + 1;
export const two = l => String(numberOf(l)).padStart(2, '0'); // 印出来的号码都是两位
export const inChapter = ch => LEVELS.filter(l => l.ch === ch);
export const solved = l => !!store.data.solved[l.id];
export const led = l => GUIDED.includes(l.id) && !solved(l); // 头三关第一次玩，多画一点、多说一点

// ---------- 先后 ----------
// 每章都有一关「音叉」：同一张棋盘，换一种回声。排在它后面的是加演，难，不挡路
const fork = ch => inChapter(ch).find(l => l.name === '音叉');
export function isExtra(l) {
  const all = inChapter(l.ch);
  const at = all.indexOf(fork(l.ch));
  return at >= 0 && all.indexOf(l) > at;
}
// 刚解开音叉，这一章还剩一关加演没解：海报页上多给一条路
export const encoreOf = l => (l === fork(l.ch) && inChapter(l.ch).find(q => isExtra(q) && !solved(q))) || null;
export function chapterOpen(ch) {
  const all = Object.keys(CHAPTERS);
  const i = all.indexOf(ch);
  // 终曲放的是你当年解「送行」时按下的键，所以除了四章的音叉，还得先解过那一关
  if (ch === 'coda') return all.slice(0, i).every(c => solved(fork(c))) && solved(levelOf(inChapter(ch)[0].tape));
  return i === 0 || (chapterOpen(all[i - 1]) && inChapter(all[i - 1]).filter(solved).length >= NEED);
}
export const unlocked = l => store.data.opts.all || solved(l) || chapterOpen(l.ch);
// 还没开的，说清楚先去做什么
export function lockOf(l) {
  if (l.ch === 'coda') return '四章的「音叉」和「送行」都解开才开';
  const c = Object.keys(CHAPTERS).find(c => inChapter(c).filter(solved).length < NEED); // 一章一章来，从最前面那章说起
  return `先在「${CHAPTERS[c].name}」里再解开 ${NEED - inChapter(c).filter(solved).length} 关`;
}
// 接着玩哪一关：先往后找没解的，再回头找漏掉的；主线都解开了才轮到加演
export function nextAfter(l) {
  const free = LEVELS.filter(q => q !== l && !solved(q) && unlocked(q));
  const main = free.filter(q => !isExtra(q));
  const pool = main.length ? main : free;
  return pool.find(q => numberOf(q) > numberOf(l)) ?? pool[0] ?? null;
}

// ---------- 终曲 ----------
// 回声是一卷旧录音：玩家第一次解开那一关时按下的键。你站在环里，从前的你是圆顶。
const LONGEST = 16; // 录音再长，终曲就成了照着谱子罚站

// 剪掉「绕一圈又回到同一局面」的段落。局面相同，以后的发展也相同，所以剪完照样过得了关
export function trim(C, path) {
  const states = [initial(C)];
  const out = [];
  for (const u of path) {
    const { S } = step(C, states.at(-1), u);
    const back = states.findIndex(q => key(C, q) === key(C, S));
    if (back >= 0) {
      states.length = back + 1;
      out.length = back;
    } else {
      states.push(S);
      out.push(u);
    }
  }
  return out;
}
// 把原来那关摆成终曲：两边对调，回声放录音
const swap = ([a, b]) => [b, a];
function stage(l, keys) {
  const from = levelOf(l.tape);
  return { ...l, grid: from.grid, start: swap(from.start), mark: swap(from.mark), echo: [{ kind: 'tape', keys }] };
}
// 有的录音太省事：你站着一动不动，它自己就走到了。这种不能用，不然终曲等于白送
function idle(l, keys) {
  const C = compile(stage(l, keys));
  let S = initial(C);
  while (S.t < keys.length && !won(C, S)) S = step(C, S, 0).S;
  return won(C, S);
}
// 先用第一次的解，不合适就用最短的那条，再不行才放备用的一卷。
// 终曲一旦解开，录音就定下来，免得以后重玩原来那关，把存好的解法弄错位
function recording(l) {
  const kept = store.log(l.id)?.tape;
  if (kept) return kept;
  const C = compile(levelOf(l.tape));
  const mine = [store.firstPath(l.tape), store.path(l.tape)].filter(Boolean).map(path => trim(C, path));
  return mine.find(path => path.length <= LONGEST && !idle(l, path)) ?? [...l.take].map(c => 'URDL'.indexOf(c));
}
let dealt = null; // 同一卷录音只算一次
export function deal(l) {
  if (!l.tape) return { L: l, C: compile(l), skin: [0, 1, 2], rows: [0, 1, 2] };
  const from = levelOf(l.tape);
  const keys = recording(l);
  const id = keys.join('');
  if (dealt?.id === id) return dealt;
  const L = stage(l, keys);
  const C = compile(L);
  L.par = solve(C, initial(C)).len; // 录音各人不同，最短要几步也得现算
  dealt = { id, L, C, skin: [1, 0], rows: [1, 0], origin: compile(from), late: from.echo[0].delay };
  return dealt;
}
export const parOf = l => deal(l).L.par;

// ---------- 存档核对 ----------
// 存的是按键。关卡数据改过以后，旧解可能过不了关：启动时重走一遍，过不了的就丢掉
export function checkSave() {
  let fixed = false;
  for (const l of LEVELS) {
    if (!solved(l)) continue;
    const { C } = deal(l);
    const wins = path => {
      let S = initial(C);
      for (const u of path) S = step(C, S, u).S;
      return won(C, S);
    };
    const kept = store.data.solved[l.id];
    if (!wins(store.path(l.id))) delete store.data.solved[l.id];
    else if (!wins(store.firstPath(l.id))) kept.a = kept.p;
    else continue;
    fixed = true;
  }
  if (fixed) store.save(true); // 整份盖掉，不然下次存的时候又把坏的并回来
}

// ---------- 说明文字 ----------
const how = f =>
  f.kind === 'crab'
    ? `${f.delay} 拍一节，倒着走回去`
    : `慢 ${f.delay} 拍${{ v: '，上下反着走', both: '，处处反着走' }[f.mirror] ?? ''}`;
export function ruleOf(l) {
  if (l.rule) return l.rule;
  const [f, g] = l.echo;
  const say = (who, f) => who + (f.kind === 'crab' ? ' ' : '') + how(f); // 数字前面空一格
  if (g) return say('蓝环', f) + (f.mirror || g.mirror ? '；' : '，') + say('黄环', g);
  return f.kind === 'crab' ? `${f.delay} 拍一节，回声把上一节倒着走回去` : `回声慢你${how(f).slice(1)}`;
}
export const noteOf = l => l.note ?? (isExtra(l) ? '加演。难一点，跳过也行。' : '');
export { LEVELS };
