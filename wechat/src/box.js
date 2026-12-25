// 排版和绘制：dom.js 的节点，按 dress.js 的样式量好、摆好，画到一张张图层上。图层怎么盖到屏幕上在 glass.js。
// 样式用到的几样（单位都是 CSS 像素）：
//   dir   text 一段字 / row 横排 / col 竖排（默认：里面直接有字就是 text，不然 col）；cols、cell 格子
//   w h minW maxW minH maxH；p 内边距、m 外边距 [上,右,下,左]，左边可以写 'auto' 把自己推到右边；gap [行,列]
//   wrap 放不下就换行；align 横轴对齐；just 主轴对齐；grow 占满剩下的；fit 按自己的宽度，不撑满；whole 独占一行
//   abs { l t r b cx cy } 相对上一层定位；shift [自己宽的几倍, 高的几倍, 加几像素, 加几像素]
//   字：fs 大小 fw 粗 lh 行高 col 颜色 ta 对齐 halo 描边色 ul 下划线 [色,粗,离多远] keep 只在标点后断行 bal 各行差不多长 vc 上下居中
//   字里头：block 另起一行、atom 整块不拆、il ir 左右空多少
//   contents 这一层不算，里面的直接归上一层摆
//   bg r bd [粗,色] ring [粗,色] shadow op；lay 单独一张图层、bleed 图层往外多留多少、z、fade 渐隐渐现几毫秒、pe 手指点不点得到
//   flat 整张一个颜色、raw 贴上现成的画布（节点的 pic）、tape 谱带：这三种不用另画一张
//   zoom 放大几倍（慢慢变，绕着 org）；beat 键帽自己会按；sc 装不下就能滚；pin 滚的时候贴住 top 或 bottom；paint(g, 节点, 颜色尺寸) 自己画
import { P, round, dash, makeCanvas } from './plat.js';
import { document, stir, live, parse, matches } from './dom.js';
import { RULES, palette } from './dress.js';

// ---------- 样式 ----------
const book = { id: {}, cls: {}, tag: {} };
let count = 0;
for (const [sel, p] of RULES)
  for (const chain of parse(sel)) {
    const q = chain[chain.length - 1];
    const [shelf, k] = q.id ? [book.id, q.id] : q.cls.length ? [book.cls, q.cls[0]] : [book.tag, q.tag];
    (shelf[k] = shelf[k] ?? []).push({ chain, p, i: count++ });
  }
const PASS = ['col', 'fs', 'fw', 'lh', 'ta', 'halo', 'pe', 'keep', 'bal', 'z']; // 往里传的
const BASE = { fs: 15, fw: 0, lh: 1.6, ta: 'left', pe: 'auto', z: 0 };
let c = null; // 这一遍用的颜色和尺寸
const four = v => (Array.isArray(v) ? [v[0], v[1], v[2] ?? v[0], v[3] ?? v[1]] : [v ?? 0, v ?? 0, v ?? 0, v ?? 0]);
function styled(n, up) {
  const s = {};
  for (const k of PASS) s[k] = up[k];
  const own = [...(book.tag[''] ?? []), ...(book.tag[n.tag] ?? []), ...(book.id[n.id] ?? [])]; // '' 是写成 * 的，谁都算
  for (const k of n.cls) if (book.cls[k]) own.push(...book.cls[k]);
  if (own.length > 1) own.sort((a, b) => a.i - b.i);
  for (const r of own) if (matches(n, r.chain)) Object.assign(s, typeof r.p === 'function' ? r.p(c, n) : r.p);
  s.dir = s.dir ?? (n.kids.some(k => typeof k === 'string') ? 'text' : 'col');
  return seal(s);
}
const seal = s => ((s.P = four(s.p)), (s.M = four(s.m)), (s.G = Array.isArray(s.gap) ? s.gap : [s.gap ?? 0, s.gap ?? 0]), s);
const ghost = (up, t) => {
  // 横排、竖排里直接写着的字：包一层
  const s = { dir: 'text' };
  for (const k of PASS) s[k] = up[k];
  return { tag: '', s: seal(s), flow: [t], float: [], kids: [], cls: new Set(), x: 0, y: 0, w: 0, h: 0, tx: 0, ty: 0, dim: 1 };
};
function tree(n, up) {
  const s = (n.s = styled(n, up));
  if (s.off) return false;
  n.seen = live.all;
  n.flow = [];
  n.float = [];
  for (const k of n.kids) {
    if (typeof k === 'string') n.flow.push(s.dir === 'text' ? k : ghost(s, k));
    else if (!k.off && tree(k, s)) k.s.contents ? (n.flow.push(...k.flow), n.float.push(...k.float)) : (k.s.abs ? n.float : n.flow).push(k);
  }
  return true;
}
const far = v => (v === 'auto' ? 0 : v);
const mx = k => far(k.s.M[1]) + far(k.s.M[3]);
const my = k => k.s.M[0] + k.s.M[2];

