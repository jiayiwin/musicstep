// 场景：把规则层的状态变成一堆带墨量的几何体。动画只在这里，规则层不知道有动画。
import { camera } from './press.js';
import { DIRS, open, readIndex } from './core.js';
const TILT = 0.6; // 镜头俯视的角度
const TILE_H = 0.34;
const GAP = 0.47;
const BURST = 640; // 墨圈荡多久
const TURN = [0, Math.PI / 2, Math.PI, -Math.PI / 2]; // 箭头朝上、右、下、左各转多少
const ease = t => 1 - (1 - t) ** 3;
const back = t => {
  const c = 1.9;
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
export const RADII = [
  [0.225, 0, 0.42, 0.14],
  [0.335, 0.25, 0.23, 0.035],
  [0.455, 0.375, 0.13, 0.025],
]; // 外半径,内半径,高,倒角

// skin[v] = 声部 v 长什么样：0 圆顶（你），1 环，2 大环。最后一关你是环，过去的你是圆顶
export function createScene(C, look, skin = [0, 1, 2]) {
  const V = C.start.length;
  const night = look.night;
  const base = night ? 1 : 0;
  const bridgeT = new Float32Array(C.n);
  const pedalT = new Float32Array(C.n);
  const homeT = new Float32Array(V);
  // 一个人这一拍怎么动：先沿 way 一格一格走，走 dur 毫秒；踩上了记号，再花 hop 毫秒跳到 to（leap：1 跳过去，2 对调）
  const actors = C.start.map(p => ({
    way: [p],
    from: p,
    to: p,
    d: -1,
    bump: false,
    t0: -1e9,
    dur: 1,
    leap: 0,
    hop: 0,
    all: 1,
    grow: 1,
    x: 0,
    y: 0,
    z: 0,
    lift: 0,
    sx: 1,
    sz: 1,
  }));
  const s = {
    C,
    state: null,
    prev: null,
    t0: -1e9,
    dur: 1,
    queue: [],
    trail: [], // 头三关：接下来要走的路，[从哪一格, 往哪走, 谁走]
    glow: [0, 0, 0],
    burst: -1e9, // 过关那一刻：几个靶子上一起荡开墨圈，看得出是同时到的
    showNext: true,
    paths: null,
    ghost: null, // 提示：各个声部该同时站到哪几格
    fly: [], // 正从你这儿飞往回声的键
    pace: 260, // 飞多久
    wall: 420, // 撞墙时弹出的那段墙立多久
  };
  const cell = i => C.cells[i];
  s.set = (S, act, now, dur = 130, most = dur * 2.1) => {
    // 走一拍。走得远的多花一点时间，但不超过 most
    s.prev = act ? s.state : S;
    s.t0 = act ? now : -1e9;
    s.state = S;
    // 只慢一拍的回声，下一拍走的就是你刚按的这一下：让人看见它从你这儿到了它那儿
    s.fly = C.voices.flatMap((f, i) =>
      act && S.ear.at(-1) >= 0 && f.delay === 1 && readIndex(f, S.t) === S.t - 1
        ? [{ v: i + 1, d: act[0].d, to: f.map[act[0].d], t0: now + 50 }]
        : [],
    );
    const plan = act?.map((q, v) => {
      const leap = q.swap ? 2 : q.to !== q.way.at(-1) ? 1 : 0;
      return { v, leap, walk: q.d < 0 ? 1 : dur * (1 + 0.55 * Math.max(0, q.way.length - 2)), hop: leap ? dur * 1.3 : 0 };
    });
    const meet = plan?.[0].leap === 2 ? Math.max(...plan.map(q => q.walk)) : 0; // 对调：等走得慢的那个站稳了再换
    const long = plan ? Math.max(...plan.map(q => (meet || q.walk) + q.hop)) : 1;
    const k = Math.min(1, most / long);
    s.dur = act ? Math.max(1, long * k) : dur;
    actors.forEach((a, v) => {
      if (act) {
        const q = act[v];
        const { walk, hop, leap } = plan[v];
        Object.assign(a, { way: q.way, from: q.from, to: q.to, d: q.d, bump: q.bump, t0: now, leap });
        Object.assign(a, { dur: Math.max(1, walk * k), mid: (meet || walk) * k, hop: hop * k });
        a.all = Math.max(a.dur, a.mid + a.hop);
      } else Object.assign(a, { way: [S.pos[v]], from: S.pos[v], to: S.pos[v], d: -1, bump: false, t0: -1e9, leap: 0 });
    });
  };
  s.back = (S, act, now, dur = 90) => {
    // 倒带
    s.prev = s.state = S;
    s.t0 = -1e9;
    s.fly = [];
    actors.forEach((a, v) => {
      const q = act[v];
      Object.assign(a, { way: [q.to, q.from], from: q.to, to: q.from, d: -1, bump: false, t0: now, dur, all: dur });
      a.leap = q.swap || q.to !== q.way.at(-1) ? 1 : 0; // 跳过去的、对调的，退的时候也别横着滑过整张棋盘
      if (a.leap) Object.assign(a, { way: [q.to], mid: 0, hop: dur * 1.4, all: dur * 1.4 });
    });
  };
  s.update = (now, dt) => {
    // 棋子先走完，桥和踏板再动：让人看得出桥认的是「上一拍站好的位置」
    const late = now - s.t0 < s.dur * 0.75;
    const S = late ? s.prev : s.state;
    let moving = late;
    const go = (arr, i, d) => {
      if (Math.abs(d) > 1e-4) {
        arr[i] += d;
        moving = true;
      }
    };
    s.seen = S; // 桥和拍子眼下画的是哪个局面
    for (let i = 0; i < C.n; i++) {
      const on = (C.bridge[i] || C.gate[i]) && open(C, i, S) ? 1 : 0;
      go(bridgeT, i, clamp(on - bridgeT[i], -dt * 7, dt * 6));
      go(pedalT, i, clamp((C.pedal[i] && S.pos.includes(i) ? 1 : 0) - pedalT[i], -dt * 9, dt * 14));
    }
    for (let v = 0; v < V; v++)
      go(
        homeT,
        v,
        clamp((s.state.pos[v] === C.mark[v] && now - s.t0 > s.dur * 0.7 ? 1 : 0) - homeT[v], -dt * 8, dt * 9),
      );
    const home = s.state.pos.filter((p, v) => p === C.mark[v]).length;
    s.beat = home && home < V ? (now % 1200) / 1200 : 1;
    if (s.beat < 0.34 || now < s.burst + BURST + 40 || s.fly.some(f => now < f.t0 + s.pace + 200)) moving = true;
    const pz = i => 0.075 * (C.pedal[i] ? 1 - 0.72 * pedalT[i] : 0);
    for (const [v, a] of actors.entries()) {
      if (now - a.t0 < Math.max(a.all + 40, a.bump ? s.wall + 20 : 0)) moving = true;
      const t = clamp((now - a.t0) / a.dur);
      const n = a.way.length - 1;
      const e = n > 1 ? n * (1 - (1 - t) ** 2) : ease(t); // 走到第几格了
      const j = clamp(Math.floor(e), 0, Math.max(0, n - 1));
      const [i0, i1] = [a.way[j], a.way[Math.min(n, j + 1)]];
      const A = cell(i0);
      const B = cell(i1);
      let x = mix(A.x, B.x, e - j);
      let y = mix(A.y, B.y, e - j);
      let z = 0;
      let sq = 0;
      let grow = 1;
      if (a.d >= 0 && n === 1) {
        z = Math.sin(t * Math.PI) * 0.16;
        sq = Math.sin(Math.min(1, t * 1.15) * Math.PI) * 0.1 - (t > 0.8 ? Math.sin((t - 0.8) * 5 * Math.PI) * 0.1 : 0);
      } else if (a.d >= 0 && n > 1) z = C.slide[i0] ? 0 : Math.sin(clamp(e - j) * Math.PI) * 0.14; // 一步两格是两个小跳；滑音贴着地走
      if (a.bump && a.d >= 0) {
        const k = Math.sin(t * Math.PI) * 0.17 * (1 - t * 0.3);
        x += DIRS[a.d][0] * k;
        y += DIRS[a.d][1] * k;
        sq = -Math.sin(t * Math.PI) * 0.12;
      }
      z += mix(pz(i0), pz(i1), n > 1 ? clamp(e - j) : t);
      const u = a.leap ? clamp((now - a.t0 - a.mid) / a.hop) : 0;
      if (u > 0) {
        const T = cell(a.to);
        if (a.leap === 1) {
          // 记号：沉下去，从另一头冒出来
          const out = u >= 0.45;
          grow = out ? Math.max(0.02, back((u - 0.45) / 0.55)) : 1 - 0.98 * (u / 0.45);
          if (out) [x, y, z] = [T.x, T.y, pz(a.to)];
        } else {
          // 对调：一个从上面跨过去，一个贴着地过去
          const w = u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2;
          x = mix(x, T.x, w);
          y = mix(y, T.y, w);
          z = mix(z, pz(a.to), w) + Math.sin(u * Math.PI) * (v ? 0.06 : 0.62);
        }
      }
      a.x = x;
      a.y = y;
      a.z = z;
      a.grow = grow;
      a.sz = (1 + sq) * grow;
      a.sx = (1 - sq * 0.5) * grow;
    }
    return moving;
  };
  const blocks = [];
  const rings = [];
  const decals = [];
  const overs = [];
  const ink = (a, b, c = 0) => [a, b, night ? 1 : c, 0];
  const block = (x, y, z, hx, hy, h, r, lit, shade, bevel = 0.03, rot = 0) =>
    blocks.push(x, y, z, rot, hx, hy, h, r, ...lit, ...shade, bevel, 1, 0, 0);
  const ring = (x, y, z, R, r, h, lit, shade, bevel) =>
    rings.push(x, y, z, 0, R, r, h, 0, ...lit, ...shade, bevel, 1, 0, 0);
  const decal = (x, y, z, rot, ex, ey, t, r, I, alpha, kind, p1 = 0, p2 = 0) =>
    decals.push(x, y, z, rot, ex, ey, t, r, I[0], I[1], night && I !== line ? 1 : (I[2] ?? 0), alpha, kind, p1, p2, 0);
  const bare = (x, y, z, e, I) => decals.push(x, y, z, 0, e, e, 0, 0.05, ...I, 1, 2, 0, 0, 0);
  const over = (x, y, z, rot, ex, ey, t, r, I, alpha, kind, p1 = 0, p2 = 0) =>
    overs.push(x, y, z, rot, ex, ey, t, r, I[0], I[1], I[2] ?? 0, alpha, kind, p1, p2, 0);
  const vink = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  const vlit = [ink(1, 0), ink(0, 1), [0.0, 0.0, 1, 0]];
  const vshade = [
    [1, 0.62, base, 0.35],
    [0.55, 1, base, 0.35],
    [0.55, 0.12, 1, 0.2],
  ];
  vlit[0][3] = 0.85;
  vlit[1][3] = 0.5;
  vlit[2][3] = 0.3;
  const DARK = [1, 1, 0];
  const PAPER = [0, 0, 0];
  const tint = k => vink[k].map(q => q * (k === 2 ? 1 : 0.42)); // 站对了，脚下着的颜色
  let line = DARK; // 踏板与桥配对用的图案，画在四角：有人站上去也看得见
  const glyph = (i, x, y, z, I, e) => decal(x, y, z, 0, e, e, 0, 0, I, 1, 14, i);
  // 拍子桥：有几个点，就还要等几拍；自己通着的时候没有点
  const beads = ([p, k], x, y, z, up) => {
    const n = (((k - s.seen.t) % p) + p) % p;
    const r = up ? 0.058 : 0.085;
    if (up) decal(x, y, z, 0, 0.39, 0.39, 0.012, 0.05, DARK, 1, 4, 5.2, 0.55); // 通着也带一圈虚线：认得出它会断
    for (let j = 0; j < n; j++) {
      const X = x + (j - (n - 1) / 2) * (up ? 0.18 : 0.26);
      const Y = y + (up ? 0.29 : 0); // 上面站着人也看得见
      if (up) decal(X, Y, z + 0.001, 0, r + 0.03, r + 0.03, 0, 0, PAPER, 1, 0);
      decal(X, Y, z + 0.002, 0, r, r, 0, 0, up ? DARK : line, 1, 0);
    }
  };
  // 印在地上的记号
  const chevrons = d => (x, y) => decal(x, y, 0.004, TURN[d], 0.3, 0.33, 0.05, 0, DARK, 1, 17);
  const SIGNS = {
    _: (x, y, z = 0.004, u = 1) => {
      decal(x, y, z, 0, 0.4 * u, 0.4 * u, 0.014, 0.05, DARK, 1, 3);
      decal(x, y, z, 0, 0.27 * u, 0.12 * u, 0.02 * u, 0, DARK, 1, 15);
    },
    '~': (x, y) => decal(x, y, 0.004, 0, 0.42, 0.42, 0.024, 0.05, DARK, 1, 16, 0.2, 0.05),
    '^': chevrons(0),
    '>': chevrons(1),
    v: chevrons(2),
    '<': chevrons(3),
    '@': (x, y, z = 0.004, u = 1) => {
      decal(x, y, z, 0, 0.4 * u, 0.4 * u, 0, 0, DARK, 1, 0);
      decal(x, y, z + 0.001, 0, 0.3 * u, 0.3 * u, 0.028 * u, 0.1, PAPER, 1, 18);
    },
    x: (x, y) => {
      for (const [k, d] of [
        [0, 1],
        [1, 3],
      ]) {
        const Y = y + (k ? 0.2 : -0.2);
        const [dx] = DIRS[d];
        decal(x - dx * 0.07, Y, 0.004, 0, 0.25, 0.045, 0.045, 0, vink[k], 1, 7, 1);
        decal(x + dx * 0.24, Y, 0.0045, TURN[d], 0.13, 0.13, 0, 0, vink[k], 1, 6);
      }
    },
  };
  const framed = i => '_@'.includes(C.cells[i].c) && C.mark.includes(i); // 有人的靶子正压在休止、记号格上
  s.build = now => {
    blocks.length = rings.length = decals.length = overs.length = 0;
    const top = ink(0, 0);
    const side = s.side ?? [night ? 0.45 : 0.3, 0.78, base, 0.9];
    const G = -TILE_H;
    line = s.line ?? [1, 1, 0];
    C.cells.forEach(({ x, y, c }, i) => {
      const b = C.bridge[i];
      const g = C.gate[i];
      const z = G;
      if (b || g) {
        const t = back(clamp(bridgeT[i]));
        const bi = b < 16 ? Math.log2(b) : Math.log2(b >> 4);
        const inv = b >= 16;
        const h = TILE_H * t;
        if (h <= 0.012) bare(x, y, -0.021, 0.455, s.base ?? [0, 0, 0]); // 断着的桥是个洞：洞里只有底色，不透底图和影子
        if (h > 0.012) block(x, y, z, 0.43, 0.43, h, 0.06, top, side);
        else decal(x, y, -0.02, 0, 0.4, 0.4, 0.018, 0.05, line, 1, 4, 5.2, 0.55);
        const zt = h > 0.012 ? z + h + 0.004 : -0.02;
        if (inv)
          decal(
            x,
            y,
            zt,
            0,
            h > 0.012 ? 0.345 : 0.3,
            h > 0.012 ? 0.345 : 0.3,
            0.018,
            0.03,
            h > 0.012 ? DARK : line,
            1,
            3,
          ); // 反桥的记号：里面多一道方框，通着断着都带
        if (g) beads(g, x, y, zt, h > 0.012);
        else glyph(bi, x, y, zt, h > 0.012 ? DARK : line, h > 0.012 ? 0.375 : 0.34);
        return;
      }
      block(x, y, z, GAP, GAP, TILE_H, 0.07, top, side);
      if (!framed(i)) SIGNS[c]?.(x, y);
      if (C.pedal[i]) {
        const h = 0.075 * (1 - 0.72 * pedalT[i]);
        block(x, y, 0, 0.41, 0.41, h, 0.06, ink(1, 1), [1, 1, base, 0], 0.02);
        glyph(Math.log2(C.pedal[i]), x, y, h + 0.004, [0, 0, 0], 0.355);
      }
    });
    // 对位标：印刷用的 ⊕，圆的大小与各自声部的底面相同。站上去，整格着色
    const pins = [];
    const chips = [];
    C.mark.forEach((m, v) => {
      const { x, y } = cell(m);
      const k = skin[v];
      const ped = C.pedal[m];
      const z = (ped ? 0.075 * (1 - 0.72 * pedalT[m]) : 0) + 0.008;
      const h = homeT[v];
      const g = Math.max(s.glow[v], h);
      const p = h ? 0 : Math.sin(clamp(s.beat / 0.34) * Math.PI) * 0.05;
      const sign = framed(m) && SIGNS[C.cells[m].c]; // 压在记号上：圈放大，记号缩小了套在里面，不然叠成一团，两样都认不出
      const r0 = sign ? 0.375 : ped && k === 1 ? 0.25 : RADII[k][0]; // 蓝圈压在踏板上要缩一圈，不然四角的花纹全被盖住，认不出是踏板
      const R = r0 + p;
      const I = vink[k];
      // 标记被别的棋子盖严了：在格子左下角别一个小的，不然不知道这里还有一个。站对了、整格着了色的不用；踏板着不了色，还是要
      const size = ped ? Math.min(r0, 0.37) : r0;
      const lid = (a, w) =>
        w !== v &&
        Math.hypot(a.x - x, a.y - y) < 0.5 &&
        (ped ? h > 0 || RADII[skin[w]][0] + 0.05 >= size : !h && RADII[skin[w]][0] >= size);
      if (actors.some(lid) && !s.ghost?.includes(m)) pins.push([x, y, z, k]);
      if (ped && k < 2) decal(x, y, z - 0.002, 0, R + 0.045, R + 0.045, 0, 0, PAPER, 1, 0); // 踏板是深色的，先垫一块白
      if (h > 0) decal(x, y, z - 0.003, 0, 0.47 * h, 0.47 * h, 0, 0.07, tint(k), ped ? 0 : 1, 2);
      if (k === 2 && ped) {
        const Y = [0, 1, 1];
        decal(x, y, z, 0, 0.37, 0.37, 0, 0, [0, 0, 1], 1, 0);
        decal(x, y, z + 0.001, 0, 0.37 + p, 0.37 + p, 0.018 + g * 0.01, 0, Y, 1, 1);
        decal(x, y, z + 0.001, 0, 0.285 + p, 0.285 + p, 0.018 + g * 0.01, 0, Y, 1, 1);
        decal(x, y, z + 0.001, 0, 0.37, 0.37, 0.015 + g * 0.012, 0, Y, 1, 5);
        return;
      } // 压在踏板上：黄色垫成圆盘，四角留给踏板的图案
      if (k === 2) {
        const Y = [0, 1, 1];
        const r = RADII[2][1] + p;
        if (!h) decal(x, y, z - 0.003, 0, 0.47, 0.47, 0, 0.07, [0, 0, 1], 1, 2);
        decal(x, y, z, 0, R, R, 0.016 + g * 0.01, 0, Y, 1, 1);
        decal(x, y, z, 0, r, r, 0.016 + g * 0.01, 0, Y, 1, 1);
        decal(x, y, z, 0, 0.455, 0.455, 0.013 + g * 0.012, 0, Y, 1, 5);
        return;
      } // 黄墨只填色，形状靠蓝版：双圆加十字
      const cross = () => decal(x, y, z, 0, 0.455, 0.455, 0.015 + g * 0.018, 0, I, 1, 5);
      if (sign) {
        cross();
        decal(x, y, z, 0, R, R, 0, 0, h > 0 ? tint(k) : PAPER, 1, 0);
        sign(x, y, z, 0.66);
      }
      decal(x, y, z, 0, R, R, 0.027 + g * 0.02, 0, I, 1, 1);
      if (!sign) cross();
    });
    const w = (now - s.burst) / BURST;
    if (w >= 0 && w < 1)
      C.mark.forEach((m, v) => {
        const { x, y } = cell(m);
        for (const lag of [0.24, 0]) {
          const t = clamp((w - lag) / (1 - lag));
          const R = 0.42 + 0.95 * ease(t);
          const thick = 0.085 * (1 - t);
          if (t <= 0) continue;
          decal(x, y, 0.09, 0, R + 0.02, R + 0.02, thick + 0.02, 0, PAPER, 1, 1); // 底下垫一圈白，落在同色的底图上也看得见
          decal(x, y, 0.091, 0, R, R, thick, 0, vink[skin[v]], 1, 1);
        }
      });
    const late = []; // 要压在棋子前面的：[先画的底, 后画的记号]，等棋子画完再画
    const taken = (x, y) => actors.some(a => Math.hypot(a.x - x, a.y - y) < 0.5);
    // 头三关：接下来要走的路。每一格上画着走到这儿要按的键，头一个画成键帽：接下来就按它
    s.trail.forEach(([i, d, who], n) => {
      const A = cell(i);
      const to = C.next[d][i];
      const { x, y } = cell(to);
      const [dx, dy] = DIRS[d];
      const I = vink[skin[who]];
      const z = 0.012 + (C.pedal[to] ? 0.075 * (1 - 0.72 * pedalT[to]) : 0); // 踏板是凸起来的
      for (const k of [0.3, 0.7]) decal(A.x + dx * k, A.y + dy * k, z, 0, 0.04, 0.04, 0, 0, I, 1, 0);
      if (n) {
        decal(x, y, z, 0, 0.17, 0.17, 0, 0, PAPER, 1, 0); // 压在靶子上的，先垫白
        decal(x, y, z + 0.001, TURN[d], 0.11, 0.11, 0, 0, I, 1, 6);
        return;
      }
      const key = (X, Y, Z, u) => {
        decal(X, Y + 0.025 * u, Z, 0, 0.21 * u, 0.235 * u, 0, 0.06 * u, DARK, 1, 2);
        decal(X, Y, Z + 0.001, 0, 0.18 * u, 0.18 * u, 0, 0.04 * u, PAPER, 1, 2);
        decal(X, Y, Z + 0.002, TURN[d], 0.12 * u, 0.12 * u, 0, 0, DARK, 1, 6);
      };
      // 那一格现在站着人：顺着视线抬到他前面，挂在格子左上角
      if (taken(x, y))
        late.push([() => {}, () => key(x - 0.33, y - 0.33 + 0.7 * Math.sin(TILT), z + 0.7 * Math.cos(TILT), 0.85)]);
      else key(x, y, z, 1);
    });
    if (s.paths)
      s.paths.forEach((list, v) => {
        const o = (v - (s.paths.length - 1) / 2) * 0.11;
        for (const [f, t, t0] of list) {
          const A = cell(f);
          const B = cell(t);
          const k = clamp((now - t0) / 150);
          over(
            (A.x + B.x) / 2 + o,
            (A.y + B.y) / 2 + o,
            0.012,
            Math.atan2(B.y - A.y, B.x - A.x),
            0.5,
            0.085,
            0.085,
            0,
            vink[skin[v]],
            0.9,
            7,
            k,
          );
        }
      });
    // 提示：垫一块白，画一圈虚线，中间是谁就画谁的样子；两个人同在一格就并排画。
    // 那一格现在站着棋子的，圈和记号都会被挡住：等棋子画完，顺着视线抬到它前面再画，记号挂到格子右上角。
    // 格子上本来就印着东西的，也不垫白，不然踏板、记号格看着都成了白格
    for (const i of new Set(s.ghost)) {
      const { x, y } = cell(i);
      const who = skin.filter((_, v) => s.ghost[v] === i);
      const on = taken(x, y);
      const side = on || C.cells[i].c !== '.';
      const up = on ? 0.7 : 0;
      const z = (C.pedal[i] ? 0.075 * (1 - 0.72 * pedalT[i]) : 0) + 0.02 + up * Math.cos(TILT);
      const y1 = y + up * Math.sin(TILT);
      const hoop = () => {
        if (side) decal(x, y1, z, 0, 0.42, 0.42, 0.04, 0, PAPER, 1, 1);
        else decal(x, y1, z, 0, 0.44, 0.44, 0, 0, PAPER, 1, 0);
        decal(x, y1, z + 0.001, 0, 0.42, 0.42, 0.022, 0, DARK, 1, 13, 12, 0.6);
      };
      const names = () =>
        who.forEach((k, j) => {
          const X = side ? x + 0.34 - j * 0.32 : x + (j - (who.length - 1) / 2) * 0.27;
          const Y = side ? y1 - 0.36 : y1;
          const u = side ? 0.62 : who.length > 1 ? 0.72 : 1;
          if (side) decal(X, Y, z + 0.002, 0, 0.185, 0.185, 0, 0, DARK, 1, 0);
          if (side) decal(X, Y, z + 0.003, 0, 0.165, 0.165, 0, 0, PAPER, 1, 0);
          if (k === 0) decal(X, Y, z + 0.004, 0, 0.15 * u, 0.15 * u, 0, 0, vink[0], 1, 0);
          else decal(X, Y, z + 0.004, 0, 0.2 * u, 0.2 * u, 0.034 * u, 0, vink[k], 1, 1);
          if (k === 2) decal(X, Y, z + 0.005, 0, 0.215 * u, 0.215 * u, 0.008, 0, DARK, 1, 1);
        });
      if (on) late.push([hoop, names]);
      else [hoop, names].forEach(f => f());
    }
    // 走不通的那一边立一小段墙：空处也是墙。深边白芯，底色是红是蓝是黑都看得见
    const fence = (i, d, up) => {
      const [dx, dy] = DIRS[d];
      const { x, y } = cell(i);
      const slab = (e, h, lit, shade) =>
        block(x + dx * 0.5, y + dy * 0.5, 0, dx ? e : 0.33 + e, dy ? e : 0.33 + e, h, 0.03, lit, shade, 0.01);
      slab(0.075, 0.02 + 0.2 * up, ink(1, 1), [1, 1, base, 0]);
      slab(0.035, 0.03 + 0.2 * up, ink(0, 0), ink(0, 0));
    };
    // 声部。撞上了，墙就弹起来一下
    actors.forEach((a, v) => {
      const w = a.bump && a.d >= 0 ? (now - a.t0) / s.wall : 1;
      if (w < 1)
        fence(
          a.from,
          a.d,
          Math.sin(Math.min(1, w * 1.6) * Math.PI * 0.5) * (w > 0.55 ? 1 - ease((w - 0.55) / 0.45) : 1),
        );
      const k = skin[v];
      const [R0, r0, h, bev] = RADII[k];
      const [R, r] = [R0 * a.grow, r0 * a.grow];
      const z = a.z;
      const under = pedalT[a.to]; // 站在深色踏板上，脚下垫一圈白；有人在这儿站对了，垫的就是那个人的颜色
      const home = C.mark.findIndex((m, w) => m === a.to && homeT[w] > 0.5);
      if (under > 0.02 && k < 2) {
        const e = R + 0.05 * under;
        decal(a.x, a.y, z + 0.007, 0, e, e, 0, 0, home < 0 ? PAPER : tint(skin[home]), 1, 0);
      }
      if (k === 0) block(a.x, a.y, z, R0 * a.sx, R0 * a.sx, h * a.sz, R0 * a.sx, vlit[0], vshade[0], bev);
      else {
        ring(a.x, a.y, z, R0 * a.sx, r0 * a.sx, h * a.sz, vlit[k], vshade[k], bev);
        if (k === 2) decal(a.x, a.y, z + 0.006, 0, R + 0.028, R + 0.028, 0.016, 0, DARK, 1, 1);
      } // 黄墨在白纸上太浅，套一圈深色
    });
    for (const [x0, y0, z0, k] of pins) {
      const x = x0 - 0.35;
      const y = y0 + 0.35 + 0.3 * Math.sin(TILT); // 顺着视线抬起来，不让黄环的边挡住
      const z = z0 + 0.3 * Math.cos(TILT);
      const I = k === 2 ? DARK : vink[k];
      decal(x, y, z, 0, 0.175, 0.175, 0, 0, DARK, 1, 0);
      decal(x, y, z + 0.001, 0, 0.153, 0.153, 0, 0, k === 2 ? vink[2] : PAPER, 1, 0);
      decal(x, y, z + 0.002, 0, 0.08, 0.08, 0.021, 0, I, 1, 1);
      decal(x, y, z + 0.002, 0, 0.128, 0.128, 0.013, 0, I, 1, 5);
    }
    late.forEach(q => q[0]());
    if (s.showNext)
      s.queue.forEach(q => {
        // 回声下一步：画在环口里；前面没路，格子边上就立着一段墙；还没轮到它就画三个点
        const a = actors[q.v];
        if (!a || (q.d < 0 && !q.wait)) return;
        const mates = actors.filter((b, w) => w !== q.v && Math.hypot(b.x - a.x, b.y - a.y) < 0.5).length;
        const k = skin[q.v];
        const lone = !mates && k !== 0;
        const z = a.z + (lone ? RADII[k][2] * 0.55 : 0.47);
        const side = mates && V > 2 ? (k === 2 ? 0.16 : -0.16) : 0;
        const x = a.x;
        const y = a.y - side;
        const u = V > 2 && mates ? 0.8 : 1;
        const I = lone ? DARK : [0, 0, 0];
        const f = q.d >= 0 && s.fly.find(f => f.v === q.v);
        const t = f ? clamp((now - f.t0) / s.pace) : 1;
        if (!lone)
          decal(x, y, z, 0, 0.165 * u, 0.165 * u, 0, 0, k === 1 ? [0.55, 1, 0] : k === 0 ? [1, 0.62, 0] : DARK, 1, 0);
        else decal(a.x, a.y, a.z + 0.012, 0, RADII[k][1] * a.sx, RADII[k][1] * a.sx, 0, 0, [0, 0, 0], 1, 0); // 环口垫白，箭头不和踏板图案打架
        const old = t < 1 && a.d >= 0 && now - a.t0 < a.dur; // 它这一步走的是圈里原来那个箭头：走完再空出来等新的
        if (t < 1) {
          const me = actors[0];
          const e = t * t * (3 - 2 * t);
          const X = mix(me.x, x, e);
          const Y = mix(me.y, y, e);
          const Z = mix(me.z + RADII[skin[0]][2], z, e) + Math.sin(t * Math.PI) * 0.3 + 0.05;
          chips.push([X, Y, Z, mix(TURN[f.d], TURN[f.to], e)]); // 上下反着的回声，箭头在路上翻过来
          if (!old) return;
        }
        if (q.wait && !old) {
          for (const i of [-1, 0, 1]) decal(x + i * 0.092 * u, y, z + 0.004, 0, 0.03 * u, 0.03 * u, 0, 0, I, 1, 0);
          return;
        }
        const way = old ? a.d : q.d;
        const two = (q.n ?? 1) > 1; // 快板的回声一步两格：两个箭头
        if (!old && q.stop) fence(a.to, q.d, 0.3 * (f ? clamp((now - f.t0 - s.pace) / 120) : 1));
        const rot = TURN[way];
        const pop = f && !old ? 1 + 0.5 * clamp(1 - (now - f.t0 - s.pace) / 160) : 1; // 刚落进圈里，鼓一下
        const e = (two ? 0.084 : 0.105) * u * pop;
        const [dx, dy] = two ? DIRS[way].map(q => q * 0.07 * u) : [0, 0];
        decal(x - dx, y - dy, z + 0.004, rot, e, e, 0, 0, I, 1, 6);
        if (two) decal(x + dx, y + dy, z + 0.004, rot, e, e, 0, 0, I, 1, 6);
      });
    late.forEach(q => q[1]());
    for (const [x, y, z, rot] of chips) {
      decal(x, y, z, 0, 0.2, 0.2, 0, 0, PAPER, 1, 0);
      decal(x, y, z + 0.002, 0, 0.175, 0.175, 0, 0, vink[skin[0]], 1, 0);
      decal(x, y, z + 0.004, rot, 0.1, 0.1, 0, 0, PAPER, 1, 6);
    }
    return {
      blocks: new Float32Array(blocks),
      rings: new Float32Array(rings),
      decals: new Float32Array(decals),
      overs: new Float32Array(overs),
      groundZ: -TILE_H,
    };
  };
  // 名牌贴在哪：声部的头顶上，一格的前沿，或者（第三项写了 1）一格的右边
  s.spot = at => {
    if (typeof at !== 'number') return at[2] ? [at[0] + 0.5, at[1], 0] : [at[0], at[1] + GAP, -TILE_H];
    const a = actors[at];
    const [R, , h] = RADII[skin[at]];
    return [a.x, a.y - R * 0.86, a.z + h];
  };
  // 把棋盘摆进屏幕上的一块地方 [左, 上, 右, 下]，能放多大放多大
  s.fit = (w, h, [l, t, r, b]) => ({
    scale: Math.min(
      (r - l) / (C.w + 0.6),
      (b - t) / ((C.h + 0.4) * Math.cos(TILT) + 0.55),
      clamp(Math.min(h > w ? w * 1.6 : w, h * 1.6) / 11, 84, 150),
    ),
    ox: (l + r - w) / 2,
    oy: (t + b - h) / 2,
  });
  s.camera = (w, h, lens) => {
    const cam = camera({ cx: (C.w - 1) / 2, cy: (C.h - 1) / 2, tilt: TILT, w, h, ...lens });
    cam.bounds = [-0.6, -0.6, C.w - 0.4, C.h - 0.4];
    return cam;
  };
  // 有没有哪一格（连同站在上面的棋子）伸进了屏幕上的矩形 q
  s.under = (cam, q) =>
    C.cells.some(({ x, y }) => {
      const [l, t] = cam.project(x - GAP, y - GAP, 0.5);
      const [r, b] = cam.project(x + GAP, y + GAP, -TILE_H);
      return r > q.left && l < q.right && b > q.top && t < q.bottom;
    });
  return s;
}
