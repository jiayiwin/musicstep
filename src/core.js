// 规则。游戏、求解器、出题器、测试共用这一份，画面只是它的投影。
//
// 一拍里发生的事：
//   1. 看上一拍结束时的站位和拍子，算出哪些桥是通的（所见即所得：看着通就能走）。
//   2. 你走刚按下的方向；每个回声走它「读」到的那一步（晚几拍、换个方向、倒着念、反复念，或者照一份旧录音走）。
//   3. 走不通就原地碰一下，那一步仍然算数，仍然会被回声读到。
//   4. 落脚的格子上有记号的，再照记号办：滑出去、跳过去、两人对调。
//   5. 所有声部同时站在自己的标记上，过关。

export const DIRS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
]; // 0 上 1 右 2 下 3 左
export const MIRROR = {
  none: [0, 1, 2, 3],
  v: [2, 1, 0, 3], // 上下反着
  both: [2, 3, 0, 1], // 处处反着
  turn: [1, 2, 3, 0], // 整个转四分之一圈：你往上，它往右
};

// 第 t 拍（从 0 数）回声读你的第几步；-1 表示这一拍休止。录音声部不读你，永远是 -1
export function readIndex(f, t) {
  const n = f.delay;
  if (f.kind === 'tape') return -1;
  if (f.kind === 'crab') {
    // 一小节 n 拍，把上一小节倒着念
    const bar = Math.floor(t / n);
    return bar >= 1 ? bar * n - 1 - (t % n) : -1;
  }
  if (f.kind === 'loop') return t < n ? -1 : t % n; // 学会你头 n 步，以后一直反复
  if (t < n) return -1;
  return f.kind === 'slow' && (t - n) % 2 ? -1 : t - n; // 慢板：两拍走一步，只听每两下的头一下
}

// 反过来问：你的第 i 步，回声会在第几拍（头一回）读到；-1 = 它不学这一步
export function readAt(f, i) {
  const n = f.delay;
  if (f.kind === 'tape') return -1;
  if (f.kind === 'crab') return (Math.floor(i / n) + 1) * n + n - 1 - (i % n);
  if (f.kind === 'loop') return i < n ? i + n : -1;
  return f.kind === 'slow' && i % 2 ? -1 : i + n;
}

// 第 t 拍这个声部要往哪走；-1 = 休止。ear = 你每一步传到回声耳朵里的样子（听不见的是 -1），要已经包含你这一拍按的键
export function heard(f, t, ear) {
  if (f.kind === 'tape') return f.map[f.keys[t]] ?? -1;
  const d = ear[readIndex(f, t)] ?? -1;
  return d < 0 ? -1 : f.map[d];
}

// 关卡文本 → 可计算的结构。
// grid 字符：空格=空  .=地  a-d=踏板  A-D=有人踩着踏板才通的桥  1-4=有人踩着踏板就断的桥
//   o e = 两拍一轮的拍子桥，单数拍通、双数拍通   p q r = 三拍一轮，第一、二、三拍通
//   _ = 休止格，站在上面按的键回声听不见   ~ = 滑音格，停不住，一直滑出去
//   ^ > v < = 弓法格，逆着箭头的那一步走不通   @ = 记号格，一对，踩上一个就到另一个   x = 换位格，踩上去两人对调
// 人和标记单独给坐标：start[i]、mark[i]，i=0 是你，1.. 是回声
const GATE = { o: [2, 0], e: [2, 1], p: [3, 0], q: [3, 1], r: [3, 2] }; // 几拍一轮，轮到第几拍通
export function compile(L) {
  const h = L.grid.length;
  const w = Math.max(...L.grid.map(r => r.length));
  const id = new Int16Array(w * h).fill(-1);
  const cells = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const c = L.grid[y][x] ?? ' ';
      if (c !== ' ') {
        id[y * w + x] = cells.length;
        cells.push({ x, y, c });
      }
    }
  const n = cells.length;
  const next = DIRS.map(([dx, dy]) =>
    Int16Array.from(cells, ({ x, y }) => {
      const X = x + dx;
      const Y = y + dy;
      return X < 0 || Y < 0 || X >= w || Y >= h ? -1 : id[Y * w + X];
    }),
  );
  const pedal = new Uint8Array(n);
  const bridge = new Uint8Array(n);
  const bow = new Int8Array(n).fill(-1); // 箭头朝哪
  const segno = new Int16Array(n).fill(-1); // 踩上去到哪一格
  const gate = [];
  const pair = [];
  cells.forEach(({ c }, i) => {
    const from = ch => c.charCodeAt(0) - ch.charCodeAt(0);
    if (c >= 'a' && c <= 'd') pedal[i] = 1 << from('a');
    else if (c >= 'A' && c <= 'D') bridge[i] = 1 << from('A');
    else if (c >= '1' && c <= '4') bridge[i] = 16 << from('1');
    bow[i] = '^>v<'.indexOf(c);
    gate[i] = GATE[c] ?? null;
    if (c === '@') pair.push(i);
  });
  if (pair.length === 2) [segno[pair[0]], segno[pair[1]]] = [pair[1], pair[0]];
  else if (pair.length) throw Error(`${L.id ?? '?'}: 记号要成对`);
  const flag = ch => Uint8Array.from(cells, q => +(q.c === ch));
  const at = ([x, y]) => {
    const i = id[y * w + x];
    if (!(i >= 0)) throw Error(`${L.id ?? '?'}: 物件不在地上 ${x},${y}`);
    return i;
  };
  return {
    L,
    w,
    h,
    n,
    id,
    cells,
    next,
    pedal,
    bridge,
    gate,
    bow,
    segno,
    hush: flag('_'),
    slide: flag('~'),
    swap: flag('x'),
    round: gate.reduce((m, g) => (g && m % g[0] ? m * g[0] : m), 1), // 拍子桥几拍一轮
    start: L.start.map(at),
    mark: L.mark.map(at),
    stride: L.stride ?? 1, // 你一步走几格（只有一首终曲用得上）
    voices: L.echo.map(e => ({ ...e, map: MIRROR[e.mirror ?? 'none'] })),
  };
}

