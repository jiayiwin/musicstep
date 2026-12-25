// 课程表：章节、解锁、下一关是谁、说明文字，以及终曲放哪一卷录音。关卡数据在 levels.js。
import { LEVELS } from './levels.js';
import { compile, initial, step, won, key } from './core.js';
import { solve } from './solve.js';
import { store } from './store.js';
import { GUIDED } from './guide.js';

export const VOLUMES = [
  { no: '第一卷', name: '回声' },
  { no: '第二卷', name: '变奏' },
  { no: '第三卷', name: '记号' },
];
export const CHAPTERS = {
  canon: { vol: 0, no: '第一章', name: '卡农', line: '刚才你先走，它慢一拍照着走。\n音乐里，这叫卡农。' },
  inv: { vol: 0, no: '第二章', name: '倒影', line: '你往上，它往下。' },
  crab: { vol: 0, no: '第三章', name: '逆行', line: '你走几步，它再把这几步倒着走回去。' },
  fugue: { vol: 0, no: '第四章', name: '赋格', line: '又来了一个回声。' },
  coda: { vol: 0, no: '终曲', name: '二重奏', line: '这一次，你是回声。' },
  contra: { vol: 1, no: '第五章', name: '反行', line: '你往哪边走，它就往对面走。' },
  turn: { vol: 1, no: '第六章', name: '转调', line: '你往上，它往右。\n它的方向，整个转了四分之一圈。' },
  slow: { vol: 1, no: '第七章', name: '慢板', line: '你走两步，它才走一步。' },
  quick: { vol: 1, no: '第八章', name: '快板', line: '你走一步，它一口气走两步。' },
  ground: { vol: 1, no: '第九章', name: '固定低音', line: '你开头的几步，它学会了，\n就一直反复走下去。' },
  coda2: { vol: 1, no: '第二卷终曲', name: '追上来', line: '这一次，你也是回声。' },
  rest: { vol: 2, no: '第十章', name: '休止', line: '你站在休止格上，它就听不见。' },
  beat: { vol: 2, no: '第十一章', name: '节拍', line: '桥跟着拍子，通一下，断一下。' },
  glide: { vol: 2, no: '第十二章', name: '滑音', line: '踩上去就一直滑，\n滑到平地或者撞墙才停。' },
  bow: { vol: 2, no: '第十三章', name: '弓法', line: '格子上画着箭头：\n能顺着走，不能逆着来。' },
  segno: { vol: 2, no: '第十四章', name: '反复', line: '踩上一个记号格，\n人就从另一个出来。' },
  double: { vol: 2, no: '第十五章', name: '复对位', line: '不管谁踩上换位格，\n你和它都当场对调。' },
  coda3: { vol: 2, no: '第三卷终曲', name: '对位', line: '你、回声，和从前的你。' },
};
const NEED = 4; // 一章解开几关，下一章就开

export const levelOf = id => LEVELS.find(l => l.id === id);
export const chapterOf = l => CHAPTERS[l.ch];
export const isCoda = ch => ch.startsWith('coda');
export const modeOf = l => ({ coda: 'canon', coda2: 'quick', coda3: 'fugue' })[l.ch] ?? l.ch; // 用哪个调式
export const chaptersIn = vol => Object.keys(CHAPTERS).filter(ch => CHAPTERS[ch].vol === vol && !isCoda(ch));
export const codaOf = vol => LEVELS.find(l => isCoda(l.ch) && CHAPTERS[l.ch].vol === vol);
export const inVolume = vol => LEVELS.filter(l => CHAPTERS[l.ch].vol === vol);
export const numberOf = l => LEVELS.indexOf(l) + 1;
export const two = l => String(numberOf(l)).padStart(2, '0'); // 印出来的号码都是两位
export const inChapter = ch => LEVELS.filter(l => l.ch === ch);
export const solved = l => !!store.data.solved[l.id];
export const led = l => GUIDED.includes(l.id) && !solved(l); // 头三关第一次玩，多画一点、多说一点

// ---------- 先后 ----------
// 每章都有一关「音叉」：同一张棋盘，换一种回声。排在它后面的是加演，难，不挡路
const fork = ch => inChapter(ch).find(l => l.name.startsWith('音叉'));
export function isExtra(l) {
  const all = inChapter(l.ch);
  const at = all.indexOf(fork(l.ch));
  return at >= 0 && all.indexOf(l) > at;
}
// 刚解开音叉，这一章还剩一关加演没解：海报页上多给一条路
export const encoreOf = l => (l === fork(l.ch) && inChapter(l.ch).find(q => isExtra(q) && !solved(q))) || null;
const PATHWAY = Object.keys(CHAPTERS).filter(ch => !isCoda(ch)); // 一章接一章；终曲挂在旁边，不挡路
export const chapterNo = ch => PATHWAY.indexOf(ch) + 1;
export function chapterOpen(ch) {
  // 终曲放的是你当年解那一关时按下的键，所以除了这一卷各章的音叉，还得先解过那一关
  if (isCoda(ch)) {
    const { vol } = CHAPTERS[ch];
    return chaptersIn(vol).every(c => solved(fork(c))) && solved(levelOf(codaOf(vol).tape));
  }
  const i = PATHWAY.indexOf(ch);
  return i === 0 || (chapterOpen(PATHWAY[i - 1]) && inChapter(PATHWAY[i - 1]).filter(solved).length >= NEED);
}
export const unlocked = l => store.data.opts.all || solved(l) || chapterOpen(l.ch);
// 还没开的，说清楚先去做什么
export function lockOf(l) {
  if (isCoda(l.ch)) {
    const { name } = levelOf(l.tape);
    return `这一卷各章的「音叉」${name.startsWith('音叉') ? '' : `和「${name}」`}都解开才开`;
  }
  const c = PATHWAY.find(c => inChapter(c).filter(solved).length < NEED); // 一章一章来，从最前面那章说起
  return `先在「${CHAPTERS[c].name}」里再解开 ${NEED - inChapter(c).filter(solved).length} 关`;
}
// 接着玩哪一关：先把这一卷补齐（往后找，再回头找漏掉的），听完它的终曲，再去下一卷；主线都解开了才轮到加演。
// again = 回头重玩的，挨着往后走
export function nextAfter(l, again = false) {
  const beside = LEVELS[numberOf(l)];
  if (again && beside && unlocked(beside)) return beside;
  const free = LEVELS.filter(q => q !== l && !solved(q) && unlocked(q));
  const main = free.filter(q => !isExtra(q));
  const near = main.filter(q => chapterOf(q).vol === chapterOf(l).vol);
  const pool = [near, main, free].find(a => a.length) ?? [];
  return pool.find(q => numberOf(q) > numberOf(l)) ?? pool[0] ?? null;
}

