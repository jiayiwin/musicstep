// 平面部分：在画布上画「墨量」。红通道 = 第一块版，绿 = 第二块版，蓝 = 第三块版；几个通道都有就是叠印。
// 分工：要读的东西用实色；网点（墨量不到 1）只给背景；背景同一处最多一层网点。
import { lettering, numeral, numeralWidth } from './letter.js';
const TAU = Math.PI * 2;
export const ink = (a, b = 0, c = 0) => `rgb(${Math.round(a * 255)},${Math.round(b * 255)},${Math.round(c * 255)})`;
const PAPER = '#000';
export function plate(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  x.fillStyle = PAPER;
  x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'lighter';
  return [c, x];
}

// ---------- 背景 ----------
// 底色。f 满版的底；s 三组形状各用什么墨；o 前两组重叠处；no 号码；cast 影子；side 砖的侧面；line 断桥的虚线；key 页面底色取哪块版。
// 号码和底色只差一块版：两块版一错开，差两块的字边会糊
export const FIELDS = {
  paper: {
    f: [0, 0, 0],
    s: [
      [1, 0, 0],
      [0, 0.45, 0],
      [0, 0, 1],
    ],
    o: [1, 0.45, 0],
    key: 'paper',
  },
  blue: {
    f: [0, 1, 0],
    s: [
      [1, 1, 0],
      [0, 0.5, 0],
      [0.4, 1, 0],
    ],
    o: [1, 1, 0],
    no: [0, 0, 0],
    cast: [0.75, 0, 0],
    side: [0.92, 0.92, 0, 0.5],
    line: [0, 0, 0],
    key: 'b',
  },
  red: {
    f: [1, 0, 0],
    s: [
      [1, 1, 0],
      [0.5, 0, 0],
      [1, 0, 1],
    ],
    o: [1, 1, 0],
    no: [1, 1, 0],
    cast: [0, 0.72, 0],
    side: [0.92, 0.92, 0, 0.5],
    line: [0, 0, 0],
    key: 'a',
  },
  dark: {
    f: [1, 1, 0],
    hole: [0, 1, 0], // 断着的桥透出来的底色。用深底的话，和旁边的踏板一个样
    s: [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    o: [1, 1, 0],
    no: [1, 0, 0],
    cast: [0, 0, 0],
    side: [0.62, 0.3, 0, 0.8],
    line: [0, 0, 0],
    key: 'ink',
  },
  yellow: {
    f: [0, 0, 1],
    s: [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 0.5],
    ],
    o: [1, 1, 0],
    no: [0, 1, 1],
    cast: [0.25, 0.62, 0],
    side: [0.95, 0.95, 0, 0.5],
    line: [1, 1, 1],
    key: 'c',
  },
  night: {
    f: [0, 0, 0],
    s: [
      [0.5, 0, 0],
      [0, 0.5, 0],
      [0, 0, 0],
    ],
    o: [0.5, 0.5, 0],
    no: [0, 0, 1],
    key: 'paper',
  },
};
// 每章两张模板，形状直接从读法来：追赶、对折、合页、三次进门……单位 1 = 短边的 1%，原点 = 棋盘中心
const disc = (p, a, b, r) => {
  p.moveTo(a + r, b);
  p.arc(a, b, r, 0, TAU);
};
const band = (p, a, b, r, w, s = 0, e = TAU) => {
  // 圆环或一段弧带，r = 中线半径
  const R = r + w / 2;
  const q = r - w / 2;
  p.moveTo(a + R * Math.cos(s), b + R * Math.sin(s));
  p.arc(a, b, R, s, e);
  p.lineTo(a + q * Math.cos(e), b + q * Math.sin(e));
  p.arc(a, b, q, e, s, true);
  p.closePath();
};
const poly = (p, ...q) => {
  q.forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b)));
  p.closePath();
};
const moon = (p, a, b, r, c, d, q) => {
  // 圆 (a,b,r) 被圆 (c,d,q) 咬掉一口
  const D = Math.hypot(c - a, d - b);
  const t = Math.atan2(d - b, c - a);
  const u = Math.acos((D * D + r * r - q * q) / (2 * D * r));
  const v = Math.acos((D * D + q * q - r * r) / (2 * D * q));
  p.moveTo(a + r * Math.cos(t + u), b + r * Math.sin(t + u));
  p.arc(a, b, r, t + u, t - u + TAU);
  p.arc(c, d, q, t + Math.PI + v, t + Math.PI - v, true);
  p.closePath();
};
const arch = (p, a, b, r, w, leg) => {
  // 拱门：半圈弧带，两头往下接直腿
  const R = r + w / 2;
  const q = r - w / 2;
  p.moveTo(a - R, b + leg);
  p.lineTo(a - R, b);
  p.arc(a, b, R, W, TAU);
  p.lineTo(a + R, b + leg);
  p.lineTo(a + q, b + leg);
  p.lineTo(a + q, b);
  p.arc(a, b, q, TAU, W, true);
  p.lineTo(a - q, b + leg);
  p.closePath();
};
const [E, S, W, N] = [0, TAU / 4, TAU / 2, (TAU * 3) / 4];
const ARCHES = [
  [34, 5],
  [50, 7.5],
  [71, 11],
  [99, 16],
];
const TEMPLATES = {
  canon: [
    (n, a, b) => {
      disc(a, 0, 12, 48);
      for (let i = 1; i <= n; i++) band(b, 18 * i, 12 - 13 * i, 43.6, 8);
    }, // 追圆：晚几拍就有几圈
    (n, a, b) =>
      ARCHES.forEach(([r, w]) => {
        arch(a, 80, 53, r, w, 200);
        arch(b, 80 - 12 * n, 53, r, w, 200);
      }), // 晚进：同一排拱门，晚几拍错开几格
  ],
  inv: [
    (n, a, b) => {
      poly(a, [-44, 0], [8, -47], [8, 0]);
      poly(b, [8, 0], [60, 0], [8, 47]);
    }, // 对折
    (n, a, b) => {
      band(a, -14, 0, 20.5, 15, W, TAU);
      disc2(a, 42, 0, 13, E, W);
      band(b, 42, 0, 20.5, 15, E, W);
      disc2(b, -14, 0, 13, W, TAU);
    }, // S 弯
  ],
  crab: [
    (n, a, b) => {
      for (let i = 0; i < n; i++) {
        band(a, 12.7, 2, 22 + 14 * i, 3 + 3 * i, S, N);
        band(b, 15.3, 2, 22 + 14 * i, 3 + 3 * (n - 1 - i), -S, S);
      }
    }, // 合页：一小节几步就有几道
    (n, a, b) => {
      moon(a, 10, 2, 50, 28, -6, 44);
      band(b, 34, 6, 46, 2);
    }, // 月食
  ],
  fugue: [
    (n, a, b, c) => {
      disc(a, -8, 20, 33.2);
      band(b, 12, 0, 52.5, 5);
      disc(c, 22, -12, 42);
    }, // 三个圆
    (n, a, b, c) => {
      a.rect(-7, -23, 32, 130);
      b.rect(22, 1, 32, 130);
      c.rect(-36, -47, 32, 160);
    }, // 三次进门
  ],
};
// 第二卷、第三卷
const spin = (q, [x, y]) => [[x, y], [-y, x], [-x, -y], [y, -x]][q]; // 顺时针转 q 个直角
const ARROW = [[-62, -36], [4, -36], [4, -50], [50, -20], [4, 10], [4, -4], [-62, -4]];
const TICK = [[-52, -46], [-26, -46], [6, 0], [-26, 46], [-52, 46], [-20, 0]]; // 一个大于号
const slide = (pts, dx) => pts.map(([x, y]) => [x + dx, y]);
const stairs = (p, n, side) => {
  // 一段楼梯，n 级。side = -1 从左下往上走，1 从右下往上走
  const w = 100 / n;
  const h = 84 / n;
  const q = [[side * 50, 60]];
  for (let i = 0; i < n; i++) q.push([side * (50 - i * w), 42 - (i + 1) * h], [side * (50 - (i + 1) * w), 42 - (i + 1) * h]);
  poly(p, ...q, [-side * 50, 60]);
};
const wave = (p, x, y, r, w, n, up) => {
  // 一串上下交替的半圈，连成一道波浪
  for (let i = 0; i < n; i++) (i + up) % 2 ? band(p, x + 2 * r * i, y, r, w, W, TAU) : band(p, x + 2 * r * i, y, r, w, E, W);
};
Object.assign(TEMPLATES, {
  contra: [
    (n, a, b) => {
      poly(a, ...ARROW);
      poly(b, ...ARROW.map(q => spin(2, q)));
    }, // 两支箭，对着开
    (n, a, b) => {
      disc2(a, -15, 0, 44, W, TAU);
      disc2(b, 15, 0, 44, E, W);
    }, // 切开的圆，各往一头
  ],
  turn: [
    (n, a, b) => {
      [0, 1, 2, 3].forEach(q => {
        const [x, y] = spin(q, [27, 0]);
        const s = (q * TAU) / 4;
        disc2(q % 2 ? b : a, x, y, 27, s, s + W);
      });
    }, // 风车：四片叶子，每片都是前一片转了四分之一圈
    (n, a, b) => {
      for (let i = 0; i < 3; i++) {
        band(a, 34, 34, 28 + 17 * i, 9, W, N);
        band(b, -34, 34, 28 + 17 * i, 9, N, TAU);
      }
    }, // 两个拐弯
  ],
  slow: [
    (n, a, b) => {
      for (let i = 0; i < 6; i++) a.rect(-57 + 20 * i, -48, 10, 46);
      for (let i = 0; i < 3; i++) b.rect(-57 + 40 * i, 2, 20, 46);
    }, // 上面六条，下面三条，一样长
    (n, a, b) => {
      for (let i = 0; i < 4; i++) disc(a, -45 + 30 * i, -25, 14);
      for (let i = 0; i < 2; i++) disc(b, -30 + 60 * i, 20, 29);
    }, // 四个小的，两个大的
  ],
  quick: [
    (n, a, b) => {
      poly(a, ...slide(TICK, -14));
      poly(b, ...slide(TICK, 16));
      poly(b, ...slide(TICK, 46));
    }, // 一个箭头追两个
    (n, a, b) => {
      stairs(a, 6, -1);
      stairs(b, 3, 1);
    }, // 你一级一级，它两级两级
  ],
  ground: [
    (n, a, b) => {
      disc(a, 0, -22, 34);
      const r = 62 / n;
      for (let i = 0; i < n; i++) disc2(b, -62 + r * (2 * i + 1), 44, r, W, TAU);
      b.rect(-62, 44, 124, 9);
    }, // 上头是你，底下一排拱，几步就几个
    (n, a, b) => {
      disc(a, 0, 0, 27);
      const t = TAU / n;
      for (let i = 0; i < n; i++) band(b, 0, 0, 45, 15, N + i * t + 0.09, N + (i + 1) * t - 0.09);
    }, // 一圈几段，走完又从头
  ],
  rest: [
    (n, a, b) => {
      a.rect(-32, -36, 64, 34);
      b.rect(-64, 2, 128, 10);
    }, // 一个大大的二分休止
    (n, a, b) => {
      for (let i = 0; i < 5; i++) if (i !== 2) a.rect(-57 + 25 * i, -46, 14, 60);
      for (let i = 0; i < 5; i++) if (i !== 2) b.rect(-49 + 25 * i, -14, 14, 60);
    }, // 五拍里空了一拍
  ],
  beat: [
    (n, a, b) => {
      disc(a, 0, 0, 14.6);
      band(b, 0, 0, 27, 3);
      band(b, 0, 0, 37, 3);
      band(b, 0, 0, 52, 13);
    }, // 弱、弱、强
    (n, a, b) => {
      poly(a, [-17, -52], [17, -52], [36, 48], [-36, 48]);
      poly(b, [-3, 34], [3, 34], [51, -42], [40, -49]);
      disc(b, 32, -21, 11);
    }, // 节拍器
  ],
  glide: [
    (n, a, b) => {
      wave(a, -42, -18, 21, 14, 3, 1);
      wave(b, -42, 18, 21, 14, 3, 1);
    }, // 两道波浪
    (n, a, b) => {
      poly(a, [-64, 26], [30, -52], [54, -52], [-40, 26]);
      poly(b, [-40, 52], [54, -26], [78, -26], [-16, 52]);
    }, // 一路滑上去
  ],
  bow: [
    (n, a, b) => {
      poly(a, [-54, -36], [-38, -36], [-23, 16], [-8, -36], [8, -36], [-15, 46], [-31, 46]);
      poly(b, [-2, -30], [58, -30], [58, 46], [44, 46], [44, -6], [12, -6], [12, 46], [-2, 46]);
    }, // 上弓和下弓
    (n, a, b) => {
      poly(a, [-62, -23], [60, -48], [60, 2]);
      poly(b, [62, 23], [-60, -2], [-60, 48]);
    }, // 渐强、渐弱
  ],
  segno: [
    (n, a, b) => {
      band(a, -29, -20, 24, 10);
      disc(a, 29, 20, 12);
      disc(b, -29, -20, 12);
      band(b, 29, 20, 24, 10);
    }, // 这里就是那里
    (n, a, b) => {
      for (const [p, s] of [[a, -1], [b, 1]]) {
        p.rect(s * 52 - 7, -46, 14, 92);
        p.rect(s * 36 - 2.5, -46, 5, 92);
        disc(p, s * 20, -14, 6.8);
        disc(p, s * 20, 14, 6.8);
      }
    }, // 反复记号
  ],
  double: [
    (n, a, b) => {
      band(a, -20, -8, 34, 13);
      band(b, 20, 8, 34, 13);
    }, // 两个套着的环
    (n, a, b) => {
      poly(a, [-58, -46], [-34, -46], [58, 46], [34, 46]);
      poly(b, [58, -46], [34, -46], [-58, 46], [-34, 46]);
    }, // 你到它那头，它到你那头
  ],
});
Object.assign(TEMPLATES, { coda: TEMPLATES.canon, coda2: TEMPLATES.quick, coda3: TEMPLATES.fugue });
// 哪些章用三块版
export const TRIO = ch => ch === 'fugue' || ch === 'coda3';
function disc2(p, a, b, r, s, e) {
  p.moveTo(a + r * Math.cos(s), b + r * Math.sin(s));
  p.arc(a, b, r, s, e);
  p.closePath();
}
// 在 x 的当前坐标系里画一张背景
function art(x, { ch, alt = 0, n = 2, field = 'paper', cx, cy, unit, aside = null }) {
  const F = FIELDS[field];
  const P = [new Path2D(), new Path2D(), new Path2D()];
  const three = TRIO(ch);
  TEMPLATES[ch][alt % 2](n, ...P);
  x.save();
  x.globalCompositeOperation = 'source-over';
  x.translate(cx, cy);
  x.scale(unit, unit);
  if (aside && TEMPLATES[ch] === TEMPLATES.canon && alt % 2) x.translate(...aside); // 那排拱门往角上让一让
  for (const i of three ? [2, 0, 1] : [0, 1]) {
    x.fillStyle = ink(...F.s[i]);
    x.fill(P[i]);
  }
  x.clip(P[0]);
  x.fillStyle = ink(...F.o);
  x.fill(P[1]);
  x.restore();
}
// 关卡背景。number = { text, x, y, h }：号码也是印上去的，跟着版一起错
export function background(w, h, { field, night, plain = false, number, ...o }) {
  const [c, x] = plate(w, h);
  const key = night ? 'night' : field;
  const F = FIELDS[key];
  x.globalCompositeOperation = 'source-over';
  x.fillStyle = ink(...F.f);
  x.fillRect(0, 0, w, h);
  if (!plain) art(x, { ...o, field: key });
  if (number) numeral(x, number.text, number.x, number.y, number.h, ink(...F.no));
  return c;
}

