// 合成。底下是印刷画的画面，上面把 box.js 排好的一张张图层当贴图盖上去：哪张变了只重画、重传哪张。
// 淡入淡出、放大、摊开、滚动、换纸时整页往上走，都是挪贴图，不用重画。
import { P, cv as screen, makeCanvas, now } from './plat.js';
import { translate, quirk } from './gl1.js';
import { document, stir, live } from './dom.js';
import { layers, lapsed, draw, pinned } from './box.js';
import { sunk } from './marks.js';

// 印刷只问「画多大、印到哪」。平时就是屏幕；量快慢、比画面时印到旁边一张贴图上，不去动屏幕画布的大小
export const room = { width: 1, height: 1, to: null };
export function fine(dpr) {
  // 画多细。整个游戏只在开场定一次
  P.dpr = dpr;
  screen.width = room.width = Math.round(P.W * dpr);
  screen.height = room.height = Math.round(P.H * dpr);
}

let gl = null;
let at = null;
let vao = null;
let prog = null;
function begin(press) {
  ({ gl } = press);
  const shader = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, translate('#version 300 es\nprecision highp float;' + src, type === gl.FRAGMENT_SHADER).s);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error('界面着色器：' + gl.getShaderInfoLog(s));
    return s;
  };
  prog = gl.createProgram();
  // r = 盖在屏幕的哪一块，s = 取贴图的哪一块，m = 1 用贴图 / 0 纯色，c = 颜色和透明度，k = 要不要自己乘透明度
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, 'layout(location=0) in vec2 p;uniform vec4 r;uniform vec4 s;out vec2 v;void main(){v=s.xy+p*s.zw;vec2 q=r.xy+p*r.zw;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}'));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, 'in vec2 v;uniform sampler2D t;uniform float m;uniform float k;uniform vec4 c;out vec4 o;void main(){vec4 a=mix(vec4(1.),texture(t,v),m);o=vec4(a.rgb*mix(1.,a.a,k),a.a)*c;}'));
  gl.bindAttribLocation(prog, 0, 'p');
  gl.linkProgram(prog);
  at = Object.fromEntries(['r', 's', 't', 'm', 'k', 'c'].map(k => [k, gl.getUniformLocation(prog, k)]));
  vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
}
const soft = () => {
  for (const f of ['MIN', 'MAG']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${f}_FILTER`], gl.LINEAR);
  for (const q of ['S', 'T']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_WRAP_${q}`], gl.CLAMP_TO_EDGE);
};
// 在旁边一张 w×h 的贴图上画，f 里照常 render、读像素
export function aside(press, w, h, f) {
  if (!gl) begin(press);
  const keep = { ...room };
  const t = gl.createTexture();
  const b = gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
  soft();
  gl.bindFramebuffer(gl.FRAMEBUFFER, b);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  Object.assign(room, { width: w, height: h, to: b });
  try {
    return f();
  } finally {
    Object.assign(room, keep);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(b);
    gl.deleteTexture(t);
  }
}

// 用完的大画布把内存还回去，不等系统来收。晚几帧再收：有的画布把 drawImage 攒到一帧末尾才真的画，当场收掉就画空了
const bin = [];
export const drop = c => c && bin.push([c, 3]);
function empty() {
  for (let i = bin.length; i--; )
    if (!--bin[i][1]) {
      const [[c]] = bin.splice(i, 1);
      c.width = c.height = 1;
    }
}
function free(L) {
  if (L.tex) gl.deleteTexture(L.tex);
  drop(L.cv);
  L.tex = L.cv = L.src = null;
  L.stale = true;
}
// 印得很细、现在只贴成一小张的（组曲里放过的那些），换成一张小的，省内存。一半一半地缩，才不起毛
function shrink(c, w) {
  let a = c;
  while (a.width > w) {
    const b = makeCanvas();
    b.width = Math.max(w, Math.ceil(a.width / 2));
    b.height = Math.max(1, Math.round((b.width * c.height) / c.width));
    b.getContext('2d').drawImage(a, 0, 0, b.width, b.height);
    a = b;
  }
  return a;
}

