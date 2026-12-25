// 出题炉：任何听法、任何记号的小关都能翻。先把「回声记着什么」压成一张状态表，再把一定大小以内的棋盘挨个走完；
// 每个开局只搜一次，就得到「到任何一对标记」的最短解。只留唯一解、没有多余格子、每个元件都用得上的。
//
//   node tools/forge.mjs --echo='[{"kind":"slow","delay":1}]' --n=4-7 [选项] --out=x.json
//     --pal=aA_     放哪些元件，写法同 levels.js 的 grid；> 代表四个方向都试；@ 和 x 之类写几个放几个
//     --mode=shared|rooms  一块盘，还是两间不相通的屋子       --same=0|1   两人不同起点 / 同起点（不写=都要）
//     --goal=swap|home|send  两人互换 / 你回到原地 / 它回到原地     --sym=1   只要对称的棋盘
//     --min --max 步数   --slack=0 允许几格没人踩过   --ways=1   --secs=50 --jobs=12 --keep=40
//     --fix='["...", ...]' 棋盘定死，只找起点和标记（元件也照写好的来）
//   node tools/forge.mjs --show=x.json [--class=正则] [--top=5] [--skip=0]     看结果
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { readFileSync, writeFileSync } from 'node:fs';
import { DIRS, MIRROR, compile, initial, heard, memory, phase, step, trace } from '../src/core.js';
import { solve } from '../src/solve.js';
import { shapes } from './atlas.mjs';
import { draw } from './metrics.mjs';

const GATES = { o: [2, 0], e: [2, 1], p: [3, 0], q: [3, 1], r: [3, 2] };
const STAND = c => !/[A-D1-4oepqr@x~]/.test(c); // 起点、标记不放在会断、会跑的格子上
const SYM = [
  ([x, y]) => [x, y],
  ([x, y]) => [-x, y],
  ([x, y]) => [x, -y],
  ([x, y]) => [-x, -y],
  ([x, y]) => [-y, x],
  ([x, y]) => [y, -x],
  ([x, y]) => [y, x],
  ([x, y]) => [-y, -x],
];
const norm = c => {
  const mx = Math.min(...c.map(p => p[0]));
  const my = Math.min(...c.map(p => p[1]));
  return c.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
};
// 哪几种翻转不改变规则：上下反的只许翻不许转，转四分之一圈的只许转不许翻
export const groupOf = echo => {
  const m = new Set(echo.map(f => f.mirror ?? 'none'));
  if (m.has('turn')) return m.has('v') ? [0, 3] : [0, 3, 4, 5];
  return m.has('v') ? [0, 1, 2, 3] : [0, 1, 2, 3, 4, 5, 6, 7];
};
const canonical = (c, group) => {
  const me = c.join(';');
  return group.every(i => norm(c.map(SYM[i])).join(';') >= me);
};
const symmetric = (cells, typ, group) => {
  const me = cells
    .map((c, i) => c + typ[i])
    .sort()
    .join(' ');
  return group.slice(1).some(i => {
    const c = cells.map(SYM[i]);
    const mx = Math.min(...c.map(p => p[0]));
    const my = Math.min(...c.map(p => p[1]));
    return (
      c
        .map(([x, y], j) => `${x - mx},${y - my}` + typ[j])
        .sort()
        .join(' ') === me
    );
  });
};

// 状态表：回声记着哪几步、处在第几拍。next[态*5+键]（键 4 = 没听见），say[态][第几个回声] = 它这一拍往哪走
export function automaton(echo, round = 1) {
  const C = { round, voices: echo.map(f => ({ ...f, map: MIRROR[f.mirror ?? 'none'] })) };
  const id = new Map();
  const list = [];
  const add = (t, ear) => {
    const k = phase(C, t)[0] + ' ' + memory(C, t).map(i => ear[i]);
    if (!id.has(k)) {
      id.set(k, list.length);
      list.push({ t, ear });
    }
    return id.get(k);
  };
  add(0, []);
  const next = [];
  const say = [];
  const beat = [];
  for (let i = 0; i < list.length; i++) {
    const { t, ear } = list[i];
    beat.push(t % round);
    C.voices.forEach(f => say.push(heard(f, t, ear)));
    for (let s = 0; s < 5; s++) next.push(add(t + 1, [...ear, s < 4 ? s : -1]));
  }
  return { T: list.length, next: Int32Array.from(next), say: Int8Array.from(say), beat: Uint8Array.from(beat) };
}