// ---------- 字 ----------
const face = s => `${s.fw ? 'bold ' : ''}${s.fs}px sans-serif`;
let pen = null;
const widths = {};
function wide(t, f) {
  const shelf = widths[f] ?? (widths[f] = {});
  if (shelf[t] === undefined) {
    pen = pen ?? makeCanvas().getContext('2d');
    pen.font = f;
    shelf[t] = pen.measureText(t).width;
  }
  return shelf[t];
}
// 汉字一个个量、记下来，英文数字整个量：手机上量一次要跨到原生那边，一页几千次就卡了
const span = (t, s) => {
  const f = face(s);
  let w = 0;
  for (const u of t.match(/[\w.<>,/~%-]+|[^]/gu) ?? []) w += wide(u, f);
  return w;
};
const HANG = '，。：；、！？）」》…';
// 拆成不能再断开的小段：标点跟着前一个字，左引号跟着后一个字，\u00a0 两边粘住；keep = 整句不拆，只在标点后面断
function units(t, keep) {
  const out = [];
  let glue = false;
  for (const u of t.match(/[\w.<>,/~%-]+|[^]/gu) ?? []) {
    const last = out[out.length - 1];
    if (u === '\n' || last === undefined || last === '\n') {
      out.push(u);
      glue = u === '\u00a0';
      continue;
    }
    const stick = glue || u === '\u00a0' || HANG.includes(u) || /[「（《]$/.test(last) || (keep && u !== ' ' && !/[，。；：、！？…」\s]$/.test(last));
    stick ? (out[out.length - 1] += u) : out.push(u);
    glue = u === '\u00a0';
  }
  return out;
}
function spill(n, out = []) {
  for (const k of n.flow) {
    if (typeof k === 'string') out.push({ t: k, s: n.s });
    else if (k.s.atom) {
      measure(k, 1e4, false);
      out.push({ k });
    } else {
      if (k.s.block) out.push({ br: true });
      if (k.s.il) out.push({ gap: k.s.il });
      spill(k, out);
      if (k.s.ir) out.push({ gap: k.s.ir });
      if (k.s.block) out.push({ br: true });
    }
  }
  return out;
}
function lines(items, width) {
  const out = [];
  out.cut = 0; // 有几段整句装不下，只好从中间断开
  let L = { bits: [], w: 0 };
  const push = () => {
    const end = L.bits[L.bits.length - 1];
    if (end?.t === ' ') (L.bits.pop(), (L.w -= end.w));
    out.push(L);
    L = { bits: [], w: 0 };
  };
  const add = (bit, tied) => {
    if (L.bits.length && !tied && L.w + bit.w > width + 0.5) push();
    if (bit.t === ' ' && !L.bits.length) return;
    const last = L.bits[L.bits.length - 1];
    if (last?.t && bit.t && last.s === bit.s) ((last.t += bit.t), (last.w += bit.w));
    else L.bits.push(bit);
    L.w += bit.w;
  };
  for (const q of items) {
    if (q.br) L.bits.length && push();
    else if (q.gap) add({ w: q.gap }, true);
    else if (q.k) add({ k: q.k, w: q.k.w + mx(q.k) });
    else
      units(q.t, q.s.keep).forEach((u, i) => {
        if (u === '\n') return push();
        const w = span(u, q.s);
        const tied = !i && HANG.includes(u[0]); // 上一段字后面紧跟着的标点
        if (w > width && u.length > 1) {
          out.cut++;
          for (const v of units(u, false)) add({ t: v, w: span(v, q.s), s: q.s });
        } else add({ t: u, w, s: q.s }, tied);
      });
  }
  if (L.bits.length || !out.length) push();
  return out;
}
function pour(n, width) {
  const items = spill(n);
  let L = lines(items, width);
  if (n.s.bal && L.length > 1) {
    let lo = width / L.length / 2;
    let hi = width;
    for (let i = 0; i < 7; i++) {
      const mid = (lo + hi) / 2;
      const q = lines(items, mid);
      q.length <= L.length && q.cut <= L.cut ? (hi = mid) : (lo = mid); // 为了两行一样长，把整句从中间断开，不划算
    }
    L = lines(items, hi);
  }
  for (const q of L) {
    q.h = Math.max(...q.bits.map(b => (b.k ? b.k.h + my(b.k) : b.s ? b.s.lh * b.s.fs : 0)), q.bits.length ? 0 : n.s.lh * n.s.fs);
    q.fs = Math.max(0, ...q.bits.map(b => b.s?.fs ?? 0)) || n.s.fs;
  }
  return L;
}