let ink = false; // 谱带重画过，要重传
export const inked = () => (ink = true);
const tones = new Map();
// 颜色 → 预乘过透明度的四个数
function tone(s) {
  if (!tones.has(s)) {
    const m = /rgba?\(([^)]+)\)/.exec(s);
    const [r, g, b, a = 1] = m ? m[1].split(',').map(Number) : [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
    tones.set(s, [(r / 255) * a, (g / 255) * a, (b / 255) * a, a]);
  }
  return tones.get(s);
}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const quick = t => 1 - (1 - t) ** 4;
const easy = t => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
let moving = false; // 减少动画的时候，淡入淡出、放大都一步到位
// 正在放大、缩小的那一块，现在放大到几倍
function swell(n, t) {
  const to = n.s.zoom;
  const q = (n.swell = n.swell ?? { now: to, from: to, to, at: -1e9 });
  if (q.to !== to) Object.assign(q, { from: q.now, to, at: t });
  q.now = moving ? q.from + (q.to - q.from) * quick(clamp((t - q.at) / 500)) : to;
  return q.now;
}
// 一张图层现在盖在屏幕的哪里（设备像素）、露出多少
function seat(L, up, t) {
  const { n, host, ride } = L;
  const { s } = n;
  const B = s.flat || s.raw || s.tape ? 0 : (s.bleed ?? 0);
  const k = P.dpr;
  const lift = L.lifts ? up : 0;
  const dy = lift - (host ? (s.pin ? pinned(n, host.sc) : host.sc) : 0);
  let x = n.x - B + n.tx + (n.along ? n.along * n.up.w : 0);
  let y = n.y - B + n.ty + dy;
  let w = n.w + 2 * B;
  let h = n.h + 2 * B;
  let snap = true;
  if (ride) {
    const z = swell(ride, t);
    if (z !== 1) {
      const [ox, oy] = ride.org ?? [0.5, 0.5];
      const [px, py] = [ride.x + ox * ride.w, ride.y + oy * ride.h + dy];
      [x, y, w, h] = [px + (x - px) * z, py + (y - py) * z, w * z, h * z];
      snap = z === ride.s.zoom;
    }
  }
  let [x0, y0, x1, y1] = [x * k, y * k, (x + w) * k, (y + h) * k];
  if (snap) {
    // 对齐到整像素，字才不糊
    [x0, y0] = [Math.round(x0), Math.round(y0)];
    [x1, y1] = L.cv && !ride ? [x0 + L.cv.width, y0 + L.cv.height] : [Math.round(x1), Math.round(y1)];
  }
  const clip = host ? [host.x * k, (host.y + lift) * k, (host.x + host.w) * k, (host.y + host.h + lift) * k] : [0, 0, room.width, room.height];
  if (n.roll) {
    const p = moving ? clamp((t - n.roll.at) / n.roll.ms) : 1;
    if (p < 1) clip[3] = Math.min(clip[3], (n.y + n.ty + dy + (n.h + B) * easy(p)) * k);
    else n.roll = null;
  }
  return { x0, y0, x1, y1, clip };
}
const out = ({ x0, y0, x1, y1, clip }, by) => Math.min(x1, clip[2]) <= Math.max(x0, clip[0]) || Math.min(y1, clip[3], room.height) + by <= Math.max(y0, clip[1], 0) || y0 - by >= room.height;

// 重画、重传一张
function refresh(L) {
  const { n } = L;
  const { s } = n;
  let src = null;
  if (s.raw || s.tape) src = n.pic;
  else {
    L.cv = L.cv ?? makeCanvas();
    draw(L, L.cv, P.dpr);
    src = L.cv;
  }
  L.stale = false;
  L.src = src;
  if (!src) return;
  const first = !L.tex;
  if (first) L.tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, L.tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  if (first) soft();
}
const wants = L => !L.n.s.flat && (L.stale || !L.tex || ((L.n.s.raw || L.n.s.tape) && L.src !== L.n.pic) || (L.n.s.tape && ink));