export function makeKernel(echo, round, stride = 1) {
  const V = echo.length + 1;
  const W = V - 1;
  const { T, next: nm, say, beat } = automaton(echo, round);
  const strides = [stride, ...echo.map(f => f.stride ?? 1)];
  let cap = 0;
  let dist;
  let ways;
  let par;
  let mv;
  let q;
  let used = 0;
  let N = 0;
  const p = new Int32Array(V);
  const r = new Int32Array(V);
  return {
    V,
    T,
    // B = { n, next, ped, bri, gate:[周期,第几拍]|0, hush, slide, segno, swap }，全是定长数组
    run(B, start, maxDepth) {
      const { n, next, ped, bri, gp, gk, hush, slide, segno, swap, special } = B;
      N = n ** V * T;
      if (N > cap) {
        cap = N;
        dist = new Int16Array(N).fill(-1);
        ways = new Uint32Array(N);
        par = new Int32Array(N);
        mv = new Uint8Array(N);
        q = new Int32Array(N);
      } else for (let i = 0; i < used; i++) dist[q[i]] = -1;
      let s0 = 0;
      for (let v = 0; v < V; v++) s0 = s0 * n + start[v];
      s0 *= T;
      let h = 0;
      let t = 0;
      dist[s0] = 0;
      ways[s0] = 1;
      par[s0] = -1;
      q[t++] = s0;
      let press = 0;
      let bt = 0;
      const can = to => {
        if (to < 0) return false;
        const b = bri[to];
        const g = gp[to];
        if (!b && !g) return true;
        if (g ? bt % g === gk[to] : b < 16 ? press & b : !(press & (b >> 4))) return true;
        for (let w = 0; w < V; w++) if (p[w] === to) return true;
        return false;
      };
      let cross = false;
      const walk = (v, d) => {
        let at = p[v];
        for (let k = strides[v]; k > 0; k--) {
          let to = next[d * n + at];
          if (!can(to)) break;
          at = to;
          if (!special) continue;
          while (slide[at]) {
            to = next[d * n + at];
            if (!can(to)) break;
            at = to;
          }
          if (segno[at] >= 0) break;
        }
        if (at === p[v]) return at;
        if (special) {
          if (swap[at]) cross = true;
          if (segno[at] >= 0) return segno[at];
        }
        return at;
      };
      while (h < t) {
        const s = q[h++];
        const d0 = dist[s];
        if (d0 >= maxDepth) break;
        const m = s % T;
        let k = (s - m) / T;
        press = 0;
        for (let v = V - 1; v >= 0; v--) {
          p[v] = k % n;
          k = (k / n) | 0;
          press |= ped[p[v]];
        }
        bt = beat[m];
        cross = false;
        for (let v = 1; v < V; v++) {
          const d = say[m * W + v - 1];
          r[v] = d < 0 ? p[v] : walk(v, d);
        }
        const crossed = cross;
        const mute = hush[p[0]];
        for (let u = 0; u < 4; u++) {
          cross = crossed;
          let np = walk(0, u);
          if (cross) np = r[1] * n + np;
          else for (let v = 1; v < V; v++) np = np * n + r[v];
          const x = np * T + nm[m * 5 + (mute ? 4 : u)];
          if (dist[x] < 0) {
            dist[x] = d0 + 1;
            ways[x] = ways[s];
            par[x] = s;
            mv[x] = u;
            q[t++] = x;
          } else if (dist[x] === d0 + 1) ways[x] += ways[s];
        }
      }
      used = t;
    },
    // 每一组站位的最短：[步数, 种数, 状态]
    goals(n) {
      const M = n ** V;
      const best = new Int16Array(M).fill(-1);
      const w = new Uint32Array(M);
      const at = new Int32Array(M);
      for (let i = 0; i < used; i++) {
        const x = q[i];
        const mp = (x / T) | 0;
        const d = dist[x];
        if (best[mp] < 0) {
          best[mp] = d;
          w[mp] = ways[x];
          at[mp] = x;
        } else if (best[mp] === d) w[mp] += ways[x];
      }
      return { best, w, at };
    },
    path(x) {
      const o = [];
      while (par[x] >= 0) {
        o.push(mv[x]);
        x = par[x];
      }
      return o.reverse();
    },
  };
}
export function boardOf(cells, typ) {
  const n = cells.length;
  const id = new Map(cells.map((c, i) => [c.join(), i]));
  const next = new Int8Array(4 * n).fill(-1);
  const bow = typ.map(c => '^>v<'.indexOf(c));
  cells.forEach(([x, y], i) =>
    DIRS.forEach(([dx, dy], d) => {
      const to = id.get([x + dx, y + dy].join()) ?? -1;
      const back = (d + 2) % 4;
      next[d * n + i] = to < 0 || bow[i] === back || bow[to] === back ? -1 : to;
    }),
  );
  const arr = f => Int32Array.from(typ, f);
  const pair = typ.flatMap((c, i) => (c === '@' ? [i] : []));
  return {
    n,
    next,
    ped: arr(c => (/[a-d]/.test(c) ? 1 << (c.charCodeAt(0) - 97) : 0)),
    bri: arr(c => (/[A-D]/.test(c) ? 1 << (c.charCodeAt(0) - 65) : /[1-4]/.test(c) ? 16 << (c - 1) : 0)),
    gp: arr(c => GATES[c]?.[0] ?? 0),
    gk: arr(c => GATES[c]?.[1] ?? 0),
    hush: arr(c => +(c === '_')),
    slide: arr(c => +(c === '~')),
    swap: arr(c => +(c === 'x')),
    segno: arr((c, i) => (c === '@' ? pair.find(j => j !== i) : -1)),
    special: typ.some(c => '~x@'.includes(c)),
  };
}
const roundOf = pal => [...pal].reduce((m, c) => (GATES[c] && m % GATES[c][0] ? m * GATES[c][0] : m), 1);
function* placements(n, pal) {
  // 把元件放进 n 格里，同种元件不分先后；> 四个方向都试
  const typ = Array(n).fill('.');
  const list = [...pal].sort();
  function* go(k, from) {
    if (k === list.length) {
      yield typ;
      return;
    }
    for (let i = k && list[k] === list[k - 1] ? from : 0; i < n; i++)
      if (typ[i] === '.')
        for (const c of list[k] === '>' ? '^>v<' : list[k]) {
          typ[i] = c;
          yield* go(k + 1, i + 1);
          typ[i] = '.';
        }
  }
  yield* go(0, 0);
}
export function toLevel(cells, typ, echo, start, mark) {
  const w = Math.max(...cells.map(c => c[0])) + 1;
  const h = Math.max(...cells.map(c => c[1])) + 1;
  const g = Array.from({ length: h }, () => Array(w).fill(' '));
  cells.forEach(([x, y], i) => (g[y][x] = typ[i]));
  return { grid: g.map(r => r.join('')), echo, start: start.map(i => cells[i]), mark: mark.map(i => cells[i]) };
}
// 沿解走一遍，数出每种「妙处」各用了几回
export function profile(L, path) {
  const C = compile(L);
  const beats = trace(C, path);
  const lead = beats.map(b => b.act[0]);
  const f = { 铺: 0, 挡: 0, 你撑: 0, 它撑: 0, 滑: 0, 跳: 0, 换: 0, 瞒: 0, 抢拍: 0, 骑: 0 };
  const seen = new Set(C.start);
  const used = new Set(); // 真正起过作用的元件
  let still = 0;
  beats.forEach((b, t) => {
    if (b.act.every(a => a.way.length < 2)) still++;
    if (C.hush[b.before.pos[0]]) {
      used.add(b.before.pos[0]);
      if (C.voices.some(v => v.kind === 'tape' || [0, 1, 2, 3].some(k => k >= 0))) f.瞒++;
    }
    b.act.forEach((a, v) => {
      a.way.forEach(i => seen.add(i));
      if (a.d < 0) return;
      if (v && lead[a.src]) {
        if (lead[a.src].bump && !a.bump) f.铺++;
        if (!lead[a.src].bump && a.bump) f.挡++;
      }
      for (const i of a.way.slice(1)) {
        const br = C.bridge[i];
        if (br && br < 16)
          b.before.pos.forEach((p, w) => {
            if (C.pedal[p] & br) {
              used.add(p);
              if (w !== v) v ? f.你撑++ : f.它撑++;
            }
          });
        if (br || C.gate[i]) used.add(i);
        if (C.gate[i]) f.抢拍++;
        if ((br || C.gate[i]) && b.before.pos.some((p, w) => w !== v && p === i)) f.骑++;
        if (C.slide[i]) {
          used.add(i);
          if (a.way.at(-1) !== i) f.滑++;
        }
        if (C.segno[i] >= 0) {
          used.add(i);
          f.跳++;
        }
        if (C.swap[i]) used.add(i);
        if (C.bow[i] >= 0) used.add(i);
      }
    });
    if (b.act[0].swap) f.换++;
  });
  return { f, still, unused: C.n - seen.size, idle: C.cells.filter((q, i) => /[^.a-d1-4]/.test(q.c) && !used.has(i)).length };
}
const small = (a, b) => a.n - b.n || a.len - b.len;
const worth = o => o.len / Math.sqrt(o.n);
const deep = (a, b) => worth(b) - worth(a);
const order = k => (k[0] === '小' ? small : deep);
const GOAL = {
  swap: (s, m) =>
    s.length === 2
      ? m[0] === s[1] && m[1] === s[0] && s[0] !== s[1]
      : new Set(s).size === s.length && m.every((p, i) => p !== s[i] && s.includes(p)),
  home: (s, m) => m[0] === s[0],
  send: (s, m) => m[1] === s[1],
};

