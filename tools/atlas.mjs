// 小关图鉴：把一定大小以内的棋盘全部翻一遍。每个开局只搜一次，就得到「到任何一对标记」的最短解；
// 只留唯一解、没有多余格子的，再按「用到了什么」分类，每类留最小的和最深的。出题不靠运气，靠翻完。
//
//   node tools/atlas.mjs --echo='[{"kind":"canon","delay":1}]' --n=4-7 [选项] --out=x.json
//     --mode=shared|rooms   一块盘，还是两间不相通的屋子      --pal=aA   放哪些元件（a 踏板 A 桥 1 反桥，可重复）
//     --same=0|1            两人不同起点 / 同起点（不写=都要） --need=1   只要「普通影子过不了」的（必须用到撞墙被听见）
//     --old=1               只要「换成普通卡农就更长或无解」的 --solo=1   赋格：去掉任何一个回声步数都会变
//     --goal=swap|home|send  只要目标能用一句话说清的：两人互换 / 你回到原地 / 它回到原地
//     --sym=1               只要棋盘（连元件一起）左右、上下、旋转或斜着对称的
//     --min --max 步数范围   --slack=0 允许几个用不上的格子    --ways=1   最短解种数上限   --secs=50 --jobs=12 --keep=30
//   node tools/atlas.mjs --show=x.json [--class=正则] [--top=5]     看结果
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { readFileSync, writeFileSync } from 'node:fs';
import { MIRROR, DIRS } from '../src/core.js';
import { draw } from './metrics.mjs';

// ---------- 固定朝向的连通形状 ----------
const norm = c => {
  const mx = Math.min(...c.map(p => p[0]));
  const my = Math.min(...c.map(p => p[1]));
  return c.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
};
export function shapes(max) {
  const by = [new Map(), new Map([['0,0', [[0, 0]]]])];
  for (let n = 2; n <= max; n++) {
    const m = new Map();
    for (const c of by[n - 1].values()) {
      const has = new Set(c.map(String));
      for (const [x, y] of c)
        for (const [dx, dy] of DIRS) {
          const q = [x + dx, y + dy];
          if (has.has(String(q))) continue;
          const s = norm([...c, q]);
          m.set(s.join(';'), s);
        }
    }
    by.push(m);
  }
  return by.map(m => [...m.values()]);
}
const SYM = [
  ([x, y]) => [x, y],
  ([x, y]) => [-x, y],
  ([x, y]) => [x, -y],
  ([x, y]) => [-x, -y],
  ([x, y]) => [y, x],
  ([x, y]) => [-y, x],
  ([x, y]) => [y, -x],
  ([x, y]) => [-y, -x],
];
export const canonical = (c, k) => {
  const me = c.join(';');
  for (let i = 1; i < k; i++) if (norm(c.map(SYM[i])).join(';') < me) return false;
  return true;
};

