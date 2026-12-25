// 作曲。旋律完全来自玩家的解法：站在哪一格就是哪个音；这里只配和弦、低音和终止式。
import { trace } from './core.js';
const mod = (a, n) => ((a % n) + n) % n;
const pc = m => mod(m, 12);

// 四章四种五声调式。gong = 宫音在主音上方几个半音；land = 回声的标记允许落在第几级（和主音构成协和音程）
export const MODES = {
  canon: {
    name: '宫',
    tonic: 60,
    semis: [0, 2, 4, 7, 9],
    bpm: 116,
    gong: 0,
    home: 'C',
    land: [0, 2, 3],
    pre: { G: 2, F: 1.5, Dm: 0.6, Am: 0, Em: -0.5, C: -3 },
    end: [0, 7],
    sus: [5, 4],
  },
  inv: {
    name: '商',
    tonic: 62,
    semis: [0, 2, 5, 7, 10],
    bpm: 104,
    gong: 10,
    home: 'Dm',
    land: [0, 3],
    pre: { C: 2, Am: 1.6, G: 1.4, F: 0.4, Em: 0, Dm: -3 },
    end: [2, 9],
    sus: [4, 2],
  },
  crab: {
    name: '羽',
    tonic: 57,
    semis: [0, 3, 5, 7, 10],
    bpm: 92,
    gong: 3,
    home: 'Am',
    land: [0, 1, 3],
    pre: { G: 2, Em: 1.8, Dm: 1.2, F: 0.9, C: 0.2, Am: -3 },
    end: [9, 4],
    sus: [2, 0],
  },
  fugue: {
    name: '徵',
    tonic: 55,
    semis: [0, 2, 5, 7, 9],
    bpm: 124,
    gong: 5,
    home: 'G',
    land: [0, 3],
    pre: { Dm: 2, C: 1.8, F: 1.6, Am: 0.6, Em: -0.3, G: -3 },
    end: [7, 2],
    sus: [0, 11],
  },
};
// 后面两卷：还是这几种调式，再加一个角调；宫音都一样，换的是主音和快慢
const like = (mode, bpm) => ({ ...MODES[mode], bpm });
const JUE = {
  name: '角',
  tonic: 64,
  semis: [0, 3, 5, 8, 10],
  bpm: 108,
  gong: 8,
  home: 'Em',
  land: [0, 1, 3],
  pre: { Am: 2, F: 1.8, G: 1.6, Dm: 1.2, C: 0.6, Em: -3 },
  end: [4, 7],
  sus: [9, 7],
};
Object.assign(MODES, {
  contra: JUE,
  turn: like('fugue', 112),
  slow: like('crab', 88),
  quick: like('canon', 138),
  ground: like('inv', 100),
  rest: like('crab', 96),
  beat: like('canon', 126),
  glide: like('fugue', 106),
  bow: like('inv', 116),
  segno: { ...JUE, bpm: 118 },
  double: like('canon', 120),
});
// 六个和弦，几个调式共用，全部相对宫音。b 低音；p 铺底，只用五声里的音，所以永远不会和旋律撞小二度；
// fit = 旋律音是 宫 商 角 徵 羽 时各得几分（根三五 = 3，七 = 2，九 / 六 = 1～1.5，十一 = 0～.5，压在三音上 = -1）
export const CHORDS = {
  C: { i: 0, b: 0, p: [4, 7, 2], fit: [3, 1, 3, 3, 1.5] },
  Dm: { i: 1, b: 2, p: [9, 0, 7], fit: [2, 3, 1, 1, 3] },
  Em: { i: 2, b: 4, p: [7, 2, 9], fit: [-1, 2, 3, 3, 0] },
  F: { i: 3, b: 5, p: [9, 0, 4], fit: [3, 1, 1.5, 1.5, 3] },
  G: { i: 4, b: 7, p: [2, 9, 0], fit: [0.5, 3, 1, 3, 1] },
  Am: { i: 5, b: 9, p: [0, 4, 7], fit: [3, 0, 3, 2, 3] },
};
for (const m of Object.values(MODES)) m.chords = CHORDS; // 调用方会遍历 MODES[x].chords 来预热铺底
const NAMES = Object.keys(CHORDS);
const PENTA = [0, 2, 4, 7, 9];
const MOVE = [-1.2, 0.6, 0.2, 1, 0.4, 0.7, 0.1]; // MOVE[根音上行几个音级]：下五度最好，原地最差
const gongOf = M => pc(M.tonic + M.gong);
const fitOf = (M, midi, c) => CHORDS[c].fit[PENTA.indexOf(pc(midi - gongOf(M)))];