// ---------- 海报 ----------
// 5:7 竖版，按 100×140 排：上面是背景、号码和你走过的路，下面是谱，最底下是版权栏
const PICTURE = 88;
const CENTRE = [50, 56];
const WIDTH = [0.16, 0.09, 0.42]; // 路线粗细：你、回声、第三声部
const GOAL = [0.26, 0.37, 0.47]; // 终点上的棋子多大
const dirOf = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];
export function sheet(w, p, bare = false) {
  const { C, beats, look, skin } = p;
  const night = look.night;
  const V = C.start.length;
  const [c, x] = plate(w, Math.round(w * 1.4));
  x.scale(w / 100, w / 100);
  x.lineCap = 'round';
  x.lineJoin = 'round';
  const INK = [ink(1), ink(0, 1), ink(0, 0, 1)];
  const K = INK[1];
  const order = V > 2 ? [2, 0, 1] : [0, 1];
  const solid = () => {
    x.globalCompositeOperation = 'source-over';
  };
  const add = () => {
    x.globalCompositeOperation = 'lighter';
  };
  art(x, {
    ch: p.l.ch,
    alt: p.alt,
    n: p.delay,
    field: night ? 'night' : 'paper',
    cx: CENTRE[0],
    cy: CENTRE[1],
    unit: 1,
  });
  solid();
  x.fillStyle = PAPER;
  x.fillRect(0, PICTURE, 100, 60);
  // 棋盘：先在背景上挖出纸来，再铺一层很淡的底
  const xs = C.cells.map(q => q.x);
  const ys = C.cells.map(q => q.y);
  const cw = Math.max(...xs) + 1;
  const ch = Math.max(...ys) + 1;
  const s = Math.min(64 / cw, 50 / ch, 14);
  const ox = CENTRE[0] - (cw * s) / 2;
  const oy = CENTRE[1] - (ch * s) / 2;
  const at = i => [ox + (C.cells[i].x + 0.5) * s, oy + (C.cells[i].y + 0.5) * s];
  for (const q of C.cells) x.fillRect(ox + q.x * s - 0.9, oy + q.y * s - 0.9, s + 1.8, s + 1.8);
  x.fillStyle = ink(0, night ? 0.2 : 0.1);
  for (const q of C.cells) x.fillRect(ox + q.x * s + 0.3, oy + q.y * s + 0.3, s - 0.6, s - 0.6);
  // 想得最久的那一步：笔停在纸上，洇开一小团
  if (p.log?.pause) {
    const [t, sec] = p.log.pause;
    const [X, Y] = at((beats[t]?.before ?? beats[0].before).pos[0]);
    const r = s * Math.min(0.62, 0.2 + 0.09 * Math.log2(sec));
    x.fillStyle = ink(0.34, night ? 0 : 0.1);
    x.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU;
      const q = r * (1 + 0.13 * Math.sin(a * 3 + t) + 0.08 * Math.sin(a * 7 + sec));
      x.lineTo(X + q * Math.cos(a), Y + q * Math.sin(a));
    }
    x.fill();
  }
  // 试过又退掉的路，留一道细线
  add();
  for (const e of p.log?.tried ?? []) {
    const v = Math.floor(e / 1e4);
    const a = Math.floor((e % 1e4) / 100);
    const b = e % 100;
    if (v >= V || a >= C.n || b >= C.n) continue;
    x.strokeStyle = INK[skin[v]];
    x.lineWidth = s * 0.028;
    const o = (v - 0.5) * s * 0.34;
    x.beginPath();
    x.moveTo(at(a)[0] + o, at(a)[1] + o);
    x.lineTo(at(b)[0] + o, at(b)[1] + o);
    x.stroke();
  }
  // 走通的路。撞墙的一步是一根短枝，头上一道横杠
  for (const k of order) {
    const v = skin.indexOf(k);
    const wd = WIDTH[k] * s;
    const r = GOAL[k] * s;
    x.strokeStyle = x.fillStyle = INK[k];
    x.lineWidth = wd;
    x.beginPath();
    x.moveTo(...at(C.start[v]));
    for (const b of beats) {
      const a = b.act[v];
      for (const i of a.way.slice(1)) x.lineTo(...at(i));
      if (a.to !== a.way.at(-1)) x.moveTo(...at(a.to)); // 从记号跳过去、两人对调：笔提起来，到那头再落下
    }
    x.stroke();
    for (const b of beats) {
      const a = b.act[v];
      if (a.d < 0 || !a.bump) continue;
      const i = a.way.at(-1);
      const [X, Y] = at(i);
      const [dx, dy] = dirOf[a.d];
      const e = i === C.mark[v] ? Math.max(s * 0.36, r + s * 0.07) : s * 0.36; // 在终点上撞的，横杠画到圈外面
      const h = wd / 2 + s * 0.11; // 横杠两头都要露出来，不能被粗线吞掉
      x.lineWidth = wd;
      x.beginPath();
      x.moveTo(X, Y);
      x.lineTo(X + dx * (e - wd / 2), Y + dy * (e - wd / 2));
      x.stroke();
      x.lineCap = 'butt';
      x.lineWidth = s * 0.08;
      x.beginPath();
      x.moveTo(X + dx * e - dy * h, Y + dy * e - dx * h);
      x.lineTo(X + dx * e + dy * h, Y + dy * e + dx * h);
      x.stroke();
      x.lineCap = 'round';
    }
    piece(x, k, ...at(C.mark[v]), r, INK, s * 0.05);
  }
  notation(x, p, INK, K);
  // 号码、标题、色标
  numeral(x, String(p.no).padStart(2, '0'), 5, 5, p.no > 99 ? 18 : 22, ink(1, 1));
  solid();
  if (bare) return c; // 海报墙上的小图：这块地方留给关卡名
  lettering(x, 5, 122.4, 7.4, INK[0], INK[1]);
  [ink(1), ink(0, 1), ink(1, 1), ...(V > 2 ? [ink(0, 0, 1)] : [])].reverse().forEach((q, i) => {
    x.fillStyle = q;
    x.fillRect(91.8 - i * 3.2, 126.6, 3.2, 3.2);
  });
  return c;
}
function piece(x, k, X, Y, r, INK, edge) {
  // 棋子的平面样子：实心圆、环、套边的大环
  if (!k) {
    x.beginPath();
    x.arc(X, Y, r, 0, TAU);
    x.fill();
    return;
  }
  const h = r * (k === 1 ? 0.57 : 0.68);
  x.strokeStyle = INK[k];
  x.lineWidth = r - h;
  x.beginPath();
  x.arc(X, Y, (r + h) / 2, 0, TAU);
  x.stroke();
  if (k === 2) {
    x.strokeStyle = INK[1];
    x.lineWidth = edge;
    for (const q of [r, h]) {
      x.beginPath();
      x.arc(X, Y, q - edge / 2, 0, TAU);
      x.stroke();
    }
  }
}
// 图形乐谱。斜线连着同一个动作：卡农是一排平行线，逆行在每小节里交叉成沙漏
function notation(x, { C, beats, score, skin, rows }, INK, K) {
  const T = beats.length;
  const V = C.start.length;
  const base = V === 2 ? [96, 113] : [94.5, 104.5, 115];
  const amp = V === 2 ? 7 : 4.6;
  const X = t => 7 + (86 * (t + 0.5)) / T;
  const scale = Math.min(1, 86 / T / 5.2);
  const by = new Map(score.notes.map(q => [q.beat * 9 + q.who, q]));
  const span = C.start.map((_, v) => {
    const m = score.notes.filter(q => q.who === v).map(q => q.midi);
    return [Math.min(...m), Math.max(...m)];
  });
  const Y = q => {
    const [lo, hi] = span[q.who];
    return base[rows[q.who]] - amp * ((q.midi - lo) / Math.max(1, hi - lo) - 0.5);
  };
  x.globalCompositeOperation = 'source-over';
  x.strokeStyle = K;
  x.lineWidth = 0.5 * scale;
  for (const q of score.notes) {
    if (!q.who || q.src < 0) continue;
    const from = (q.who === 2 && by.get((q.src + (C.voices[0].delay ?? 0)) * 9 + 1)) || by.get(q.src * 9);
    if (!from) continue;
    x.beginPath();
    x.moveTo(X(from.beat), Y(from));
    x.lineTo(X(q.beat), Y(q));
    x.stroke();
  }
  const size = q => [1.7, 2.4, 2.9][skin[q.who]] * scale;
  x.fillStyle = PAPER; // 先把所有的白垫铺好再画符号，不然后一个会咬掉前一个
  for (const q of score.notes) {
    x.beginPath();
    x.arc(X(q.beat), Y(q), size(q) + 0.7 * scale, 0, TAU);
    x.fill();
  }
  for (const q of score.notes) {
    const k = skin[q.who];
    const r = size(q);
    const a = X(q.beat);
    const b = Y(q);
    x.fillStyle = x.strokeStyle = INK[k];
    if (q.bump) knock(x, a, b, dirOf[beats[q.beat].act[q.who].d], 1.9 * scale, k === 2 ? INK[1] : INK[k]);
    else piece(x, k, a, b, r, INK, 0.3 * scale);
  }
}
// 撞墙：箭头顶着一道杠，和谱带上的一样。它是这个游戏里最聪明的一步，别画成叉
function knock(x, a, b, [dx, dy], z, color) {
  x.save();
  x.translate(a, b);
  x.rotate(Math.atan2(dy, dx));
  x.fillStyle = color;
  x.beginPath();
  x.moveTo(z * 0.45, 0);
  x.lineTo(-z * 0.75, -z * 0.78);
  x.lineTo(-z * 0.75, z * 0.78);
  x.closePath();
  x.fill();
  x.fillRect(z * 0.5, -z * 0.85, z * 0.34, z * 1.7);
  x.restore();
}
// 字在印完以后直接写上去，永远清楚
export function caption(canvas, p) {
  const x = canvas.getContext('2d');
  const k = canvas.width / 100;
  const F = '"PingFang SC","Source Han Sans SC","Noto Sans SC","Microsoft YaHei",sans-serif';
  const { css } = p.look;
  const left = 27 * k;
  x.fillStyle = css.b;
  x.textBaseline = 'alphabetic';
  x.font = `700 ${5.2 * k}px ${F}`;
  x.fillText(p.l.name, left, 127 * k);
  x.font = `500 ${2.9 * k}px ${F}`;
  x.fillText(p.text.what, left, 131.9 * k);
  let at = left;
  if (p.text.gift) {
    x.fillText(p.text.gift, at, 136.1 * k);
    at += x.measureText(p.text.gift).width + 2.6 * k;
  }
  if (!p.text.pause) return;
  x.fillText(p.text.pause, at + 3 * k, 136.1 * k, 92 * k - at);
  x.fillStyle = css.a;
  x.globalAlpha = 0.45; // 和棋盘上洇开的那一团一个颜色，说的就是它
  x.beginPath();
  x.arc(at + 1.2 * k, 135.1 * k, 1.2 * k, 0, TAU);
  x.fill();
  x.globalAlpha = 1;
}
// 谱上第 t 拍在哪：占海报宽度的几成
export const beatAt = (t, T) => (7 + (86 * (t + 0.5)) / T) / 100;
// 章的封面：一个大号码，每块版各印一遍。解开的关越多，几块版靠得越近；全解开，正好咬合
export function coverSheet(w, no, done, three) {
  const [c, x] = plate(w, Math.round(w * 1.4));
  const h = no > 9 ? 64 : 102;
  const d = (1 - done) * 7.5;
  x.scale(w / 100, w / 100);
  const X = (100 - numeralWidth(String(no), h)) / 2;
  const put = (I, a, b) => numeral(x, String(no), X + a * d, (no > 9 ? 30 : 11) + b * d, h, I);
  put(ink(1), 0.62, -0.5);
  put(ink(0, 1), -0.62, 0.5);
  if (three) put(ink(0, 0, 1), -0.9, -0.75);
  return c;
}
// 还没解的关是一张没印完的纸：没解锁只有裁切线，解锁了先印一块版的号码
export function blankSheet(w, no, open) {
  const [c, x] = plate(w, Math.round(w * 1.4));
  x.scale(w / 100, w / 100);
  x.strokeStyle = ink(0, 0.62);
  x.lineWidth = Math.max(0.5, 110 / w);
  for (const [a, b] of [
    [4, 4],
    [96, 4],
    [4, 136],
    [96, 136],
  ]) {
    const u = a < 50 ? 5 : -5;
    const v = b < 70 ? 5 : -5;
    x.beginPath();
    x.moveTo(a + u, b);
    x.lineTo(a, b);
    x.lineTo(a, b + v);
    x.stroke();
  }
  if (open) numeral(x, String(no).padStart(2, '0'), 9, 9, no > 99 ? 25 : 30, ink(0, 1));
  return c;
}