// ---------- 搜索核 ----------
// typ：0 地  1 踏板  2 桥  3 反桥（只用一种颜色，够枚举用）。历史是五进制的，4 = 休止。
// ghost = 普通影子：你撞墙的那一拍，记下来的是休止
export function makeKernel(voices, ghost = false) {
  const V = voices.length + 1;
  const crab = voices[0]?.kind === 'crab';
  const D = Math.max(1, ...voices.map(f => f.delay));
  const T = 5 ** D * (crab ? D : 1);
  const P5 = Array.from({ length: D + 1 }, (_, i) => 5 ** i);
  const maps = voices.map(f => [...MIRROR[f.mirror ?? 'none'], 4]);
  const rev = crab
    ? Uint16Array.from({ length: P5[D] }, (_, c) => {
        let r = 0;
        for (let i = 0; i < D; i++) {
          r = r * 5 + (c % 5);
          c = Math.floor(c / 5);
        }
        return r;
      })
    : null;
  let cap = 0;
  let dist;
  let ways;
  let par;
  let mv;
  let q;
  const need = N => {
    if (N <= cap) return;
    cap = N;
    dist = new Int16Array(N);
    ways = new Uint32Array(N);
    par = new Int32Array(N);
    mv = new Uint8Array(N);
    q = new Int32Array(N);
  };
  const none = P5[D] - 1; // 全是「还没有」
  return {
    V,
    T,
    run(n, next, typ, start, maxDepth) {
      const PN = n ** V;
      const N = PN * T;
      need(N);
      dist.fill(-1, 0, N);
      let bridges = false;
      let pedals = false;
      for (let i = 0; i < n; i++) {
        if (typ[i] >= 2) bridges = true;
        if (typ[i] === 1) pedals = true;
      }
      let sp = 0;
      for (let v = 0; v < V; v++) sp = sp * n + start[v];
      const s0 = sp * T + (crab ? none * D : none);
      const p = new Int32Array(V);
      const sym = new Int32Array(V);
      let h = 0;
      let t = 0;
      dist[s0] = 0;
      ways[s0] = 1;
      par[s0] = -1;
      q[t++] = s0;
      while (h < t) {
        const s = q[h++];
        const d0 = dist[s];
        if (d0 >= maxDepth) break;
        let tail = s % T;
        let k = (s - tail) / T;
        let ph = 0;
        for (let v = V - 1; v >= 0; v--) {
          p[v] = k % n;
          k = (k / n) | 0;
        }
        if (crab) {
          ph = tail % D;
          tail = (tail - ph) / D;
        }
        let press = false;
        if (pedals) for (let v = 0; v < V; v++) if (typ[p[v]] === 1) press = true;
        const can = to => {
          if (to < 0) return false;
          if (!bridges || typ[to] < 2 || (typ[to] === 2) === press) return true;
          for (let w = 0; w < V; w++) if (p[w] === to) return true;
          return false;
        };
        for (let u = 0; u < 4; u++) {
          const mine = next[u * n + p[0]];
          const moved = can(mine);
          const rec = ghost && !moved ? 4 : u;
          let nt;
          if (crab) {
            const place = P5[D - 1 - ph];
            const old = Math.floor(tail / place) % 5;
            sym[1] = maps[0][old];
            nt = tail + (rec - old) * place;
            nt = ph + 1 === D ? rev[nt] * D : nt * D + ph + 1;
          } else {
            for (let v = 1; v < V; v++) sym[v] = maps[v - 1][Math.floor(tail / P5[voices[v - 1].delay - 1]) % 5];
            nt = (tail % P5[D - 1]) * 5 + rec;
          }
          let np = moved ? mine : p[0];
          for (let v = 1; v < V; v++) {
            const to = sym[v] === 4 ? -1 : next[sym[v] * n + p[v]];
            np = np * n + (can(to) ? to : p[v]);
          }
          const x = np * T + nt;
          if (dist[x] < 0) {
            dist[x] = d0 + 1;
            ways[x] = ways[s];
            par[x] = s;
            mv[x] = u;
            q[t++] = x;
          } else if (dist[x] === d0 + 1) ways[x] += ways[s];
        }
      }
    },
    path(x) {
      const o = [];
      while (par[x] >= 0) {
        o.push(mv[x]);
        x = par[x];
      }
      return o.reverse();
    },
    // 到一组标记的最短：在所有历史里取最小
    goal(mp) {
      let best = 1e9;
      let w = 0;
      let at = -1;
      for (let i = mp * T, e = i + T; i < e; i++) {
        const d = dist[i];
        if (d < 0) continue;
        if (d < best) {
          best = d;
          w = ways[i];
          at = i;
        } else if (d === best) w += ways[i];
      }
      return at < 0 ? null : { len: best, ways: w, at };
    },
  };
}
// 沿解走一遍，数出每一拍是什么关系。K = 你撞墙而它走通；S = 你走通而它撞墙；ha/hb = 你撑桥它过 / 它撑桥你过；kb = 你敲不开的桥它敲开了
export function profile(voices, n, next, typ, start, path) {
  const V = voices.length + 1;
  const maps = voices.map(f => MIRROR[f.mirror ?? 'none']);
  const p = [...start];
  const seen = new Uint8Array(n);
  const out = { K: 0, S: 0, ha: 0, hb: 0, kb: 0, still: 0 };
  const lead = [];
  p.forEach(i => {
    seen[i] = 1;
  });
  path.forEach((u, t) => {
    const who = p.map(i => typ[i] === 1);
    const press = who.some(Boolean);
    const q = [...p];
    let any = false;
    for (let v = 0; v < V; v++) {
      let d = u;
      let src = t;
      if (v) {
        const f = voices[v - 1];
        src =
          f.kind === 'crab' ? (t >= f.delay ? Math.floor(t / f.delay) * f.delay - 1 - (t % f.delay) : -1) : t - f.delay;
        if (src < 0) continue;
        d = maps[v - 1][path[src]];
      }
      let to = next[d * n + p[v]];
      if (to >= 0 && typ[to] >= 2 && (typ[to] === 2) !== press && !p.includes(to)) to = -1;
      const bump = to < 0;
      if (!v) lead.push(bump);
      else {
        if (lead[src] && !bump) {
          out.K++;
          if (typ[to] >= 2) out.kb++;
        }
        if (!lead[src] && bump) out.S++;
      }
      if (!bump) {
        if (typ[to] === 2)
          who.forEach((w, i) => {
            if (w && i !== v) v ? out.ha++ : out.hb++;
          });
        q[v] = to;
        seen[to] = 1;
        any = true;
      }
    }
    if (!any) out.still++;
    for (let v = 0; v < V; v++) p[v] = q[v];
  });
  out.unused = n - seen.reduce((a, b) => a + b, 0);
  return out;
}
export const nextOf = cells => {
  const id = new Map(cells.map((c, i) => [c.join(), i]));
  const n = cells.length;
  const a = new Int8Array(4 * n).fill(-1);
  cells.forEach(([x, y], i) =>
    DIRS.forEach(([dx, dy], d) => {
      a[d * n + i] = id.get([x + dx, y + dy].join()) ?? -1;
    }),
  );
  return a;
};
const PAL = { a: 1, A: 2, 1: 3 };
function* placements(n, pal) {
  // 把元件放进 n 格里，同种元件不分先后
  const typ = new Uint8Array(n);
  const list = [...pal].map(c => PAL[c]);
  function* go(k, from) {
    if (k === list.length) {
      yield typ;
      return;
    }
    for (let i = k && list[k] === list[k - 1] ? from : 0; i < n; i++)
      if (!typ[i]) {
        typ[i] = list[k];
        yield* go(k + 1, i + 1);
        typ[i] = 0;
      }
  }
  yield* go(0, 0);
}
export function toLevel(cells, typ, voices, start, mark) {
  const w = Math.max(...cells.map(c => c[0])) + 1;
  const h = Math.max(...cells.map(c => c[1])) + 1;
  const g = Array.from({ length: h }, () => Array(w).fill(' '));
  cells.forEach(([x, y], i) => {
    g[y][x] = '.aA1'[typ[i]];
  });
  return { grid: g.map(r => r.join('')), echo: voices, start: start.map(i => cells[i]), mark: mark.map(i => cells[i]) };
}
const small = (a, b) => a.n - b.n || a.unused - b.unused || a.len - b.len;
const worth = o => (o.len - o.unused * 2) / Math.sqrt(o.n);
const deep = (a, b) => worth(b) - worth(a);
const order = k => (k[0] === '小' ? small : deep);