// ---------- 量 ----------
const sum = (a, f) => a.reduce((t, q, i) => t + f(q, i), 0);
function measure(n, room, fill) {
  const { s } = n;
  const [p0, p1, p2, p3] = s.P;
  let W = s.w ?? (fill ? room : undefined);
  if (W !== undefined && s.maxW !== undefined) W = Math.min(W, s.maxW);
  const cap = W ?? Math.min(room, s.maxW ?? 1e9);
  const inner = Math.max(0, cap - p1 - p3);
  let q;
  if (s.dir === 'text') {
    n.lines = pour(n, inner);
    q = [Math.max(...n.lines.map(l => l.w)), sum(n.lines, l => l.h)];
  } else q = s.cols ? grid(n, inner) : s.dir === 'row' ? row(n, inner) : col(n, inner, W !== undefined);
  [n.cw, n.ch] = q;
  n.w = W ?? Math.max(s.minW ?? 0, Math.min(cap, q[0] + p1 + p3));
  n.full = Math.max(s.minH ?? 0, q[1] + p0 + p2);
  n.h = Math.min(s.h ?? n.full, s.maxH ?? 1e9);
}
const snug = s => s.align && s.align !== 'stretch'; // 竖排里各按各的宽度
function col(n, inner, firm) {
  const { s } = n;
  if (!firm && !snug(s)) {
    let w = 0;
    for (const k of n.flow) {
      measure(k, inner - mx(k), false);
      w = Math.max(w, k.w + mx(k));
    }
    inner = Math.min(inner, w);
  }
  let w = 0;
  let h = 0;
  n.flow.forEach((k, i) => {
    measure(k, inner - mx(k), !snug(s) && !k.s.fit);
    w = Math.max(w, k.w + mx(k));
    h += k.h + my(k) + (i ? s.G[0] : 0);
  });
  return [w, h];
}
function row(n, inner) {
  const { s } = n;
  const [gy, gx] = s.G;
  const L = [];
  let cur = null;
  for (const k of n.flow) {
    measure(k, inner - mx(k), !!k.s.whole);
    const w = k.w + mx(k);
    if (!cur || (s.wrap && cur.w + gx + w > inner + 0.5)) L.push((cur = { list: [], w: -gx, h: 0 }));
    cur.list.push(k);
    cur.w += gx + w;
  }
  for (const q of L) {
    const over = q.w - inner;
    if (over > 0) {
      // 一行里塞不下：让最宽的那段字折行
      const k = q.list.filter(k => k.s.dir === 'text').sort((a, b) => b.w - a.w)[0];
      if (k) {
        measure(k, Math.max(20, k.w - over), true);
        q.w = inner;
      }
    }
    q.h = Math.max(0, ...q.list.map(k => k.h + my(k)));
  }
  n.rows = L;
  return [Math.max(0, ...L.map(q => q.w)), sum(L, (q, i) => q.h + (i ? gy : 0))];
}
function grid(n, inner) {
  const { s } = n;
  const N = s.cols;
  const [gy, gx] = s.G;
  const rows = Math.ceil(n.flow.length / N);
  n.ws = new Array(N).fill(s.cell?.[0] ?? 0);
  n.hs = new Array(rows).fill(s.cell?.[1] ?? 0);
  n.flow.forEach((k, i) => {
    if (s.cell) [k.s.w, k.s.h] = s.cell;
    measure(k, s.cell?.[0] ?? inner, !!s.cell);
    n.ws[i % N] = Math.max(n.ws[i % N], k.w + mx(k));
    n.hs[(i / N) | 0] = Math.max(n.hs[(i / N) | 0], k.h + my(k));
  });
  return [sum(n.ws, w => w) + (N - 1) * gx, sum(n.hs, h => h) + Math.max(0, rows - 1) * gy];
}

