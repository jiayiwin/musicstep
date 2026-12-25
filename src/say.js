// 把局面说成话。读屏软件靠它玩，B（棋盘）和 N（回声接下来）两个键也用它。
import { heard, open, readIndex, readAt } from './core.js';
export const WAY = ['上', '右', '下', '左'];
export const SIGN = ['菱形', '双竖', '双横', '斜杠'];
const signs = m => SIGN.filter((_, i) => (m >> i) & 1);
const bridgeName = b => SIGN[Math.log2(b < 16 ? b : b >> 4)] + (b < 16 ? '桥' : '反桥');
const doorName = (C, i) => (C.bridge[i] ? bridgeName(C.bridge[i]) : `${C.gate[i][0]} 拍一轮的拍子桥`);
// 拍子桥还要等几拍才通，0 = 现在就通
export const waitFor = (C, i, t) => {
  const [p, k] = C.gate[i];
  return (((k - t) % p) + p) % p;
};
const floor = (C, i) => {
  const { c } = C.cells[i];
  if (c === '_') return '休止格';
  if (c === '~') return '滑音格';
  if (c === 'x') return '换位格';
  if (c === '@') return `记号格，通到${place(C, C.segno[i])}`;
  return C.bow[i] < 0 ? '' : `弓法格，箭头朝${WAY[C.bow[i]]}`;
};
export const place = (C, i) => `第 ${C.cells[i].y + 1} 行第 ${C.cells[i].x + 1} 列`;
// 各个声部叫什么：一个回声就叫回声，两个按颜色叫，放录音的那个是从前的你（放的是备好的一份，就按样子叫）
export function names(C) {
  const live = C.voices.filter(f => f.kind !== 'tape').length;
  const tape = !C.L.lent ? '从前的你' : live ? '黄环' : '圆顶';
  return ['你', ...C.voices.map((f, k) => (f.kind === 'tape' ? tape : live < 2 ? '回声' : ['蓝环', '黄环'][k]))];
}

// 走完一拍说一句
export function sayStep(C, before, S, act) {
  const N = names(C);
  const out = [];
  const doors = new Set(); // 同一种桥一齐开关的，说一遍就够
  act.forEach((a, v) => {
    if (a.d < 0) {
      if (v) out.push(`${N[v]}没动`);
      return;
    }
    const far = a.way.length - 1;
    out.push(`${N[v]}往${WAY[a.d]}${a.bump ? '，走不通' : far > 1 ? `走了 ${far} 格` : ''}`);
    if (!a.swap && a.to !== a.way.at(-1)) out.push(`从记号到了${place(C, a.to)}`);
  });
  if (act[0].swap) out.push(act[0].to === act[1].to ? '两人一起踩上换位格，等于没换' : '两人对调了位置');
  if (C.hush[act[0].from]) out.push('这一下回声听不见');
  C.cells.forEach((_, i) => {
    if (!C.bridge[i] && !C.gate[i]) return;
    const now = open(C, i, S);
    if (now !== open(C, i, before)) doors.add(doorName(C, i) + (now ? '通了' : '断了'));
  });
  out.push(...doors);
  S.pos.forEach((p, v) => {
    if (p === C.mark[v] && before.pos[v] !== p) out.push(`${N[v]}到位了`);
  });
  return out.join('，') + '。';
}
// 棋盘全貌
export function sayBoard(C, S) {
  const N = names(C);
  const rows = [];
  for (let y = 0; y < C.h; y++) {
    const cs = C.cells.map((c, i) => ({ ...c, i })).filter(c => c.y === y);
    if (!cs.length) continue;
    rows.push(
      `第 ${y + 1} 行：` +
        cs
          .map(c => {
            const e = [];
            if (C.pedal[c.i]) e.push(signs(C.pedal[c.i])[0] + '踏板');
            if (C.bridge[c.i]) e.push(bridgeName(C.bridge[c.i]) + (open(C, c.i, S) ? '通着' : '断着'));
            if (C.gate[c.i]) {
              const n = open(C, c.i, S) ? 0 : waitFor(C, c.i, S.t); // 有人站着就不会收
              e.push(`${doorName(C, c.i)}，${n ? `${n} 拍以后通` : '现在通着'}`);
            }
            if (floor(C, c.i)) e.push(floor(C, c.i));
            return `${c.x + 1} 列${e.length ? e.join('、') : '空地'}`;
          })
          .join('，'),
    );
  }
  return (
    S.pos
      .map((p, v) => `${N[v]}在${place(C, p)}${p === C.mark[v] ? '，已到位' : `，要去${place(C, C.mark[v])}`}`)
      .join('；') +
    '。' +
    rows.join('。') +
    '。'
  );
}
// 回声接下来几拍走什么，一直说到它读你下一步的那一拍。还没定的，说清楚它要照你第几步
export function sayEcho(C, S) {
  const N = names(C);
  return (
    C.voices
      .map((f, k) => {
        const next = [0, 1].map(i => readAt(f, S.t + i)).find(t => t >= 0) ?? -1; // 慢板隔一步才学，看到它学的那一步为止
        const end = f.kind === 'tape' ? Math.min(f.keys.length, S.t + 12) : next < 0 ? S.t + f.delay : next + 1;
        const list = [];
        for (let t = S.t; t < end; t++) {
          const d = heard(f, t, S.ear);
          const i = readIndex(f, t);
          list.push(d >= 0 ? WAY[d] + (f.stride > 1 ? '两格' : '') : i < 0 || i < S.t || (i === S.t && C.hush[S.pos[0]]) ? '停' : `照你第 ${i + 1} 步`);
        }
        return `${N[k + 1]}接下来：${list.join('、') || '不动'}`;
      })
      .join('；') + '。'
  );
}
