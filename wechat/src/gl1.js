// 用 WebGL1 画同一幅画，一个扩展都不用。网页版是 WebGL2；iPhone 的微信只有开了高性能模式才有 WebGL2，而且实例化绘制、
// 阴影贴图在那上面有官方记录的毛病，所以小游戏里一律走这条路。
// press.js 照旧按 WebGL2 的写法调用，这里翻译。五处换了办法：
//   实例化 → 一个一个画，每个的数据用一次 uniform4fv 传；深度贴图 → 深度拆进 RGBA 四个通道，着色器里自己比；
//   多重采样 → 不做（三倍屏上一个像素不到半根头发丝）；MAX 混合 → 相加，超过 1 的本来就会截掉；
//   软阴影 → 先取九个点，九个一样就不再细取：大片地面本来就没有影子边，省掉八成取样。
import { screen, makeCanvas, attempt, remark } from './plat.js';
export const SHADOW = 1024; // 官方建议手机上阴影图不超过 1024
const ATTR = /layout\(location=(\d)\)\s*in\s+(\w+)\s+(\w+);/g;
const FIRST = 3; // 从这一号属性起是「每个物件一份」的
const swap = (s, a, b) => {
  const t = s.replace(a, b);
  if (t === s) throw Error('着色器里找不到要换的：' + a);
  return t;
};
// 软阴影：(2r+1)² 个点 → 先取边角和正中九个
const thrifty = (s, r) =>
  swap(s, new RegExp(`for \\(int y = -${r}; y <= ${r}; y\\+\\+\\) for \\(int x = -${r}; x <= ${r}; x\\+\\+\\) (s \\+= .+?;)\\s*(s /= |return s / )(\\d+)\\.;`), (all, tap, end, n) => {
    const loop = (k, body) => `for (int y = -${k}; y <= ${k}; y++) for (int x = -${k}; x <= ${k}; x++) ${body}`;
    return `${loop(1, tap.replace('vec2(x, y)', `vec2(x, y) * ${r}.`))} if (s > .5 && s < 8.5) { s = 0.; ${loop(r, tap)} s /= ${n}.; } else s /= 9.; ${end.startsWith('return') ? 'return s;' : ''}`;
  });
