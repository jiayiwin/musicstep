// 求解器：从任意局面做广度优先，给出最短解、最短解的种数，或者确认走不通。
// 局面压成两个数（站位、还会被读到的历史），几十万个局面在几十毫秒内搜完。
import { readIndex, oldest, phase } from './core.js';

export function solve(C, S0, { maxDepth = 60, maxStates = 3e6 } = {}) {
  const voices = C.voices;
  const V = C.start.length;
  const n = C.n;
  const crab = voices.length === 1 && voices[0].kind === 'crab' ? voices[0] : null;
  const pack = p => {
    let k = 0;
    for (let v = 0; v < V; v++) k = k * n + p[v];
    return k;
  };
  const goal = pack(C.mark);
  const first = pack(S0.pos);
  if (first === goal) return { len: 0, path: [], states: 1, ways: 1 };

  let t = S0.t;
  let tail0 = 0;
  for (let i = oldest(C, t); i < t; i++) tail0 = tail0 * 4 + S0.hist[i];
  // 节点存成几条平行数组：站位、历史、从哪来、按了什么、有几条最短路通到这里
  const pos = [first];
  const tail = [tail0];
  const from = [-1];
  const move = [-1];
  const ways = [1];
  const seen = new Map();
  let layer = [0];
  const p = new Array(V);
  const q = new Array(V);

  while (layer.length && t - S0.t < maxDepth) {
    const next = [];
    const hits = [];
    const fresh = new Map();
    const lo = oldest(C, t + 1);
    const keep = 4 ** (t + 1 - lo);
    const ph = phase(C, t + 1);
    const reads = voices.map(f => readIndex(f, t));
    // 逆行读过的步子以后用不到了，抹成 0，等价的局面就能并到一起
    const spent = [];
    if (crab) {
      const N = crab.delay;
      const bar = Math.floor((t + 1) / N);
      if (bar >= 1) for (let j = 0; j < (t + 1) % N; j++) spent.push(4 ** (t - (bar * N - 1 - j)));
    }

    for (const node of layer) {
      let k = pos[node];
      let press = 0;
      for (let v = V - 1; v >= 0; v--) {
        p[v] = k % n;
        k = Math.floor(k / n);
        press |= C.pedal[p[v]];
      }
      for (let u = 0; u < 4; u++) {
        for (let v = 0; v < V; v++) {
          let d = u;
          if (v) {
            const f = voices[v - 1];
            const r = reads[v - 1];
            if (f.kind === 'tape') d = f.map[f.keys[t]] ?? -1;
            else d = r < 0 ? -1 : f.map[r === t ? u : Math.floor(tail[node] / 4 ** (t - 1 - r)) % 4];
          }
          const to = d < 0 ? -1 : C.next[d][p[v]];
          const b = to < 0 ? 0 : C.bridge[to];
          const ok = to >= 0 && (!b || (b < 16 ? (press & b) !== 0 : (press & (b >> 4)) === 0) || p.includes(to));
          q[v] = ok ? to : p[v];
        }
        let h = (tail[node] * 4 + u) % keep;
        for (const e of spent) h -= (Math.floor(h / e) % 4) * e;
        const at = pack(q);
        const id = `${ph} ${at} ${t + 1 - lo} ${h}`;
        const old = seen.get(id);
        if (old !== undefined) {
          if (fresh.has(id)) ways[old] += ways[node];
          continue;
        }
        const me = pos.length;
        pos.push(at);
        tail.push(h);
        from.push(node);
        move.push(u);
        ways.push(ways[node]);
        seen.set(id, me);
        fresh.set(id, me);
        next.push(me);
        if (at === goal) hits.push(me);
      }
    }
    t++;
    layer = next;
    if (hits.length) {
      const path = [];
      for (let i = hits[0]; from[i] >= 0; i = from[i]) path.push(move[i]);
      return { len: t - S0.t, path: path.reverse(), states: pos.length, ways: hits.reduce((s, i) => s + ways[i], 0) };
    }
    if (pos.length > maxStates) return { len: -1, states: pos.length, over: true };
  }
  return { len: -1, states: pos.length, over: layer.length > 0 }; // over = 没搜完就停了，不能当作无解
}