const symmetric = (cells, typ) => {
  const me = cells
    .map((c, i) => `${c}:${typ[i]}`)
    .sort()
    .join(' ');
  return SYM.slice(1).some(f => {
    const c = cells.map(f);
    const mx = Math.min(...c.map(p => p[0]));
    const my = Math.min(...c.map(p => p[1]));
    return (
      c
        .map(([x, y], i) => `${x - mx},${y - my}:${typ[i]}`)
        .sort()
        .join(' ') === me
    );
  });
};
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
  const K = makeKernel(A.echo);
  const G = A.need ? makeKernel(A.echo, true) : null;
  const end = Date.now() + A.secs * 1000;
  const best = new Map();
  const sum = { boards: 0, runs: 0, kept: 0, cut: 0 };
  const plain =
    A.old && (A.echo[0].mirror || A.echo[0].kind === 'crab')
      ? makeKernel([{ kind: 'canon', delay: A.echo[0].delay }])
      : null;
  const less = A.solo && V > 2 ? A.echo.map((_, k) => makeKernel(A.echo.filter((_, i) => i !== k))) : [];
  const push = (key, o) => {
    let a = best.get(key);
    if (!a) best.set(key, (a = []));
    a.push(o);
    if (a.length > A.keep * 4) {
      a.sort(order(key));
      a.length = A.keep;
    }
  };
  const board = (cells, room) => {
    // room[i] = 这一格在第几间屋
    const n = cells.length;
    const next = nextOf(cells);
    const all = n ** V;
    for (const typ of placements(n, A.pal)) {
      if (A.pal) {
        let self = false;
        for (let i = 0; i < n && !self; i++)
          if (typ[i] === 1)
            for (let d = 0; d < 4; d++) if (next[d * n + i] >= 0 && typ[next[d * n + i]] === 2) self = true;
        if (self) continue;
      } // 踏板挨着桥 = 自己给自己开门
      if (A.sym && !symmetric(cells, typ)) continue;
      sum.boards++;
      const starts = [];
      const rec = s => {
        if (s.length === V) {
          starts.push(s);
          return;
        }
        for (let i = 0; i < n; i++) {
          if (
            typ[i] >= 2 ||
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
        K.run(n, next, typ, start, A.depth);
        sum.runs++;
        let more = false;
        for (let mp = 0; mp < all; mp++) {
          let k = mp;
          const mark = Array(V);
          for (let v = V - 1; v >= 0; v--) {
            mark[v] = k % n;
            k = (k / n) | 0;
          }
          if (mark.some(i => typ[i] >= 2) || new Set(mark).size < V || (A.goal && !GOAL[A.goal](start, mark))) continue;
          const g = K.goal(mp);
          if (!g || g.ways > A.ways || g.len < A.min || g.len > A.max) continue;
          const path = K.path(g.at);
          const f = profile(A.echo, n, next, typ, start, path);
          if (f.unused > A.slack || f.still > 1) continue;
          if (!more) {
            more = true;
            G?.run(n, next, typ, start, 40);
            plain?.run(n, next, typ, start, 40);
            less.forEach((q, i) =>
              q.run(
                n,
                next,
                typ,
                start.filter((_, j) => j !== i + 1),
                40,
              ),
            );
          }
          const pack = m => m.reduce((s, i) => s * n + i, 0);
          const sh = G?.goal(mp);
          const pl = plain?.goal(mp);
          if (sh || (pl && pl.len <= g.len)) continue;
          const solo = less.map((q, i) => q.goal(pack(mark.filter((_, j) => j !== i + 1)))?.len ?? -1);
          if (solo.includes(g.len)) continue;
          sum.kept++;
          const o = {
            n,
            len: g.len,
            ways: g.ways,
            unused: f.unused,
            f: [f.K, f.S, f.ha, f.hb, f.kb],
            path: path.map(u => 'URDL'[u]).join(''),
            ...(solo.length && { solo }),
            ...(plain && { plain: pl?.len ?? -1 }),
            L: toLevel(cells, typ, A.echo, start, mark),
          };
          const cls = `铺${f.K}挡${f.S}` + (A.pal ? ` 你撑${f.ha}它撑${f.hb}敲桥${f.kb}` : '');
          push('小 ' + cls, o);
          push('深 ' + cls, o);
        }
      }
    }
  };
  for (const job of A.jobs) {
    if (sum.cut) break;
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
  return { best: [...best].map(([k, a]) => [k, a.sort(order(k)).slice(0, A.keep)]), ...sum };
}

if (!isMainThread) {
  if (!workerData?.forge) parentPort.postMessage(work(workerData));
} else if (process.argv[1].endsWith('atlas.mjs')) {
  const A = Object.fromEntries(
    process.argv.slice(2).map(s => {
      const [k, ...v] = s.replace(/^--/, '').split('=');
      return [k, v.join('=')];
    }),
  );
  if (process.argv.length < 3 || 'help' in A) {
    // 用法就是文件开头那段注释
    const top = readFileSync(process.argv[1], 'utf8').split('\nimport')[0];
    console.log(top.replace(/^\/\/ ?/gm, ''));
  } else if (A.show) {
    const J = JSON.parse(readFileSync(A.show, 'utf8'));
    const re = new RegExp(A.class ?? '.');
    for (const [k, a] of Object.entries(J))
      if (re.test(k)) {
        console.log(`\n### ${k}（${a.length}）`);
        for (const o of a.slice(0, +(A.top ?? 3)))
          console.log(
            `${o.n} 格 ${o.len} 步 ${o.path}${o.solo ? ` 少一个回声 ${o.solo}` : ''}${o.plain !== undefined ? ` 按卡农 ${o.plain}` : ''}\n${draw(o.L)}\n${JSON.stringify(o.L)}`,
          );
      }
  } else {
    const echo = JSON.parse(A.echo ?? '[{"kind":"canon","delay":1}]');
    const [lo, hi = lo] = (A.n ?? '4-7').split('-').map(Number);
    const jobs = +(A.jobs ?? 12);
    const S = shapes(hi);
    const sym = echo.some(f => f.mirror === 'v') ? 4 : 8;
    const list = [];
    const room = +(A.room ?? 5);
    const t0 = Date.now();
    if ((A.mode ?? 'shared') === 'shared') {
      for (let n = lo; n <= hi; n++) for (const c of S[n]) if (canonical(c, sym)) list.push([c]);
    } else
      for (let n = lo; n <= hi; n++)
        for (let a = 1; a < n; a++)
          if (a <= room && n - a <= room)
            for (const x of S[a]) if (canonical(x, sym)) for (const y of S[n - a]) list.push([x, y]);
    const num = (k, d) => +(A[k] ?? d);
    const opt = {
      echo,
      pal: A.pal ?? '',
      same: A.same === undefined ? 2 : +A.same,
      goal: A.goal,
      sym: +(A.sym ?? 0),
      need: +(A.need ?? 0),
      old: +(A.old ?? 0),
      solo: +(A.solo ?? 0),
      secs: num('secs', 50),
      depth: num('depth', 18),
      min: num('min', 3),
      max: num('max', 16),
      ways: num('ways', 1),
      slack: num('slack', 0),
      keep: num('keep', 30),
    };
    const parts = Array.from({ length: jobs }, () => []);
    list.forEach((w, i) => parts[i % jobs].push(w));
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
    for (const [k, a] of Object.entries(res))
      if (a.length) console.log(k.padEnd(24), String(a.length).padStart(3), `${a[0].n} 格 ${a[0].len} 步`, a[0].path);
  }
}