function work(A) {
  const V = A.echo.length + 1;
  const K = makeKernel(A.echo, roundOf(A.fix ? A.fix.join('') : A.pal));
  const end = Date.now() + A.secs * 1000;
  const best = new Map();
  const sum = { boards: 0, runs: 0, kept: 0, cut: 0 };
  const push = (key, o) => {
    let a = best.get(key);
    if (!a) best.set(key, (a = []));
    a.push(o);
    if (a.length > A.keep * 4) {
      a.sort(order(key));
      a.length = A.keep;
    }
  };
  const board = (cells, room, fixed) => {
    const n = cells.length;
    for (const typ of fixed ? [fixed] : placements(n, A.pal)) {
      const B = boardOf(cells, typ);
      let self = false; // 踏板挨着同色的桥 = 自己给自己开门
      if (!fixed)
        for (let i = 0; i < n && !self; i++)
          if (B.ped[i]) for (let d = 0; d < 4; d++) if (B.next[d * n + i] >= 0 && B.bri[B.next[d * n + i]] === B.ped[i]) self = true;
      if (self || (A.sym && !symmetric(cells, typ, A.group))) continue;
      sum.boards++;
      const starts = [];
      const rec = s => {
        if (s.length === V) {
          starts.push(s);
          return;
        }
        for (let i = 0; i < n; i++) {
          if (
            !STAND(typ[i]) ||
            (room && room[i] !== s.length) ||
            (s.length && A.same === 1 && i !== s[0]) ||
            (s.length && A.same === 0 && s.includes(i))
          )
            continue;
          rec([...s, i]);
        }
      };
      rec([]);
      for (const start of starts) {
        if (Date.now() > end) {
          sum.cut = 1;
          return;
        }
        K.run(B, start, A.max);
        sum.runs++;
        const { best: len, w, at } = K.goals(n);
        for (let mp = 0; mp < len.length; mp++) {
          if (len[mp] < A.min || w[mp] > A.ways) continue;
          let k = mp;
          const mark = Array(V);
          for (let v = V - 1; v >= 0; v--) {
            mark[v] = k % n;
            k = (k / n) | 0;
          }
          if (mark.some(i => !STAND(typ[i])) || new Set(mark).size < V || (A.goal && !GOAL[A.goal](start, mark))) continue;
          const path = K.path(at[mp]);
          const L = toLevel(cells, typ, A.echo, start, mark);
          const { f, still, unused, idle } = profile(L, path);
          if (unused > A.slack || still > 1 || idle) continue;
          sum.kept++;
          const o = { n, len: len[mp], ways: w[mp], path: path.map(u => 'URDL'[u]).join(''), f, L };
          const cls = Object.entries(f)
            .filter(([, q]) => q)
            .map(([k, q]) => k + Math.min(q, 4))
            .join('');
          push('小 ' + cls, o);
          push('深 ' + cls, o);
        }
      }
    }
  };
  for (const job of A.jobs) {
    if (sum.cut) break;
    if (A.fix) {
      const cells = [];
      const typ = [];
      A.fix.forEach((row, y) => [...row].forEach((c, x) => c !== ' ' && (cells.push([x, y]), typ.push(c))));
      board(cells, null, typ);
      break;
    }
    if (job.length === 1) {
      board(job[0], null);
      continue;
    }
    const [a, b] = job;
    const w = Math.max(...a.map(c => c[0])) + 2;
    const cells = [...a, ...b.map(([x, y]) => [x + w, y])];
    board(
      cells,
      cells.map((_, i) => (i < a.length ? 0 : 1)),
    );
  }
  // 每个元件都得有用：把它换成平地、或者挖掉，最短步数或种数总得有一样变了
  const keep = (key, a) => {
    const out = [];
    for (const o of a.sort(order(key))) {
      if (out.length >= A.keep) break;
      if (essential(o)) out.push(o);
    }
    return out;
  };
  return { best: [...best].map(([k, a]) => [k, keep(k, a)]).filter(([, a]) => a.length), ...sum };
}
function essential(o) {
  const { L } = o;
  for (let y = 0; y < L.grid.length; y++)
    for (let x = 0; x < L.grid[y].length; x++) {
      const c = L.grid[y][x];
      if (c === ' ' || c === '.' || /[a-d@]/.test(c)) continue;
      const grid = L.grid.map((r, j) => (j === y ? r.slice(0, x) + '.' + r.slice(x + 1) : r));
      const C = compile({ ...L, grid });
      const r = solve(C, initial(C), { maxDepth: o.len, maxStates: 2e5 });
      if (r.len === o.len && r.path.map(u => 'URDL'[u]).join('') === o.path) return false;
    }
  return true;
}