// ---------- 摆 ----------
const lead = (how, free) => (how === 'center' ? free / 2 : how === 'end' ? free : 0);
function place(n, x, y) {
  n.x = x;
  n.y = y;
  const { s } = n;
  const [p0, p1, p2, p3] = s.P;
  const iw = n.w - p1 - p3;
  const ih = n.h - p0 - p2;
  const X = x + p3;
  let Y = y + p0;
  if (s.dir === 'text') {
    if (s.vc) Y += Math.max(0, (ih - n.ch) / 2);
    n.topY = Y;
    for (const q of n.lines) {
      let at = X + lead(s.ta, Math.max(0, iw - q.w));
      q.x = at;
      q.y = Y;
      for (const b of q.bits) {
        if (b.k) place(b.k, at + far(b.k.s.M[3]), Y + (q.h - b.k.h - my(b.k)) / 2 + b.k.s.M[0]);
        at += b.w;
      }
      Y += q.h;
    }
  } else if (s.cols) {
    let at = Y + lead(s.just, Math.max(0, ih - n.ch));
    const left = X + lead(s.align, Math.max(0, iw - n.cw));
    n.hs.forEach((h, r) => {
      let to = left;
      n.ws.forEach((w, i) => {
        const k = n.flow[r * s.cols + i];
        if (k) place(k, to + far(k.s.M[3]), at + (h - k.h) / 2);
        to += w + s.G[1];
      });
      at += h + s.G[0];
    });
  } else if (s.dir === 'row') {
    if (n.rows.length > 1) Y += lead(s.vj, Math.max(0, ih - n.ch));
    for (const q of n.rows) {
      const h = n.rows.length > 1 ? q.h : Math.max(q.h, ih);
      let free = Math.max(0, iw - q.w);
      const grow = sum(q.list, k => k.s.grow ?? 0);
      if (grow && free) {
        for (const k of q.list) if (k.s.grow) measure(k, k.w + (free * k.s.grow) / grow, true);
        free = 0;
      }
      const pushed = q.list.some(k => k.s.M[3] === 'auto');
      const between = !pushed && s.just === 'between' && q.list.length > 1 ? free / (q.list.length - 1) : 0;
      let at = X + (pushed || between ? 0 : lead(s.just, free));
      for (const k of q.list) {
        if (k.s.M[3] === 'auto') ((at += free), (free = 0));
        const down = s.align === 'center' ? (h - k.h - my(k)) / 2 : s.align === 'end' ? h - k.h - my(k) : 0;
        place(k, at + far(k.s.M[3]), Y + down + k.s.M[0]);
        at += k.w + mx(k) + s.G[1] + between;
      }
      Y += h + s.G[0];
    }
  } else {
    Y += lead(s.just, Math.max(0, ih - n.ch));
    for (const k of n.flow) {
      const free = Math.max(0, iw - k.w - mx(k));
      place(k, X + far(k.s.M[3]) + (k.s.M[3] === 'auto' ? free : lead(k.s.self ?? s.align, free)), Y + k.s.M[0]);
      Y += k.h + my(k) + s.G[0];
    }
  }
  for (const k of n.float) {
    const { l, t, r, b, cx = 0, cy = 0 } = k.s.abs;
    if (t !== undefined && b !== undefined && k.s.h === undefined) k.s.h = n.h - t - b;
    measure(k, n.w - (l ?? 0) - (r ?? 0) - mx(k), l !== undefined && r !== undefined && !k.s.fit);
    const [fx, fy, dx, dy] = k.s.shift ?? [0, 0, 0, 0];
    const at = (a, z, size, own, off) => (a !== undefined ? a : z !== undefined ? size - z - own : (size - own) / 2 + off);
    place(k, x + at(l, r, n.w, k.w, cx) + fx * k.w + dx, y + at(t, b, n.h, k.h, cy) + fy * k.h + dy);
  }
}

