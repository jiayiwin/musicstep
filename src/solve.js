// 求解器：从任意局面做广度优先，给出最短解、最短解的种数，或者确认走不通。
// 局面压成一个数（相位、站位、还会被读到的几步），几十万个局面在几百毫秒内搜完。
import { readIndex, memory, phase, pressed, travel } from './core.js';

export function solve(C, S0, { maxDepth = 60, maxStates = 3e6 } = {}) {
  const { voices, n } = C;
  const V = C.start.length;
  const pack = p => p.reduce((k, i) => k * n + i, 0);
  const goal = pack(C.mark);
  const first = pack(S0.pos);
  if (first === goal) return { len: 0, path: [], states: 1, ways: 1 };

  let t = S0.t;
  let mem = memory(C, t); // 这一层的局面都记着哪几步；每一步是五进制的一位，4 = 回声没听见
  // 节点存成几条平行数组：站位、记着的步子、从哪来、按了什么、有几条最短路通到这里
  const pos = [first];
  const tail = [mem.reduce((k, i) => k * 5 + (S0.ear[i] < 0 ? 4 : S0.ear[i]), 0)];
  const from = [-1];
  const move = [-1];
  const ways = [1];
  const idle = [0]; // 一路上有几拍谁都没动：一样短的走法，挑最少的那条，演示起来不干站着
  const seen = new Map();
  let layer = [0];
  const p = new Array(V);
  const q = new Array(V);
  const own = C.start.length === 2; // 换位只在两个人的时候有
  const S = { t, pos: p };

  while (layer.length && t - S0.t < maxDepth) {
    const next = [];
    const hits = [];
    const fresh = new Set();
    const keep = memory(C, t + 1);
    // 下一层记着的每一步：从这一层的第几位抄过来，-1 就是刚按的这一下
    const copy = keep.map(i => mem.indexOf(i));
    const reads = voices.map(f => (f.kind === 'tape' ? -1 : mem.indexOf(readIndex(f, t))));
    const digit = new Array(mem.length);
    const size = 5 ** keep.length;
    const [ph] = phase(C, t + 1);
    S.t = t;

    for (const node of layer) {
      let k = pos[node];
      for (let v = V - 1; v >= 0; v--) {
        p[v] = k % n;
        k = (k - p[v]) / n;
      }
      k = tail[node];
      for (let i = mem.length - 1; i >= 0; i--) {
        digit[i] = k % 5;
        k = (k - digit[i]) / 5;
      }
      const press = pressed(C, p);
      let cross = false; // 有人踩上了换位格
      const walk = (v, d, stride) => {
        const way = d < 0 ? 0 : travel(C, p[v], d, stride, S, press);
        if (!way || way.length < 2) return p[v];
        const end = way[way.length - 1];
        if (C.swap[end]) cross = true;
        return C.segno[end] >= 0 ? C.segno[end] : end;
      };
      for (let v = 1; v < V; v++) {
        const f = voices[v - 1];
        const d = f.kind === 'tape' ? (f.keys[t] ?? 4) : reads[v - 1] < 0 ? 4 : digit[reads[v - 1]];
        q[v] = walk(v, d === 4 ? -1 : f.map[d], f.stride ?? 1);
      }
      const crossed = cross;
      const quiet = C.hush[p[0]];
      for (let u = 0; u < 4; u++) {
        cross = crossed;
        q[0] = walk(0, u, C.stride);
        let at = q[0];
        if (own && cross) at = q[1] * n + q[0];
        else for (let v = 1; v < V; v++) at = at * n + q[v];
        let h = 0;
        for (const i of copy) h = h * 5 + (i >= 0 ? digit[i] : quiet ? 4 : u);
        const id = (ph * n ** V + at) * size + h;
        const old = seen.get(id);
        const still = idle[node] + (at === pos[node] ? 1 : 0);
        if (old !== undefined) {
          if (!fresh.has(old)) continue;
          ways[old] += ways[node];
          if (still < idle[old]) {
            idle[old] = still;
            from[old] = node;
            move[old] = u;
          }
          continue;
        }
        const me = pos.length;
        pos.push(at);
        tail.push(h);
        from.push(node);
        move.push(u);
        ways.push(ways[node]);
        idle.push(still);
        seen.set(id, me);
        fresh.add(me);
        next.push(me);
        if (at === goal) hits.push(me);
      }
    }
    t++;
    mem = keep;
    layer = next;
    if (hits.length) {
      const path = [];
      const best = hits.reduce((a, b) => (idle[b] < idle[a] ? b : a));
      for (let i = best; from[i] >= 0; i = from[i]) path.push(move[i]);
      return { len: t - S0.t, path: path.reverse(), states: pos.length, ways: hits.reduce((s, i) => s + ways[i], 0) };
    }
    if (pos.length > maxStates) return { len: -1, states: pos.length, over: true };
  }
  return { len: -1, states: pos.length, over: layer.length > 0 }; // over = 没搜完就停了，不能当作无解
}