// hist = 你按过的键；ear = 这些键传到回声耳朵里的样子。只有休止格会让它们不一样
export const initial = C => ({ t: 0, pos: [...C.start], hist: [], ear: [] });
export const won = (C, S) => S.pos.every((p, i) => p === C.mark[i]);

// 此刻被踩着的踏板，一种一位
export function pressed(C, pos) {
  let p = 0;
  for (const i of pos) p |= C.pedal[i];
  return p;
}

// 这一格下一拍能不能站人：桥通没通。桥上有人就不会收，别人也能跟着上
export function open(C, i, { t, pos }, press = pressed(C, pos)) {
  if (i < 0) return false;
  const b = C.bridge[i];
  const g = C.gate[i];
  if (!b && !g) return true;
  return (g ? t % g[0] === g[1] : b < 16 ? (press & b) !== 0 : (press & (b >> 4)) === 0) || pos.includes(i);
}
// 从这一格往 d 走一格会到哪；走不通是 -1
export function enter(C, from, d, S, press) {
  const to = C.next[d][from];
  if (to < 0) return -1;
  const back = (d + 2) % 4;
  return C.bow[from] === back || C.bow[to] === back || !open(C, to, S, press) ? -1 : to;
}
// 一口气走到哪：平常一格；踩上滑音格停不住；快板的回声一步两格。返回走过的每一格，头一个是出发的那格
export function travel(C, from, d, stride, S, press) {
  const way = [from];
  for (let k = 0; k < stride; k++) {
    let to = enter(C, way.at(-1), d, S, press);
    if (to < 0) break;
    way.push(to);
    while (C.slide[to] && (to = enter(C, to, d, S, press)) >= 0) way.push(to);
    if (C.segno[way.at(-1)] >= 0) break;
  }
  return way;
}

// 走一拍。返回新状态，以及每个声部这一拍的动作（给画面和声音用）。
// way = 走过的格子；to = 最后站在哪（跳过去、对调以后的）；swap = 这一拍两人对调了
export function step(C, S, u) {
  const hist = [...S.hist, u];
  const ear = [...S.ear, C.hush[S.pos[0]] ? -1 : u];
  const press = pressed(C, S.pos);
  const act = S.pos.map((from, v) => {
    const f = v ? C.voices[v - 1] : null;
    const d = v ? heard(f, S.t, ear) : u;
    if (d < 0) return { d: -1, from, to: from, way: [from], bump: false, src: -1 };
    const way = travel(C, from, d, (f ?? C).stride ?? 1, S, press);
    const end = way.at(-1);
    const to = way.length > 1 && C.segno[end] >= 0 ? C.segno[end] : end;
    return { d, from, to, way, bump: way.length < 2, src: v ? readIndex(f, S.t) : S.t };
  });
  if (act.length === 2 && act.some(a => a.d >= 0 && !a.bump && C.swap[a.to])) {
    [act[0].to, act[1].to] = [act[1].to, act[0].to];
    act.forEach(a => (a.swap = true));
  }
  return { S: { t: S.t + 1, pos: act.map(a => a.to), hist, ear }, act };
}

// 从局面 S 沿 path 走，记下每一拍
export function trace(C, path, S = initial(C)) {
  return path.map(u => {
    const r = step(C, S, u);
    const b = { before: S, act: r.act, after: r.S };
    S = r.S;
    return b;
  });
}

// ---------- 判重：两个局面以后的发展会不会完全一样 ----------

// 走完 t 拍以后，你的哪几步还会被某个回声读到（从小到大）
export function memory(C, t) {
  const need = new Set();
  for (const f of C.voices) {
    const n = f.delay;
    if (f.kind === 'tape') continue;
    if (f.kind === 'loop') for (let i = 0; i < Math.min(t, n); i++) need.add(i);
    else if (f.kind === 'crab') {
      const bar = Math.floor(t / n) * n;
      for (let i = bar - 1 - (t % n); bar && i >= bar - n; i--) need.add(i); // 上一节还没倒着念到的
      for (let i = bar; i < t; i++) need.add(i);
    } else for (let i = Math.max(0, t - n); i < t; i++) if (readAt(f, i) >= 0) need.add(i);
  }
  return [...need].sort((a, b) => a - b);
}
// 相位：记着的步子一样，处在小节、拍子里的位置不同，后面也不同。返回 [第几相, 一共几相]
export function phase(C, t) {
  let p = t % C.round;
  let all = C.round;
  for (const f of C.voices) {
    const n = f.kind === 'tape' ? f.keys.length : f.delay;
    const turn = { crab: n, loop: n, slow: 2 }[f.kind] ?? 1;
    p = p * (n + turn) + (t < n ? t : n + ((t - n) % turn));
    all *= n + turn;
  }
  return [p, all];
}
export function key(C, S) {
  return [phase(C, S.t)[0], ...S.pos, memory(C, S.t).map(i => S.ear[i] + 1).join('')].join(' ');
}