// 关卡数据里的 keys = [往上升几级, 往右升几级, 回声移高几级…]。多数关不写，就是 [2, 1] 加上 DROP；
// 终点两个音不协和、或者两个声部总是撞在一起的关，由 tools/tune.mjs 另挑一组（卡农本来就可以隔任何音程模仿）。
// 每个声部有自己的键盘，直接从读法的方向表推出来：
// 倒影要求「你升几级它就降几级」，所以 键盘[map[d]] = -step[d]；上下反着时右边反过来，处处反着时还是你这张
const INV = new Set(['v', 'both']);
const DROP = V => (V > 2 ? [0, -7, 5] : [0, -5]); // 赋格：第二声部是下方四度（加八度）的答题
const keyboard = (f, step) => {
  const k = [];
  const s = INV.has(f?.mirror) ? -1 : 1;
  for (let d = 0; d < 4; d++) k[f ? f.map[d] : d] = s * step[d];
  return k;
};
// 收尾在关卡载入时就能算好：标记就是各声部的终点音。低音落主音；延留音晚两拍解决；回声已经占着解决音时换成 9→8；
// 回声终点不协和（没过选关条件的关）就把那个音收进和弦，不做延留
function cadence(M, finals, lands) {
  const g = gongOf(M);
  const last = finals.map(m => pc(m - g));
  const tones = [...M.end];
  let sus = M.sus;
  if (last.includes(pc(sus[1])) && pc(sus[0] - sus[1]) === 1) sus = [2, 0];
  if (!lands)
    for (const p of last)
      if (!tones.includes(p)) {
        tones.push(p);
        sus = null;
      }
  const goal = sus && near(64, pc(g + sus[1]));
  return {
    name: M.home,
    tones: tones.map(x => pc(g + x)),
    bass: near(40, pc(g + CHORDS[M.home].b)),
    pad: tones.map((x, i) => near([55, 62, 66][i] ?? 60, pc(g + x))),
    sus: sus && [goal + pc(sus[0] - sus[1]), goal],
  };
}
export function tuning(C, mode, [up, right, ...shift] = C.L.keys ?? [2, 1]) {
  const step = [up, right, -up, -right];
  const M = MODES[mode];
  const c = C.cells;
  const keys = [null, ...C.voices].map(f => keyboard(f, step));
  const kb = (k, i, o) => k[1] * (c[i].x - c[o].x) + k[0] * (c[o].y - c[i].y);
  const semi = d => 12 * Math.floor(d / 5) + M.semis[mod(d, 5)];
  const lead = c.map((_, i) => kb(step, i, C.mark[0]));
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  const drop = shift.length ? [0, ...shift] : DROP(C.start.length);
  const degs = [lead];
  let strict = null;
  C.voices.forEach((f, k) => {
    const v = k + 1;
    if (keys[v].every((x, d) => x === step[d])) {
      degs.push(lead.map(d => d + drop[v]));
      return;
    } // 键盘一样（卡农、逆行、录音）：同一张谱，低八度
    const own = c.map((_, i) => kb(keys[v], i, C.start[v]));
    const base = (INV.has(f.mirror) ? -1 : 1) * lead[C.start[0]];
    const q = Math.round((avg(lead) + drop[v] - avg(own) - base) / 5); // 倒影：两个起点的级数之和是 5 的倍数 = 轴正好在主音上
    const d = own.map(x => x + base + 5 * q);
    const fix = [0, 1, -1, 2, -2].find(j => M.land.includes(mod(d[C.mark[v]] + j, 5)));
    strict = fix === 0;
    degs.push(d.map(x => x + fix));
  });
  const mids = lead.map(semi);
  const m = avg(mids);
  let oct = Math.round((67 - (M.tonic + m)) / 12) * 12;
  while (M.tonic + oct + Math.min(...mids) < 50) oct += 12;
  while (M.tonic + oct + Math.max(...mids) > 91) oct -= 12;
  const T = M.tonic + oct;
  const table = degs.map(a => a.map(d => T + semi(d))); // table[声部][格子]
  const lands = C.mark.every((p, v) => !v || M.land.includes(mod(degs[v][p], 5)));
  return {
    mode,
    tonic: T,
    strict,
    lands,
    midi: table[0],
    table,
    degs,
    at: (v, i) => table[v][i],
    ghost: (v, i, d) => T + semi(degs[v][i] + keys[v][d]),
    end: cadence(
      M,
      C.mark.slice(1).map((p, k) => table[k + 1][p]),
      lands,
    ),
  };
}
// 从末音往回数小节：末音单独一段配主和弦，前面 2+2 拍（临近终止和声加速），再往前每段 seg 拍；开头不满一段是弱起，不配和弦。
// 逆行章的小节是规则的一部分：从头数，一小节一个和弦
function bars(T, seg, crab) {
  const Z = T - 1;
  const out = [];
  if (crab) for (let s = 0; s < Z; s += seg) out.push([s, Math.min(s + seg, Z)]);
  else {
    for (let e = Z, k = 0; e > 0; k++) {
      const w = seg === 4 && k < 2 ? 2 : seg;
      const s = Math.max(0, e - w);
      out.unshift([s, e, w]);
      e = s;
    }
    if (out.length > 1 && out[0][1] - out[0][0] < out[0][2]) out.shift();
  }
  out.push([Z, T]);
  return out;
}
export function harmonise(notes, T, mode, seg, crab = false) {
  const M = MODES[mode];
  const S = bars(T, seg, crab);
  const n = S.length;
  const W = [1, 0.7, 0.6];
  const loc = S.map(([s, e]) =>
    NAMES.map(c => {
      let a = 0;
      let d = 0;
      for (const q of notes)
        if (q.beat >= s && q.beat < e) {
          const w = W[q.voice] * (q.bump ? 0.5 : 1) * (q.beat === s ? 1.5 : 1);
          a += w * fitOf(M, q.stand, c);
          d += w;
        }
      return d ? a / d : 1;
    }),
  );
  const go = (k, p, c) => (k === n - 1 ? M.pre[NAMES[p]] : MOVE[mod(c - p, 7)]);
  const home = NAMES.indexOf(M.home);
  // 一段一段往后推，每种和弦只留到这里为止得分最高的一条
  const grow = (row, move, here) =>
    NAMES.map((_, c) => {
      const b = row.map((r, p) => ({ s: r.s + move(p, c), p: r.p })).reduce((x, y) => (y.s > x.s ? y : x));
      return { s: b.s + here(c), p: [...b.p, c] };
    });
  const top = row => row.reduce((a, b) => (b.s > a.s ? b : a)).p;
  let path;
  if (crab) {
    // 逆行章的和弦走向也是回文：只排前一半，第 j 段和倒数第 j 段一起算分
    const half = Math.ceil(n / 2);
    const both = (j, c) => loc[j][c] + (2 * j === n - 1 ? 0 : loc[n - 1 - j][c]);
    let row = NAMES.map((_, c) => ({ s: c === home ? both(0, c) : -1e9, p: [c] }));
    for (let j = 1; j < half; j++)
      row = grow(
        row,
        (p, c) => go(j, p, c) + go(n - j, c, p),
        c => both(j, c),
      );
    if (n % 2 === 0) row.forEach((r, c) => (r.s += go(n / 2, c, c)));
    const first = top(row);
    path = S.map((_, k) => first[Math.min(k, n - 1 - k)]);
  } else {
    let row = NAMES.map((_, c) => ({ s: loc[0][c] + (c === home ? 1.5 : c === 2 ? -1 : 0), p: [c] }));
    for (let k = 1; k < n; k++)
      row = grow(
        row,
        (p, c) => go(k, p, c),
        c => (k === n - 1 && c !== home ? -1e9 : loc[k][c]),
      );
    path = top(row);
  }
  return S.map(([s], k) => ({ beat: s, name: NAMES[path[k]] }));
}
const near = (p, t) => {
  let b = t;
  for (let m = t; m < 90; m += 12) if (Math.abs(m - p) < Math.abs(b - p)) b = m;
  return b;
};
// 铺底三个音：总移动最小，C4 以下不出现大二度
function lay(ch, g, prev = [55, 60, 65]) {
  const o = CHORDS[ch].p.map(x => {
    const t = pc(g + x);
    return [48, 60].map(b => b + t).filter(m => m >= 52 && m <= 70);
  });
  let best;
  let bc = 1e9;
  for (const a of o[0])
    for (const b of o[1])
      for (const c of o[2]) {
        const v = [a, b, c].sort((x, y) => x - y);
        let k = v.reduce((s, m, i) => s + Math.abs(m - prev[i]), 0);
        if (v[1] - v[0] < 3) k += v[0] < 60 ? 30 : 2;
        if (v[2] - v[1] < 3) k += v[1] < 60 ? 30 : 2;
        if (v[2] - v[0] > 14) k += 4;
        if (k < bc) {
          bc = k;
          best = v;
        }
      }
  return best;
}
export function pickChord(mode, midis, prev) {
  const M = MODES[mode];
  const g = gongOf(M);
  let best = null;
  NAMES.forEach((c, j) => {
    let s = prev ? MOVE[mod(j - NAMES.indexOf(prev), 7)] * 0.5 : 0;
    midis.forEach((m, i) => {
      s += (fitOf(M, m, c) * (0.5 + (0.5 * (i + 1)) / midis.length)) / midis.length;
    });
    if (!best || s > best.s) best = { s, name: c };
  });
  return { name: best.name, bass: near(40, pc(g + CHORDS[best.name].b)), pad: lay(best.name, g) };
}
export function voicing(mode, name) {
  const g = gongOf(MODES[mode]);
  return { bass: near(40, pc(g + CHORDS[name].b)), pad: lay(name, g) };
}
export const consonant = (a, b) => [0, 3, 4, 5, 7, 8, 9].includes(pc(Math.abs(a - b)));

