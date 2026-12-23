// 把局面说成话。读屏软件靠它玩，B（棋盘）和 N（回声接下来）两个键也用它。
import { pressed, heard, open, readIndex, readAt } from './core.js';
export const WAY = ['上', '右', '下', '左'];
export const SIGN = ['菱形', '双竖', '双横', '斜杠'];
const signs = m => SIGN.filter((_, i) => (m >> i) & 1);
const bridgeName = b => SIGN[Math.log2(b < 16 ? b : b >> 4)] + (b < 16 ? '桥' : '反桥');
export const place = (C, i) => `第 ${C.cells[i].y + 1} 行第 ${C.cells[i].x + 1} 列`;
const names = (C, skin) =>
  C.start.length > 2 ? ['你', '蓝环', '黄环'] : skin?.[0] === 1 ? ['你', '从前的你'] : ['你', '回声'];

// 走完一拍说一句
export function sayStep(C, before, S, act, skin) {
  const N = names(C, skin);
  const out = [];
  act.forEach((a, v) => {
    if (a.d < 0) {
      if (v) out.push(`${N[v]}没动`);
      return;
    }
    out.push(a.bump ? `${N[v]}往${WAY[a.d]}，走不通` : `${N[v]}往${WAY[a.d]}`);
  });
  const a = pressed(C, before.pos);
  const b = pressed(C, S.pos);
  C.bridge.forEach((q, i) => {
    if (!q) return;
    const now = open(C, i, b, S.pos);
    if (now !== open(C, i, a, before.pos)) out.push(bridgeName(q) + (now ? '通了' : '断了'));
  });
  S.pos.forEach((p, v) => {
    if (p === C.mark[v] && before.pos[v] !== p) out.push(`${N[v]}到位了`);
  });
  return out.join('，') + '。';
}
// 棋盘全貌
export function sayBoard(C, S, skin) {
  const N = names(C, skin);
  const press = pressed(C, S.pos);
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
            const b = C.bridge[c.i];
            if (b) e.push(bridgeName(b) + (open(C, c.i, press, S.pos) ? '通着' : '断着'));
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
export function sayEcho(C, S, skin) {
  const N = names(C, skin);
  return (
    C.voices
      .map((f, k) => {
        const end = f.kind === 'tape' ? Math.min(f.keys.length, S.t + 12) : readAt(f, S.t) + 1;
        const list = [];
        for (let t = S.t; t < end; t++) {
          const d = heard(f, t, S.hist);
          const i = readIndex(f, t);
          list.push(d >= 0 ? WAY[d] : i < 0 ? '停' : `照你第 ${i + 1} 步`);
        }
        return `${N[k + 1]}接下来：${list.join('、') || '不动'}`;
      })
      .join('；') + '。'
  );
}
