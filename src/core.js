// 规则。游戏、求解器、出题器、测试共用这一份，画面只是它的投影。
//
// 一拍里发生的事：
//   1. 看上一拍结束时的站位，算出哪些桥是通的（所见即所得：看着通就能走）。
//   2. 你走刚按下的方向；每个回声走它「读」到的那一步（晚几拍、上下反着、倒着念，或者照一份旧录音走）。
//   3. 走不通就原地碰一下，那一步仍然算数，仍然会被回声读到。
//   4. 所有声部同时站在自己的标记上，过关。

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
};

// 第 t 拍（从 0 数）回声读你的第几步；-1 表示这一拍休止。录音声部不读你，永远是 -1
export function readIndex(f, t) {
  if (f.kind === 'tape') return -1;
  if (f.kind === 'crab') {
    // 一小节 delay 拍，把上一小节倒着念
    const n = f.delay;
    const bar = Math.floor(t / n);
    return bar >= 1 ? bar * n - 1 - (t % n) : -1;
  }
  return t >= f.delay ? t - f.delay : -1;
}

// 反过来问：你的第 i 步，回声会在第几拍读到
export function readAt(f, i) {
  if (f.kind === 'tape') return -1;
  const n = f.delay;
  return f.kind === 'crab' ? (Math.floor(i / n) + 1) * n + n - 1 - (i % n) : i + n;
}

// 第 t 拍这个声部要往哪走；-1 = 休止。hist 要已经包含你这一拍按的键
export function heard(f, t, hist) {
  if (f.kind === 'tape') return f.map[f.keys[t]] ?? -1;
  const r = readIndex(f, t);
  return r >= 0 && r < hist.length ? f.map[hist[r]] : -1;
}

// 关卡文本 → 可计算的结构。
// grid 字符：空格=空  .=地  a-d=踏板  A-D=有人踩着踏板才通的桥  1-4=有人踩着踏板就断的桥
// 人和标记单独给坐标：start[i]、mark[i]，i=0 是你，1.. 是回声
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
  cells.forEach(({ c }, i) => {
    const from = ch => c.charCodeAt(0) - ch.charCodeAt(0);
    if (c >= 'a' && c <= 'd') pedal[i] = 1 << from('a');
    else if (c >= 'A' && c <= 'D') bridge[i] = 1 << from('A');
    else if (c >= '1' && c <= '4') bridge[i] = 16 << from('1');
  });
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
    start: L.start.map(at),
    mark: L.mark.map(at),
    voices: L.echo.map(e => ({ ...e, map: MIRROR[e.mirror ?? 'none'] })),
  };
}

export const initial = C => ({ t: 0, pos: [...C.start], hist: [] });
export const won = (C, S) => S.pos.every((p, i) => p === C.mark[i]);

// 此刻被踩着的踏板，一种一位
export function pressed(C, pos) {
  let p = 0;
  for (const i of pos) p |= C.pedal[i];
  return p;
}

// 这一格此刻能不能走进去。桥上有人就不会收，别人也能跟着上
export function open(C, i, press, pos) {
  if (i < 0) return false;
  const b = C.bridge[i];
  if (!b) return true;
  return (b < 16 ? (press & b) !== 0 : (press & (b >> 4)) === 0) || pos.includes(i);
}

// 走一拍。返回新状态，以及每个声部这一拍的动作（给画面和声音用）
export function step(C, S, u) {
  const hist = [...S.hist, u];
  const press = pressed(C, S.pos);
  const act = S.pos.map((from, v) => {
    const f = v ? C.voices[v - 1] : null;
    const d = v ? heard(f, S.t, hist) : u;
    if (d < 0) return { d: -1, from, to: from, bump: false, src: -1 };
    const to = C.next[d][from];
    const ok = open(C, to, press, S.pos);
    return { d, from, to: ok ? to : from, bump: !ok, src: v ? readIndex(f, S.t) : S.t };
  });
  return { S: { t: S.t + 1, pos: act.map(a => a.to), hist }, act };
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

// 从第几步开始，还会被某个回声读到
export function oldest(C, t) {
  let lo = t;
  for (const f of C.voices) {
    if (f.kind === 'tape') continue;
    lo = Math.min(lo, Math.max(0, f.kind === 'crab' ? (Math.floor(t / f.delay) - 1) * f.delay : t - f.delay));
  }
  return lo;
}
// 相位：历史一样，处在小节里的位置不同，后面也不同
export function phase(C, t) {
  let p = 0;
  for (const f of C.voices)
    p =
      p * 128 +
      (f.kind === 'tape'
        ? Math.min(t, f.keys.length)
        : f.kind === 'crab'
          ? t < f.delay
            ? t
            : f.delay + (t % f.delay)
          : Math.min(t, f.delay));
  return p;
}
export function key(C, S) {
  return [phase(C, S.t), ...S.pos, S.hist.slice(oldest(C, S.t)).join('')].join(' ');
}
