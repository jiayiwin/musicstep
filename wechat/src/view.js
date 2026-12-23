// 小游戏版的画面。只有一块屏幕画布：底下是原来的印刷，上面盖几张贴图（谱带、关名、字条、按钮），全是画出来的。
// 界面拆成几小张，哪张变了只重传哪张。
import { createPress } from './press.js';
import { translate, quirk } from './gl1.js';
import { createStrip } from './strip.js';
import { cv, P, makeCanvas, trouble } from './plat.js';

export { cv, P };
// 印刷只问「画多大、印到哪」。平时就是屏幕；量快慢、比画面时印到旁边一张贴图上，不去动屏幕画布的大小
const room = { width: 1, height: 1, to: null };
export function fine(dpr) {
  // 画多细。整个游戏只在开场定一次
  P.dpr = dpr;
  cv.width = room.width = Math.round(P.W * dpr);
  cv.height = room.height = Math.round(P.H * dpr);
}
export const press = createPress(room);
if (!press) trouble('这台手机拿不到 WebGL', '');
const { gl } = press;

const shader = (type, src) => {
  const s = gl.createShader(type);
  gl.shaderSource(s, translate('#version 300 es\nprecision highp float;' + src, type === gl.FRAGMENT_SHADER).s);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error('界面着色器：' + gl.getShaderInfoLog(s));
  return s;
};
const prog = gl.createProgram();
gl.attachShader(
  prog,
  shader(gl.VERTEX_SHADER, 'layout(location=0) in vec2 p;uniform vec4 r;out vec2 v;void main(){v=p;vec2 q=r.xy+p*r.zw;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}'),
);
gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, 'in vec2 v;uniform sampler2D t;uniform float k;out vec4 c;void main(){vec4 a=texture(t,v);c=vec4(a.rgb*mix(1.,a.a,k),a.a);}'));
gl.bindAttribLocation(prog, 0, 'p');
gl.linkProgram(prog);
const at = Object.fromEntries(['r', 't', 'k'].map(k => [k, gl.getUniformLocation(prog, k)]));
const vao = gl.createVertexArray();
gl.bindVertexArray(vao);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
gl.bindVertexArray(null);

// 在旁边一张 w×h 的贴图上画，f 里照常 render、读像素
export function aside(w, h, f) {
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
const soft = () => {
  for (const f of ['MIN', 'MAG']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${f}_FILTER`], gl.LINEAR);
  for (const q of ['S', 'T']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_WRAP_${q}`], gl.CLAMP_TO_EDGE);
};

const layers = {};
const layer = k => layers[k] ?? (layers[k] = { cv: makeCanvas(), t: gl.createTexture(), at: null, dirty: true });
// 重画一张：f(x) 里照旧用整个屏幕的坐标。返回这张画布
export function paper(k, [x, y, w, h], f) {
  const L = layer(k);
  L.at = [x, y, w, h];
  L.dirty = true;
  const [a, b] = [Math.max(1, Math.round(w * P.dpr)), Math.max(1, Math.round(h * P.dpr))];
  if (L.cv.width !== a || L.cv.height !== b) {
    L.cv.width = a;
    L.cv.height = b;
  }
  const g = L.cv.getContext('2d');
  g.setTransform(P.dpr, 0, 0, P.dpr, -x * P.dpr, -y * P.dpr);
  g.clearRect(x, y, w, h);
  f(g);
  return L.cv;
}
export const strip = createStrip(layer('strip').cv);
export const stripAt = r => {
  layer('strip').at = r;
  layer('strip').dirty = true;
};
function lay(L) {
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, L.t);
  if (L.dirty) {
    L.dirty = false;
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, L.cv);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    soft();
  }
  const [x, y, w, h] = L.at;
  gl.useProgram(prog);
  gl.uniform1i(at.t, 0);
  gl.uniform1f(at.k, quirk.premul ? 0 : 1);
  gl.uniform4f(at.r, x / P.W, y / P.H, w / P.W, h / P.H);
  gl.bindVertexArray(vao);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.bindVertexArray(null);
}
// 把点到名的几张按顺序盖上去。only = 底下没有别的画面，先擦干净
export function cover(names, only = false) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, cv.width, cv.height); // 印海报时改过
  gl.disable(gl.DEPTH_TEST);
  if (only) {
    gl.clearColor(1, 1, 1, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  gl.enable(gl.BLEND);
  gl.blendEquation(gl.FUNC_ADD);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  for (const k of names) if (layers[k]?.at) lay(layers[k]);
  gl.disable(gl.BLEND);
}