let last = now();
export const tally = { up: 0 }; // 重画、重传过几张，测试和体检看
// 每一帧都要盖：画面没变也重印一遍底图。官方答复过，屏幕画布不画的那一帧，有的手机会黑掉或花掉
export function compose(press, drew) {
  if (!gl) begin(press);
  empty();
  live.flush();
  const t = now();
  const dt = Math.min(100, t - last);
  last = t;
  moving = !document.documentElement.cls.has('still');
  lapsed().forEach(free);
  const up = document.body.cls.has('leaving') ? stir.lift : 0;
  const tap = Math.round(sunk(t) * 10);
  const show = [];
  const near = [];
  for (const L of layers) {
    const { n } = L;
    const { s } = n;
    const op = (s.op ?? 1) * n.dim;
    if (L.alpha === null || !s.fade || !moving) L.alpha = op;
    else L.alpha = L.alpha < op ? Math.min(op, L.alpha + dt / s.fade) : Math.max(op, L.alpha - dt / s.fade);
    if (s.beat && L.tap !== tap) [L.tap, L.stale] = [tap, true]; // 键帽自己在按
    const q = seat(L, up, t);
    if (L.alpha <= 0.004 || out(q, 0)) {
      if (L.host && !out(q, room.height * 0.6)) near.push(L);
      else if (L.tex && out(q, room.height * 2)) free(L);
      continue;
    }
    if (wants(L)) {
      refresh(L);
      tally.up++;
      near.length = 0;
      Object.assign(q, seat(L, up, t)); // 画布刚量好大小，对齐重算一遍
    }
    show.push([L, q]);
    // 放过的、已经收小的，换成小图
    if (s.raw && L.ride && L.ride.s.zoom === 1 && L.ride.swell.now === 1 && !n.roll && n.pic.width > n.w * P.dpr * 1.5) {
      const old = n.pic;
      n.pic = shrink(old, Math.ceil(n.w * P.dpr));
      drop(old);
    }
  }
  ink = false;
  // 马上要滚出来的，闲着的时候先画好，一帧一张
  const next = near.find(wants);
  if (next) refresh(next);

  const [L0, q0] = show.find(([L, q]) => L.n.s.flat && L.alpha >= 1 && tone(L.n.s.flat)[3] === 1 && q.x0 <= 0 && q.y0 <= 0 && q.x1 >= room.width && q.y1 >= room.height) ?? [];
  if (!drew && !L0) press.reprint();
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, room.width, room.height); // 印海报时改过
  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendEquation(gl.FUNC_ADD);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(prog);
  gl.uniform1i(at.t, 0);
  gl.uniform1f(at.k, quirk.premul ? 0 : 1);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindVertexArray(vao);
  let under = !!L0; // 被整屏盖住的那几张不用画
  for (const [L, q] of show) {
    if (L === L0) under = false;
    if (under) continue;
    const { flat } = L.n.s;
    if (!flat && !L.src) continue;
    const { x0, y0, x1, y1, clip } = q === q0 ? { ...q } : q;
    const a = Math.max(x0, clip[0], 0);
    const b = Math.max(y0, clip[1], 0);
    const c = Math.min(x1, clip[2], room.width);
    const d = Math.min(y1, clip[3], room.height);
    if (c <= a || d <= b) continue;
    const [r, g, u, o] = flat ? tone(flat) : [1, 1, 1, 1];
    const e = L.alpha;
    if (!flat) gl.bindTexture(gl.TEXTURE_2D, L.tex);
    gl.uniform1f(at.m, flat ? 0 : 1);
    gl.uniform4f(at.c, r * e, g * e, u * e, o * e);
    gl.uniform4f(at.r, a / room.width, b / room.height, (c - a) / room.width, (d - b) / room.height);
    gl.uniform4f(at.s, (a - x0) / (x1 - x0), (b - y0) / (y1 - y0), (c - a) / (x1 - x0), (d - b) / (y1 - y0));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  gl.bindVertexArray(null);
  gl.disable(gl.BLEND);
}