// ---------- 终曲 ----------
// 有一个声部是一卷旧录音：玩家第一次解开那一关时按下的键。
// 两个人的终曲：你站到回声的位置上，你是环，从前的你是圆顶。三个人的：你、你的回声，再加上从前的你（黄环）。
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
// 把原来那关摆成终曲。棋盘还是那一张，录音才走得通：两个人的，两边对调；三个人的，你和回声站哪由关卡数据写，从前的你照原来的走
const swap = ([a, b]) => [b, a];
function stage(l, keys) {
  const { grid, start, mark } = levelOf(l.tape);
  const tape = { kind: 'tape', keys };
  if (!l.echo) return { ...l, grid, start: swap(start), mark: swap(mark), echo: [tape] };
  return { ...l, grid, start: [...l.start, start[0]], mark: [...l.mark, mark[0]], echo: [...l.echo, tape] };
}
const parFor = (l, keys) => {
  const C = compile(stage(l, keys));
  return solve(C, initial(C)).len; // 走不通是 -1
};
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
  const fits = path => path.length <= LONGEST && !idle(l, path) && parFor(l, path) > 0; // 换了站法，不是每卷录音都配得上
  return mine.find(fits) ?? [...l.take].map(c => 'URDL'.indexOf(c));
}
let dealt = null; // 同一卷录音只算一次
export function deal(l) {
  if (!l.tape) return { L: l, C: compile(l), skin: [0, 1, 2], rows: [0, 1, 2] };
  const from = levelOf(l.tape);
  const keys = recording(l);
  const same = p => p && trim(compile(from), p).join('') === keys.join('');
  const spare = keys.map(d => 'URDL'[d]).join('') === l.take && ![store.firstPath(l.tape), store.path(l.tape)].some(same);
  const id = l.id + keys.join('') + spare;
  if (dealt?.id === id) return dealt;
  const L = stage(l, keys);
  if (spare) Object.assign(L, { lent: true, note: l.spare, rule: l.rule.replace('从前的你', '备好的走法') }); // 放的不是玩家自己那次，就哪儿都不能说是
  L.par = parFor(l, keys); // 录音各人不同，最短要几步也得现算
  const duo = { skin: [1, 0], rows: [1, 0], origin: compile(from), late: from.echo[0].delay };
  dealt = { id, L, C: compile(L), ...(l.echo ? { skin: [0, 1, 2], rows: [0, 1, 2] } : duo) };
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
const TURNED = { v: '，上下反着走', both: '，方向全反', turn: '，方向右转' };
const how = f => {
  if (f.kind === 'crab') return `${f.delay} 拍一节，倒着走回去`;
  if (f.kind === 'loop') return `学完你${f.delay > 1 ? `前 ${f.delay}` : '第 1'} 步，就一直反复${TURNED[f.mirror] ?? ''}`;
  return `慢 ${f.delay} 拍${f.kind === 'slow' ? '，两拍走一步' : f.stride > 1 ? '，一步走两格' : ''}${TURNED[f.mirror] ?? ''}`;
};
export function ruleOf(l) {
  if (l.rule) return l.rule;
  const [f, g] = l.echo;
  const say = (who, f) => who + (f.kind === 'crab' ? ' ' : '') + how(f); // 数字前面空一格
  if (g) return say('蓝环', f) + ([f, g].some(q => q.mirror || q.kind !== 'canon' || q.stride) ? '；' : '，') + say('黄环', g);
  if (f.kind === 'crab') return `${f.delay} 拍一节，回声把上一节倒着走回去`;
  if (f.kind === 'loop') return `回声${how(f)}`;
  const more = f.kind === 'slow' ? '；只学你的单数步' : f.mirror === 'turn' ? '；你往上，它往右' : ''; // 另起一行
  return `回声慢你${how(f).slice(1)}${more}`;
}
// 第三卷：棋盘上的记号管什么用，每一关都提一句，隔几天回来也不会忘
const SIGN = {
  rest: '你站在休止格上，它就听不见',
  beat: '拍子桥自己通，自己断',
  glide: '滑音格上，前面没墙就停不住',
  bow: '弓法格不能逆着走',
  segno: '两个记号格是通的',
  double: '谁踩上换位格，你俩都对调',
};
export const signOf = l => SIGN[l.ch] ?? '';
export const noteOf = l => l.note ?? (!isExtra(l) ? '' : l.easy ? '加演，跳过也行。' : '加演。难一点，跳过也行。'); // easy：比同一章的音叉还容易
export { LEVELS };