// ---------- 分图层 ----------
export const layers = []; // 从底到面
const gone = [];
function gather(n, host, L, lifts, ride) {
  const { s } = n;
  if (s.zoom !== undefined) ride = n;
  if (s.lay) {
    L = n.layer = n.layer ?? { n, cv: null, tex: null, src: null, was: null, stale: true, alpha: null, tap: -1 };
    Object.assign(L, { host, lifts, ride, sig: [c.key, n.w, n.h, s.bleed], z: s.z, mark: live.all });
    layers.push(L);
  } else if (n.layer) {
    gone.push(n.layer);
    n.layer = null;
  }
  if (L) {
    L.sig.push(n.x - L.n.x, n.y - L.n.y, n.w, n.h, s.bg, s.col, s.op, s.r, n.pic ? 1 : 0);
    if (s.paint) L.sig.push(n._value, n._checked, n.glyph);
    if (s.dir === 'text') for (const q of n.lines) for (const b of q.bits) L.sig.push(q.x - L.n.x, b.t, b.s?.fs, b.s?.col, b.s?.fw);
  } else if (s.bg || s.paint || n.pic || (s.dir === 'text' && n.cw > 0)) throw Error(`这一块没有图层：${n.tag}#${n.id}.${n.className}`);
  const inside = s.sc ? n : host;
  const step = k => typeof k !== 'string' && gather(k, inside, L, lifts ?? (k.cls.has('screen') || k.cls.has('band')), ride);
  if (s.dir === 'text') for (const q of n.lines) q.bits.forEach(b => b.k && step(b.k));
  else n.flow.forEach(step);
  n.float.forEach(step);
}
export const lapsed = () => gone.splice(0); // 用不着的图层，交给 glass.js 收走
live.flush = () => {
  if (!stir.flow) return;
  stir.flow = false;
  live.all++;
  c = palette();
  const { body } = document;
  const before = layers.splice(0);
  tree(body, BASE);
  measure(body, c.W, true);
  place(body, 0, 0);
  gather(body, null, null, undefined, null);
  for (const L of before) if (L.mark !== live.all) (gone.push(L), (L.n.layer = null));
  for (const L of layers) {
    const sig = L.sig.join('~');
    if (sig !== L.was) ((L.was = sig), (L.stale = true));
  }
  layers.sort((a, b) => a.z - b.z); // 同一层的照原来的先后
  for (const L of layers) if (L.host) L.host.sc = Math.min(L.host.sc, Math.max(0, L.host.full - L.host.h));
};