export function compose(C, path, mode, tune = tuning(C, mode), skin = [0, 1, 2]) {
  const M = MODES[mode];
  const bt = trace(C, path);
  const T = path.length;
  const Z = T - 1;
  const notes = [];
  const crabs = C.voices.find(f => f.kind === 'crab');
  const crab = !!crabs;
  const f = crabs ?? C.voices.find(f => f.delay) ?? {};
  const g = gongOf(M);
  const seg = crab ? f.delay : f.delay === 3 ? 3 : T <= 9 ? 2 : 4;
  const off = crab ? 0 : Z % seg; // 和弦长度跟着模仿的周期走
  bt.forEach((b, t) =>
    b.act.forEach((a, v) => {
      if (a.d < 0) return;
      const mute = a.bump && t < Z;
      const stand = tune.at(v, a.to); // 撞墙：短促地够一下「想去的那个音」；过关那一拍谁都不许是闷音
      notes.push({
        beat: t,
        who: v,
        voice: skin[v],
        midi: mute ? tune.ghost(v, a.from, a.d) : stand,
        stand,
        bump: a.bump,
        mute,
        d: a.d,
        src: a.src,
        vel: (mute ? 0.5 : 0.82) * (mod(t - off, seg) === 0 ? 1.12 : 1) * [1, 0.7, 0.96][skin[v]] * (t === Z ? 1.1 : 1),
      });
    }),
  );
  for (let v = 0; v < C.start.length; v++) {
    let run = 0;
    for (const q of notes.filter(q => q.who === v)) {
      run = q.mute ? run + 1 : 0;
      if (run > 1) q.vel *= Math.max(0.45, 1 - 0.22 * (run - 1));
    }
  }
  const list = harmonise(notes, T, mode, seg, crab);
  let prev;
  const chords = list.map(c => {
    const h = CHORDS[c.name];
    prev = lay(c.name, g, prev);
    return { ...c, tones: h.p.map(x => pc(g + x)), bass: near(40, pc(g + h.b)), pad: prev };
  });
  chords.pop();
  const end = { ...tune.end, beat: Z };
  let ok = 0;
  let all = 0;
  for (let t = 0; t < T; t++) {
    const h = notes.filter(q => q.beat === t);
    for (let i = 0; i < h.length; i++)
      for (let j = i + 1; j < h.length; j++) {
        all++;
        if (consonant(h[i].stand, h[j].stand)) ok++;
      }
  }
  const gift = notes.filter(q => q.who && q.src >= 0 && !q.bump && bt[q.src].act[0].bump).length; // 你撞墙的那一步，回声走通了几次
  return { mode, tune, gift, beats: T, bpm: M.bpm, notes, chords, end, off, seg, consonance: all ? ok / all : 1 };
}