if (!isMainThread) {
  if (workerData?.forge) parentPort.postMessage(work(workerData));
} else if (process.argv[1].endsWith('forge.mjs')) {
  const A = Object.fromEntries(
    process.argv.slice(2).map(s => {
      const [k, ...v] = s.replace(/^--/, '').split('=');
      return [k, v.join('=')];
    }),
  );
  if (process.argv.length < 3 || 'help' in A) {
    console.log(readFileSync(process.argv[1], 'utf8').split('\nimport')[0].replace(/^\/\/ ?/gm, ''));
  } else if (A.show) {
    const J = JSON.parse(readFileSync(A.show, 'utf8'));
    const re = new RegExp(A.class ?? '.');
    for (const [k, a] of Object.entries(J))
      if (re.test(k)) {
        console.log(`\n### ${k}（${a.length}）`);
        for (const o of a.slice(+(A.skip ?? 0), +(A.skip ?? 0) + +(A.top ?? 3)))
          console.log(`${o.n} 格 ${o.len} 步 ${o.path}\n${draw(o.L)}\n${JSON.stringify(o.L)}`);
      }
  } else {
    const echo = JSON.parse(A.echo ?? '[{"kind":"canon","delay":1}]');
    const [lo, hi = lo] = (A.n ?? '4-7').split('-').map(Number);
    const jobs = +(A.jobs ?? 12);
    const S = shapes(A.fix ? 1 : hi);
    const group = groupOf(echo);
    const room = +(A.room ?? 5);
    const list = A.fix ? [[]] : [];
    const t0 = Date.now();
    if (!A.fix)
      if ((A.mode ?? 'shared') === 'shared') {
        for (let n = lo; n <= hi; n++) for (const c of S[n]) if (canonical(c, group)) list.push([c]);
      } else
        for (let n = lo; n <= hi; n++)
          for (let a = 1; a < n; a++)
            if (a <= room && n - a <= room)
              for (const x of S[a]) if (canonical(x, group)) for (const y of S[n - a]) list.push([x, y]);
    const num = (k, d) => +(A[k] ?? d);
    const opt = {
      forge: true,
      echo,
      group,
      pal: A.pal ?? '',
      fix: A.fix ? JSON.parse(A.fix) : null,
      same: A.same === undefined ? 2 : +A.same,
      goal: A.goal,
      sym: num('sym', 0),
      secs: num('secs', 50),
      min: num('min', 3),
      max: num('max', 16),
      ways: num('ways', 1),
      slack: num('slack', 0),
      keep: num('keep', 40),
    };
    const parts = Array.from({ length: Math.min(jobs, list.length) }, () => []);
    list.forEach((w, i) => parts[i % parts.length].push(w));
    const out = new Map();
    const sum = { boards: 0, runs: 0, kept: 0, cut: 0 };
    await Promise.all(
      parts.map(
        p =>
          new Promise((ok, no) => {
            const w = new Worker(new URL(import.meta.url), { workerData: { ...opt, jobs: p } });
            w.on('message', m => {
              for (const [k, a] of m.best) out.set(k, [...(out.get(k) ?? []), ...a]);
              for (const k in sum) sum[k] += m[k];
              ok();
            });
            w.on('error', no);
          }),
      ),
    );
    const res = Object.fromEntries([...out].sort().map(([k, a]) => [k, a.sort(order(k)).slice(0, opt.keep)]));
    if (A.out) writeFileSync(A.out, JSON.stringify(res));
    console.log(
      `${A.mode ?? 'shared'} ${lo}-${hi} 格 ${opt.pal} ${JSON.stringify(echo)}：形状 ${list.length}，棋盘 ${sum.boards}，开局 ${sum.runs}，合格 ${sum.kept}，${((Date.now() - t0) / 1000).toFixed(1)} 秒${sum.cut ? `，有 ${sum.cut} 份没跑完` : '，全部翻完'}`,
    );
    for (const [k, a] of Object.entries(res).filter(([k]) => k[0] === '深'))
      console.log(k.slice(2).padEnd(30), String(a.length).padStart(3), `最深 ${a[0].n} 格 ${a[0].len} 步`, a[0].path);
  }
}