const PACK = 'vec4 e=fract(gl_FragCoord.z*vec4(1.,255.,65025.,16581375.));gl_FragColor=e-e.yzww*vec4(1./255.,1./255.,1./255.,0.);';
const UNPACK = 'float dep(sampler2D t,vec2 p){return dot(texture2D(t,p),vec4(1.,1./255.,1./65025.,1./16581375.));}';
export function translate(src, frag) {
  const names = [];
  let s = src.replace(/#version 300 es\n?/, '').replace(/\/\/.*$/gm, ''); // 注释是中文，有的驱动见了非 ASCII 字符就编译失败
  if (/void main\(\)\{\}/.test(s)) s = s.replace('void main(){}', `void main(){${PACK}}`);
  s = s.replace(/precision highp sampler2DShadow;/g, '');
  if (!frag) {
    let many = 0;
    s = s
      .replace(ATTR, (_, n, t, k) => (+n < FIRST ? (names.push([+n, k]), `attribute ${t} ${k};`) : ((many = Math.max(many, n - FIRST + 1)), `\n#define ${k} uInst[${n - FIRST}]\n`)))
      .replace(/\b(flat )?out (vec\d|float)/g, 'varying $2');
    if (many) s = swap(s, 'precision highp float;', `precision highp float;\nuniform vec4 uInst[${many}];`);
  } else s = s.replace(/out vec4 (\w+);/, (_, k) => ((frag = k), '')).replace(/\b(flat )?in (vec\d|float) (\w+);/g, 'varying $2 $3;');
  if (/uSM/.test(s)) {
    s = thrifty(s, /uBg/.test(s) ? 3 : 2);
    s = s
      .replace('uniform sampler2DShadow uSM;', `uniform sampler2D uSM;${UNPACK}`)
      .replace(/float\(textureSize\(uSM, 0\)\.x\)/g, `${SHADOW}.`)
      .replace(/texture\(uSM, vec3\((.+?), c\.z\)\)/g, 'step(c.z, dep(uSM, $1))');
  }
  s = s.replace(/uniform mat3x2 (\w+);/g, 'uniform vec2 $1[3];').replace(/\btexture\(/g, 'texture2D(');
  // 尺寸不是二的幂的贴图不能照镜子重复，自己算
  if (/uBgFit/.test(s))
    s = s.replace('return (vS - o) * uBgFit.xy + uBgFit.zw;', 'vec2 q = (vS - o) * uBgFit.xy + uBgFit.zw; return 1. - abs(mod(q, 2.) - 1.);');
  if (/fwidth/.test(s)) s = s.replace('void main(){', 'uniform float uPx;\nvoid main(){').replace(/fwidth\(d\)/g, 'uPx');
  if (typeof frag === 'string') s = s.replace(new RegExp(`\\b${frag}\\s*=(?!=)`, 'g'), 'gl_FragColor =');
  return { s, names };
}
// 用到的名字一个个写明，不去遍历微信给的对象：那上面的方法未必列得出来。打包时会核对有没有写漏
export const CALLS =
  'activeTexture attachShader bindAttribLocation bindFramebuffer bindRenderbuffer bindTexture blendEquation blendFunc blendFuncSeparate checkFramebufferStatus clear clearColor compileShader createBuffer createFramebuffer createProgram createRenderbuffer createShader createTexture deleteFramebuffer deleteRenderbuffer deleteTexture depthFunc depthMask disable drawArrays enable framebufferRenderbuffer framebufferTexture2D getActiveUniform getError getExtension getParameter getProgramInfoLog getProgramParameter getShaderInfoLog getShaderParameter getShaderPrecisionFormat getUniformLocation pixelStorei readPixels renderbufferStorage shaderSource viewport'.split(' ');
export const NAMES =
  'ACTIVE_UNIFORMS ARRAY_BUFFER BLEND CLAMP_TO_EDGE COLOR_ATTACHMENT0 COLOR_BUFFER_BIT COMPILE_STATUS CULL_FACE DEPTH_ATTACHMENT DEPTH_BUFFER_BIT DEPTH_COMPONENT16 DEPTH_TEST DYNAMIC_DRAW ELEMENT_ARRAY_BUFFER FLOAT FRAGMENT_SHADER FRAMEBUFFER FRAMEBUFFER_COMPLETE FUNC_ADD HIGH_FLOAT LEQUAL LINEAR LINK_STATUS MAX_RENDERBUFFER_SIZE MAX_TEXTURE_SIZE NEAREST ONE ONE_MINUS_SRC_ALPHA RENDERBUFFER RENDERER RGBA SRC_ALPHA STATIC_DRAW TEXTURE0 TEXTURE1 TEXTURE_2D TEXTURE_MAG_FILTER TEXTURE_MIN_FILTER TEXTURE_WRAP_S TEXTURE_WRAP_T TRIANGLES TRIANGLE_STRIP UNPACK_FLIP_Y_WEBGL UNPACK_PREMULTIPLY_ALPHA_WEBGL UNSIGNED_BYTE UNSIGNED_SHORT VERSION VERTEX_SHADER'.split(' ');
export const quirk = { flip: true, premul: true }; // 把二维画布当贴图传的时候，上下翻转、透明度预乘管不管用
export function gl1() {
  const gl = screen;
  if (!gl) return null;
  const G = {};
  for (const k of CALLS) typeof gl[k] === 'function' ? (G[k] = gl[k].bind(gl)) : remark('显卡接口少了 ' + k);
  for (const k of NAMES) gl[k] === undefined ? remark('显卡接口少了 ' + k) : (G[k] = gl[k]);
  G.RGBA8 = gl.RGBA;
  G.MAX = gl.FUNC_ADD;
  G.MIRRORED_REPEAT = gl.CLAMP_TO_EDGE;
  G.isContextLost = () => typeof gl.isContextLost === 'function' && gl.isContextLost();
  // 顶点数组对象：自己记住每一组的摆法，用的时候重摆一遍
  let cur = null;
  let buf = null;
  G.createVertexArray = () => ({ on: [], idx: null });
  G.bindVertexArray = v => {
    cur = v;
    if (!v) return;
    for (let i = 0; i < FIRST; i++) {
      const a = v.on[i];
      if (a) {
        gl.bindBuffer(gl.ARRAY_BUFFER, a.b);
        gl.vertexAttribPointer(i, ...a.how);
        gl.enableVertexAttribArray(i);
      } else gl.disableVertexAttribArray(i);
    }
    if (v.idx) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, v.idx);
  };
  G.bindBuffer = (t, b) => {
    if (t === gl.ARRAY_BUFFER) buf = b;
    else if (cur) cur.idx = b;
    gl.bindBuffer(t, b);
  };
  const slot = i => cur.on[i] ?? (cur.on[i] = {});
  G.enableVertexAttribArray = i => slot(i);
  G.vertexAttribPointer = (i, ...how) => Object.assign(slot(i), { b: buf, how });
  G.vertexAttribDivisor = () => {};
  let each = null; // 一个个物件的数据
  G.bufferData = (t, d, how) => (how === gl.DYNAMIC_DRAW ? (each = d) : gl.bufferData(t, d, how));
  let now = null; // 正在用的着色器
  const inst = new Map(); // 着色器 → 它的 uInst 在哪
  G.useProgram = p => gl.useProgram((now = p));
  G.linkProgram = p => {
    gl.linkProgram(p);
    if (gl.getProgramParameter(p, gl.LINK_STATUS)) inst.set(p, gl.getUniformLocation(p, 'uInst'));
  };
  const hold = { 16: new Float32Array(16), 20: new Float32Array(20) };
  const one = (n, draw) => {
    const wide = each.length / n;
    const box = hold[wide];
    const at = inst.get(now);
    for (let k = 0, q = 0; k < n; k++) {
      for (let j = 0; j < wide; j++) box[j] = each[q++];
      gl.uniform4fv(at, box);
      draw();
    }
  };
  // 着色器里没用上的 uniform 没有位置，跳过；数组一律先装进 Float32Array 再给
  const f32 = v => (v instanceof Float32Array ? v : new Float32Array(v));
  G.uniform1f = (u, x) => u && gl.uniform1f(u, x);
  G.uniform1i = (u, x) => u && gl.uniform1i(u, x);
  G.uniform2f = (u, x, y) => u && gl.uniform2f(u, x, y);
  G.uniform4f = (u, x, y, z, w) => u && gl.uniform4f(u, x, y, z, w);
  G.uniform3fv = (u, v) => u && gl.uniform3fv(u, f32(v));
  G.uniform4fv = (u, v) => u && gl.uniform4fv(u, f32(v));
  G.uniformMatrix3fv = (u, _, v) => u && gl.uniformMatrix3fv(u, false, f32(v));
  G.uniformMatrix4fv = (u, _, v) => u && gl.uniformMatrix4fv(u, false, f32(v));
  G.drawElementsInstanced = (m, c, t, o, n) => one(n, () => gl.drawElements(m, c, t, o));
  G.drawArraysInstanced = (m, o, c, n) => one(n, () => gl.drawArrays(m, o, c));
  G.texStorage2D = (t, _, f, w, h) => gl.texImage2D(t, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  G.texParameteri = (t, k, v) => gl.texParameteri(t, k, v);
  G.uniformMatrix3x2fv = (u, _, v) => u && gl.uniform2fv(u, f32(v));
  // 传一张二维画布。要翻转而它不会翻，就先自己画一张倒过来的
  let flip = false;
  G.pixelStorei = (k, v) => {
    if (k === gl.UNPACK_FLIP_Y_WEBGL) flip = v;
    gl.pixelStorei(k, v);
  };
  G.texImage2D = (...a) => {
    if (a.length === 6 && flip && !quirk.flip) {
      const c = makeCanvas();
      c.width = a[5].width;
      c.height = a[5].height;
      const x = c.getContext('2d');
      x.translate(0, c.height);
      x.scale(1, -1);
      x.drawImage(a[5], 0, 0);
      a[5] = c;
    }
    gl.texImage2D(...a);
  };
  attempt('试贴图', () => probe(gl));
  return G;
}
// 传一张上红下半透明蓝的小画布，直接读回来看
function probe(gl) {
  const c = makeCanvas();
  c.width = c.height = 4;
  const x = c.getContext('2d');
  x.clearRect(0, 0, 4, 4);
  x.fillStyle = 'rgb(255,0,0)';
  x.fillRect(0, 0, 4, 2);
  x.fillStyle = 'rgba(0,0,255,0.5)';
  x.fillRect(0, 2, 4, 2);
  const t = gl.createTexture();
  const f = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  const px = new Uint8Array(64);
  gl.readPixels(0, 0, 4, 4, gl.RGBA, gl.UNSIGNED_BYTE, px);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(f);
  gl.deleteTexture(t);
  const low = [...px.slice(4, 8)];
  const high = [...px.slice(52, 56)];
  quirk.seen = `${low.join(',')} / ${high.join(',')}`;
  quirk.flip = low[2] > low[0];
  const blue = quirk.flip ? low : high;
  quirk.premul = blue[2] < 200;
  if (!quirk.flip) remark(`贴图不会自己翻转，改成先画一张倒的（${quirk.seen}）`);
  if (!quirk.premul) remark(`贴图不会预乘透明度，改在着色器里乘（${quirk.seen}）`);
}