// ---------- 画 ----------
export function box(g, x, y, w, h, r, fill) {
  g.beginPath();
  r ? round(g, x, y, w, h, Math.min(r, w / 2, h / 2)) : g.rect(x, y, w, h);
  g.fillStyle = fill;
  g.fill();
}
const RIM = [[-2, 0], [2, 0], [0, -2], [0, 2], [-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]];
function words(g, n) {
  g.textBaseline = 'alphabetic';
  g.textAlign = 'left';
  for (const q of n.lines) {
    let x = q.x;
    const base = q.y + q.h / 2 + q.fs * 0.37; // 汉字的正中落在行的正中
    for (const b of q.bits) {
      if (b.t) {
        const { s } = b;
        g.font = face(s);
        if (s.halo) {
          g.fillStyle = s.halo;
          for (const [dx, dy] of RIM) g.fillText(b.t, x + dx, base + dy);
        }
        if (s.ul) box(g, x, base + s.ul[2], b.w, s.ul[1], 0, s.ul[0]);
        g.fillStyle = s.col;
        g.fillText(b.t, x, base);
      }
      x += b.w;
    }
  }
}
function paint(g, n, root, a) {
  const { s } = n;
  if (n !== root) {
    if (s.lay) return;
    a *= (s.op ?? 1) * n.dim;
  }
  const down = n.down && !n.dead;
  if (down && !s.sink) a *= 0.55; // 按着的按钮：深底的沉下去，别的变淡
  if (down && s.sink) g.translate(0, s.sink);
  g.globalAlpha = a;
  const { x, y, w, h } = n;
  if (s.shadow)
    for (let i = 7; i--; ) {
      g.globalAlpha = a * s.shadow * 0.16;
      box(g, x - i * 3.4, y + 9 - i * 2.2, w + i * 6.8, h + i * 5.6, 6 + i * 3, 'rgb(0,0,0)');
    }
  g.globalAlpha = a;
  if (s.ring) box(g, x - s.ring[0], y - s.ring[0], w + 2 * s.ring[0], h + 2 * s.ring[0], (s.r ?? 0) + s.ring[0], s.ring[1]);
  if (s.bg) box(g, x, y, w, h, s.r, s.bg);
  if (n.pic) g.drawImage(n.pic, x, y, w, h);
  if (s.bd) {
    const [t, color, gaps] = s.bd;
    g.strokeStyle = color;
    g.lineWidth = t;
    if (gaps) dash(g, gaps);
    g.beginPath();
    s.r ? round(g, x + t / 2, y + t / 2, w - t, h - t, Math.min(s.r - t / 2, (w - t) / 2)) : g.rect(x + t / 2, y + t / 2, w - t, h - t);
    g.stroke();
    if (gaps) dash(g, []);
  }
  s.paint?.(g, n, c);
  if (s.dir === 'text') {
    if (n.sink) g.translate(0, n.sink); // 键帽按下去，上面的字跟着下去
    words(g, n);
    if (n.sink) g.translate(0, -n.sink);
    for (const q of n.lines) for (const b of q.bits) if (b.k) paint(g, b.k, root, a);
  } else for (const k of n.flow) paint(g, k, root, a);
  for (const k of n.float) paint(g, k, root, a);
  if (down && s.sink) g.translate(0, -s.sink);
}
// 把一张图层画到它的画布上。画布从整数个像素起，盖上去才不糊
export function draw(L, cv, k) {
  const { n } = L;
  const B = n.s.bleed ?? 0;
  const [w, h] = [Math.max(1, Math.ceil((n.w + 2 * B) * k)), Math.max(1, Math.ceil((n.h + 2 * B) * k))];
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  const g = cv.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.clearRect(0, 0, w, h);
  g.setTransform(k, 0, 0, k, -(n.x - B) * k, -(n.y - B) * k);
  paint(g, n, n, 1);
}

// ---------- 手指点在谁身上 ----------
// 从面上往底下找，找最里头那个；点不到的（pe: none）和停用的不算
export function hit(x, y) {
  live.flush();
  const inside = (n, dy) => x >= n.x + n.tx && x <= n.x + n.tx + n.w && y >= n.y + n.ty - dy && y <= n.y + n.ty - dy + n.h;
  let best = null;
  const walk = (n, dy) => {
    if (n.still || n.s.op === 0) return;
    const y0 = n.s.pin ? pinned(n, dy) : dy;
    const on = inside(n, y0);
    if (n.s.sc && !on) return; // 滚到外面去的，看不见也点不到
    if (on && n.s.pe !== 'none' && n.tag && (!best || n.s.z >= best.s.z)) best = n;
    const d = n.s.sc ? n.sc : y0;
    const step = k => typeof k !== 'string' && walk(k, d);
    if (n.s.dir === 'text') for (const q of n.lines) q.bits.forEach(b => b.k && walk(b.k, d));
    else n.flow.forEach(step);
    n.float.forEach(step);
  };
  walk(document.body, 0);
  return best;
}
live.risen = n => {
  let pin = null;
  for (let q = n; q; q = q.up) {
    if (q !== n && q.s?.sc) return pin ? pinned(pin, q.sc) : q.sc;
    if (q.s?.pin) pin = q;
  }
  return 0;
};
// 贴住滚动区上沿、下沿的那几块，实际往上挪了多少
export function pinned(n, dy) {
  let q = n.up;
  while (q && !q.s?.sc) q = q.up;
  if (!q) return dy;
  return n.s.pin === 'top' ? Math.min(dy, n.y - q.y) : Math.max(dy, n.y + n.h - q.y - q.h);
}
