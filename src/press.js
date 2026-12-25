// 印刷机。场景不画颜色，只画「墨量」：RGB 三个通道是三块色版，最后一步才印到纸上。
// 顺序：阴影图 → 立体场景（多重采样的墨量图）→ 印刷（网点、叠印、错版、纸纹）。
const VS_COMMON = `#version 300 es
precision highp float;
layout(location=3) in vec4 iPos;   // x,y,z 与绕 z 的转角
layout(location=4) in vec4 iDim;   // 半宽,半深,高,圆角（环：外半径,内半径,高,0）
layout(location=5) in vec4 iLit;   // 受光面墨量 + 高光强度
layout(location=6) in vec4 iShade; // 背光面墨量 + 侧面渐变
layout(location=7) in vec4 iMisc;  // 倒角,是否投影,印章深度,备用
uniform mat4 uVP; uniform mat4 uLM;
out vec3 vN; out vec3 vW; out float vH; flat out vec4 vLit; flat out vec4 vShade;
void emit(vec3 p, vec3 n, float h){
  float c = cos(iPos.w), s = sin(iPos.w); mat2 R = mat2(c, s, -s, c);
  vW = vec3(R * p.xy + iPos.xy, p.z + iPos.z); vN = vec3(R * n.xy, n.z); vH = h; vLit = iLit; vShade = iShade;
  gl_Position = uVP * vec4(vW, 1.);
}`;
const VS_BLOCK =
  VS_COMMON +
  `
layout(location=0) in vec4 aCorner; // 角的符号 sx,sy 与圆弧方向 cx,cy
layout(location=1) in vec4 aRing;   // 收进量,顶/底,下沉量,盖心
layout(location=2) in vec2 aN;      // 法线：径向,竖直
void main(){
  float r = min(iDim.w, min(iDim.x, iDim.y)), b = min(iMisc.x, iDim.z);
  vec2 q = aCorner.xy * (iDim.xy - r) + aCorner.zw * max(0., r - aRing.x * b);
  if (r < aRing.x * b) q -= aCorner.xy * (aRing.x * b - r);
  if (aRing.w > .5) q = vec2(0.);
  emit(vec3(q, aRing.y * iDim.z - aRing.z * b), vec3(aCorner.zw * aN.x, aN.y), aRing.y);
}`;
const VS_RING =
  VS_COMMON +
  `
layout(location=0) in vec4 aCorner; // 方向 cx,cy,_,_
layout(location=1) in vec4 aRing;   // 外(0)内(1),顶/底,下沉量,收进量
layout(location=2) in vec2 aN;
void main(){
  float b = min(iMisc.x, .5 * (iDim.x - iDim.y));
  float r = aRing.x < .5 ? iDim.x - aRing.w * b : iDim.y + aRing.w * b;
  emit(vec3(aCorner.xy * r, aRing.y * iDim.z - aRing.z * b), vec3(aCorner.xy * aN.x, aN.y), aRing.y);
}`;
const FS_INK = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vN; in vec3 vW; in float vH; flat in vec4 vLit; flat in vec4 vShade;
uniform sampler2DShadow uSM; uniform mat4 uLM; uniform vec3 uL; uniform vec3 uV; uniform vec3 uCast;
out vec4 o;
float shadow(vec3 w, vec3 n){
  vec4 q = uLM * vec4(w + n * .012, 1.); vec3 c = q.xyz * .5 + .5; c.z -= .0012;
  if (any(lessThan(c, vec3(0.))) || any(greaterThan(c, vec3(1.)))) return 1.;
  float s = 0., px = 1. / float(textureSize(uSM, 0).x);
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) s += texture(uSM, vec3(c.xy + vec2(x, y) * px * 1.6, c.z));
  return s / 25.;
}
void main(){
  vec3 n = normalize(vN);
  float ndl = dot(n, uL), sh = shadow(vW, n);
  float lit = smoothstep(-.12, .62, ndl);
  vec3 ink = mix(vShade.rgb * mix(1., mix(1.18, .72, clamp(vH, 0., 1.)), vShade.a), vLit.rgb, lit);
  // 落在受光面上的影子：加一层版，而不是变黑
  ink = max(ink, uCast * (1. - sh) * smoothstep(.0, .5, ndl));
  vec3 h = normalize(uL + uV); float spec = pow(max(dot(n, h), 0.), 46.) * sh;
  ink *= 1. - vLit.a * smoothstep(.25, .9, spec);
  o = vec4(clamp(ink, 0., 1.), 0.);
}`;
const VS_GROUND = `#version 300 es
precision highp float;
layout(location=0) in vec2 aP; uniform mat4 uVP; uniform vec4 uRect; uniform float uZ; out vec3 vW; out vec2 vS;
void main(){ vW = vec3(mix(uRect.xy, uRect.zw, aP), uZ); gl_Position = uVP * vec4(vW, 1.); vS = gl_Position.xy * .5 + .5; }`;
const FS_GROUND = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vW; in vec2 vS; uniform sampler2D uBg; uniform sampler2DShadow uSM; uniform mat4 uLM; uniform vec3 uCast; uniform float uNight; uniform mat3x2 uBgOff; uniform vec4 uBgFit;
out vec4 o;
vec2 at(vec2 o) { return (vS - o) * uBgFit.xy + uBgFit.zw; }
void main(){
  vec4 q = uLM * vec4(vW, 1.); vec3 c = q.xyz * .5 + .5; c.z -= .001; float s = 0., px = 1. / float(textureSize(uSM, 0).x);
  if (all(greaterThan(c, vec3(0.))) && all(lessThan(c, vec3(1.)))) { for (int y = -3; y <= 3; y++) for (int x = -3; x <= 3; x++) s += texture(uSM, vec3(c.xy + vec2(x, y) * px * 2.2, c.z)); s /= 49.; } else s = 1.;
  vec3 bg = vec3(texture(uBg, at(uBgOff[0])).r, texture(uBg, at(uBgOff[1])).g, texture(uBg, at(uBgOff[2])).b); // 背景自己错版，棋盘不跟着糊
  o = vec4(uNight > .5 ? bg * mix(.12, 1., s) : max(bg, uCast * (1. - s)), 0.);
}`;
const VS_DECAL = `#version 300 es
precision highp float;
layout(location=0) in vec2 aP;
layout(location=3) in vec4 iPos; layout(location=4) in vec4 iDim; layout(location=5) in vec4 iInk; layout(location=6) in vec4 iKind;
uniform mat4 uVP; out vec2 vQ; flat out vec4 vInk; flat out vec4 vKind; flat out vec4 vDim;
void main(){
  vec2 e = iDim.xy + .06, p = (aP * 2. - 1.) * e; vQ = p; float c = cos(iPos.w), s = sin(iPos.w);
  vInk = iInk; vKind = iKind; vDim = iDim;
  gl_Position = uVP * vec4(mat2(c, s, -s, c) * p + iPos.xy, iPos.z, 1.);
}`;
// 贴花全部用有向距离函数画，任何分辨率都利落
const FS_DECAL = `#version 300 es
precision highp float;
in vec2 vQ; flat in vec4 vInk; flat in vec4 vKind; flat in vec4 vDim; out vec4 o;
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float seg(vec2 p, vec2 a, vec2 b){ vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)); }
float tri(vec2 p, float r){ const float k = 1.7320508; p.x = abs(p.x) - r; p.y = p.y + r / k; if (p.x + k * p.y > 0.) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.; p.x -= clamp(p.x, -2. * r, 0.); return -length(p) * sign(p.y); }
void main(){
  int k = int(vKind.x + .5); float a = vKind.y, b = vKind.z, d = 1.; vec2 p = vQ, e = vDim.xy; float t = vDim.z;
  if (k == 0) d = length(p) - e.x;                                                     // 圆
  else if (k == 1) d = abs(length(p) - e.x + t) - t;                                    // 环（t=半线宽）
  else if (k == 2) d = box(p, e, vDim.w);                                               // 圆角块
  else if (k == 3) d = abs(box(p, e, vDim.w)) - t;                                      // 圆角框
  else if (k == 4) {                                                                    // 虚线框（裁切线）
    d = abs(box(p, e, vDim.w)) - t; float per = abs(p.x) / e.x > abs(p.y) / e.y ? p.y : p.x;
    d = max(d, abs(fract(per * a + .5) - .5) / a - .5 * b / a);
  } else if (k == 5) d = min(max(abs(p.x) - t, abs(p.y) - e.y), max(abs(p.y) - t, abs(p.x) - e.x)); // 十字
  else if (k == 6) {                                                                    // 方向箭头：a=杆长
    vec2 q = vec2(p.x, p.y); d = tri(vec2(q.x, -q.y - e.y * .18), e.x) ; }
  else if (k == 7) d = seg(p, vec2(-e.x, 0.), vec2(e.x * (2. * a - 1.), 0.)) - t;       // 线段，a=画到哪里
  else if (k == 13) { d = abs(length(p) - e.x + t) - t; float an = atan(p.y, p.x) / 6.2831853; d = max(d, (abs(fract(an * a) - .5) - .5 * b) / a * 6.2831853 * e.x); } // 虚线圆：a=段数，b=实线占比
  else if (k == 14) { // 四角图案，中间留给棋子：a=0 实心角，1 折角，2 方点，3 两道斜线
    vec2 q = e - abs(p); float s = (q.x + q.y) * .7071;
    if (a < .5) d = max(-min(q.x, q.y), s - .177);
    else if (a < 1.5) d = min(box(q - vec2(.115, .03), vec2(.115, .03), 0.), box(q - vec2(.03, .115), vec2(.03, .115), 0.));
    else if (a < 2.5) d = box(q - vec2(.075), vec2(.075), 0.);
    else d = max(-min(q.x, q.y), min(abs(s - .045), abs(s - .165)) - .026);
  } else if (k == 15) d = min(box(p - vec2(0., e.y * .5), vec2(e.x, t), 0.), box(p - vec2(0., -e.y * .12), vec2(e.x * .56, e.y * .5), 0.)); // 休止符：一块砖搁在线上
  else if (k == 16) d = max((abs(fract((p.y + b * sin(p.x * 13.)) / a + .5) - .5)) * a - t, box(p, e, vDim.w)); // 水波：a=间距，b=浪高
  else if (k == 17) { vec2 q = vec2(abs(p.x), p.y), v = vec2(e.x, e.x * .8); d = min(seg(q, vec2(0., -e.y * .8), v - vec2(0., e.y * .8)), seg(q, vec2(0., e.y * .1), v + vec2(0., e.y * .1))) - t; } // 两个尖角，朝上
  else if (k == 18) { // 反复记号：一个 S、一道斜线、两个点
    vec2 q = vec2(p.x * .74, p.y); float r = e.x * .36; vec2 u = q + vec2(0., r), v = q - vec2(0., r);
    float up = u.x > 0. && u.y > 0. ? min(length(u - vec2(r, 0.)), length(u - vec2(0., r))) : abs(length(u) - r);
    float dn = v.x < 0. && v.y < 0. ? min(length(v + vec2(r, 0.)), length(v + vec2(0., r))) : abs(length(v) - r);
    d = min(min(up, dn), seg(p, vec2(-.62, .72) * e.x, vec2(.62, -.72) * e.x)) - t;
    d = min(d, min(length(p - vec2(-.78, -.1) * e.x), length(p - vec2(.78, .1) * e.x)) - t * 1.5); }
  float w = fwidth(d) * .75 + 1e-5, m = 1. - smoothstep(-w, w, d);
  if (m <= .002) discard;
  o = vec4(vInk.rgb, m * vInk.a);
}`;
const FS_DECAL_OVER = FS_DECAL.replace('o = vec4(vInk.rgb, m * vInk.a);', 'o = vec4(vInk.rgb * m * vInk.a, m);');
const VS_FULL = `#version 300 es
precision highp float; layout(location=0) in vec2 aP; out vec2 vUV; void main(){ vUV = aP; gl_Position = vec4(aP * 2. - 1., 0., 1.); }`;
const FS_PRINT = `#version 300 es
precision highp float;
in vec2 vUV; out vec4 o;
uniform sampler2D uInk; uniform vec2 uRes; uniform float uDpr;
uniform vec3 uPaper; uniform mat3 uInks; uniform float uNight;
uniform mat3x2 uOff;          // 每块版的错位，CSS 像素
uniform mat3x2 uDotOff;       // 网点跟着版一起错：棋盘的错位 + 背景的错位
uniform vec3 uReveal;         // 每块版印到哪里（0..1，自上而下）
uniform float uFeed;          // 走纸：旧的一张往上滑出去的比例
uniform float uCut;           // 从上往下数，过了这里就不上墨
uniform vec3 uPaperNext; uniform float uGrain; uniform float uDot; uniform float uLine; uniform float uFlat;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
// 网点：同一块版上，浓度变成点的大小。实地（接近 1）保持实色，边缘不被网点咬碎
float screen(float d, vec2 p, float ang){
  if (d <= .004) return 0.;
  float c = cos(ang), s = sin(ang); vec2 q = mat2(c, s, -s, c) * p / uDot * 6.2831853;
  float t = .5 + .25 * (cos(q.x) + cos(q.y));
  float w = 1.9 / (uDot * uDpr);
  float th = .5 + (.5 - d) * 1.04;
  float dots = smoothstep(th - w, th + w, t);
  return mix(dots, 1., smoothstep(.93, .985, d));
}
void main(){
  vec2 uv = vUV; vec3 paper = uPaper; float feed = uFeed, edge = 0.;
  vec2 css = vec2(uv.x, 1. - uv.y) * uRes / uDpr;
  uv.y -= feed;                                       // 纸往上走
  bool blank = uv.y < 0.;
  if (blank) { paper = uPaperNext; edge = exp(uv.y * uRes.y / uDpr / 22.) * step(.0001, feed); }
  vec2 pc = css + vec2(0., feed * uRes.y / uDpr) * (blank ? 0. : 1.);  // 纸纹跟着纸走
  float fib = (vn(pc * vec2(.9, .16)) + vn(pc * vec2(.13, .8) + 40.) + vn(pc * 1.7)) / 3. - .5;
  vec3 col = paper * (1. + fib * .05 * uGrain * (uNight > .5 ? 2.2 : 1.));
  if (!blank) {
    vec2 px = uDpr / uRes;
    vec4 pa = texture(uInk, uv - uOff[0] * px * vec2(1., -1.)), pb = texture(uInk, uv - uOff[1] * px * vec2(1., -1.)), pw = texture(uInk, uv - uOff[2] * px * vec2(1., -1.));
    vec3 ink = vec3(pa.r, pb.g, pw.b), line = vec3(pa.a, pb.a, pw.a) * uLine;
    vec2 e1 = 1.1 / uRes; vec3 near = ink;            // 实色的边不过网，边缘利落；网点只出现在真正的半调里
    for (int i = 0; i < 4; i++) { vec2 q = i == 0 ? vec2(e1.x, 0.) : i == 1 ? vec2(-e1.x, 0.) : i == 2 ? vec2(0., e1.y) : vec2(0., -e1.y);
      near = max(near, vec3(texture(uInk, uv + q - uOff[0] * px * vec2(1., -1.)).r, texture(uInk, uv + q - uOff[1] * px * vec2(1., -1.)).g, texture(uInk, uv + q - uOff[2] * px * vec2(1., -1.)).b)); }
    line = max(line, smoothstep(.93, .985, near));
    // 滚筒：印到的地方才有墨，前沿略不齐
    float y = 1. - uv.y, lip = (vn(vec2(css.x * .05, 3.)) - .5) * .012;
    ink *= smoothstep(0., .012, uReveal * 1.03 + lip - y) * step(y, uCut);
    vec3 a = vec3(screen(ink.r, pc - uDotOff[0], .7854), screen(ink.g, pc - uDotOff[1], 1.309), uNight > .5 ? ink.b : screen(ink.b, pc - uDotOff[2], 0.2618));
    a = mix(a, smoothstep(.12, .88, ink), line); // 线稿保持利落
    a = mix(a, ink, uFlat);                       // 「看清楚点」：不加网，直接用平涂
    // 实地里的漏白和滚筒的轻重
    float speck = vn(pc * 1.15 + 9.) * .6 + vn(pc * 2.6) * .4, roll = vn(vec2(pc.x * .012, pc.y * .004) + 5.);
    float miss = smoothstep(.80, .93, speck) * .55 * uGrain, light = (roll - .5) * .10 * uGrain;
    a *= vec3(1. - miss - light * .6, 1. - miss * .8 + light * .5, 1. - miss * (uNight > .5 ? .25 : 1.));
    a = clamp(a, 0., 1.);
    vec3 mul = mix(vec3(1.), uInks[0], a.r) * mix(vec3(1.), uInks[1], a.g);
    if (uNight > .5) {
      // 黑纸：先铺一层白底墨，彩墨落在白底上是透明叠印，直接落在黑纸上则是发亮的专色
      vec3 glow = 1. - (1. - col) * (1. - uInks[0] * a.r * .96) * (1. - uInks[1] * a.g * .96);
      vec3 base = uInks[2] * mul;
      col = mix(glow, base, a.b);
    } else col *= mul * mix(vec3(1.), uInks[2], a.b);
  }
  col *= 1. - .22 * edge;
  float vig = length((vUV - .5) * vec2(1.05, 1.)); col *= 1. - smoothstep(.55, 1.05, vig) * .10;
  o = vec4(col, 1.);
}`;

function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ]) {
    const sh = gl.createShader(t);
    gl.shaderSource(sh, s);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost())
      throw Error('着色器：' + gl.getShaderInfoLog(sh) + s.split('\n').slice(0, 3).join('|'));
    gl.attachShader(p, sh);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost())
    throw Error('链接：' + gl.getProgramInfoLog(p));
  const u = {};
  for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
    const nm = gl.getActiveUniform(p, i).name.replace('[0]', '');
    u[nm] = gl.getUniformLocation(p, nm);
  }
  return { p, u };
}
// 圆角柱体：矩形砖和圆棋子共用一个网格，圆角等于半宽时就是圆柱
function blockMesh(K = 7) {
  const v = [];
  const idx = [];
  const dirs = [];
  for (const [sx, sy, a0] of [
    [1, 1, 0],
    [-1, 1, 0.5],
    [-1, -1, 1],
    [1, -1, 1.5],
  ])
    for (let i = 0; i <= K; i++) {
      const a = (a0 + (0.5 * i) / K) * Math.PI;
      dirs.push([sx, sy, Math.cos(a), Math.sin(a)]);
    }
  const M = 5;
  const rings = [[0, 0, 0, 0, 1, 0]];
  for (let j = 0; j <= M; j++) {
    const a = ((j / M) * Math.PI) / 2;
    rings.push([1 - Math.cos(a), 1, 1 - Math.sin(a), 0, Math.cos(a), Math.sin(a)]);
  }
  rings.push([1, 1, 0, 1, 0, 1]);
  const n = dirs.length;
  for (const r of rings) for (const d of dirs) v.push(...d, ...r);
  for (let r = 0; r + 1 < rings.length; r++)
    for (let i = 0; i < n; i++) {
      const a = r * n + i;
      const b = r * n + ((i + 1) % n);
      idx.push(a, b, a + n, b, b + n, a + n);
    }
  return { v: new Float32Array(v), idx: new Uint16Array(idx) };
}
function ringMesh(K = 56) {
  const v = [];
  const idx = [];
  const rings = [[0, 0, 0, 0, 1, 0]];
  const M = 4;
  for (let j = 0; j <= M; j++) {
    const a = ((j / M) * Math.PI) / 2;
    rings.push([0, 1, 1 - Math.sin(a), 1 - Math.cos(a), Math.cos(a), Math.sin(a)]);
  }
  for (let j = M; j >= 0; j--) {
    const a = ((j / M) * Math.PI) / 2;
    rings.push([1, 1, 1 - Math.sin(a), 1 - Math.cos(a), -Math.cos(a), Math.sin(a)]);
  }
  rings.push([1, 0, 0, 0, -1, 0]);
  for (const r of rings)
    for (let i = 0; i < K; i++) {
      const a = (i / K) * Math.PI * 2;
      v.push(Math.cos(a), Math.sin(a), 0, 0, ...r);
    }
  for (let r = 0; r + 1 < rings.length; r++)
    for (let i = 0; i < K; i++) {
      const a = r * K + i;
      const b = r * K + ((i + 1) % K);
      idx.push(a, b, a + K, b, b + K, a + K);
    }
  return { v: new Float32Array(v), idx: new Uint16Array(idx) };
}

export function createPress(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  let P, meshes, inst, quad, shadow, fb, bgTex, maxS;
  const SM = 1536;
  const ISTRIDE = 20;
  // 当前这张贴图：线性过滤，出界取边上的颜色
  const smooth = (wrap = gl.CLAMP_TO_EDGE) => {
    for (const k of ['MIN', 'MAG']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${k}_FILTER`], gl.LINEAR);
    for (const k of ['S', 'T']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_WRAP_${k}`], wrap);
  };
  function build() {
    P = {
      block: program(gl, VS_BLOCK, FS_INK),
      ring: program(gl, VS_RING, FS_INK),
      blockS: program(gl, VS_BLOCK, '#version 300 es\nprecision highp float; void main(){}'),
      ringS: program(gl, VS_RING, '#version 300 es\nprecision highp float; void main(){}'),
      ground: program(gl, VS_GROUND, FS_GROUND),
      decal: program(gl, VS_DECAL, FS_DECAL),
      over: program(gl, VS_DECAL, FS_DECAL_OVER),
      print: program(gl, VS_FULL, FS_PRINT),
    };
    inst = gl.createBuffer();
    const instAttr = (n, stride) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, inst);
      for (let i = 0; i < n; i++) {
        gl.enableVertexAttribArray(3 + i);
        gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, stride * 4, i * 16);
        gl.vertexAttribDivisor(3 + i, 1);
      }
    };
    const make = m => {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const vb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.STATIC_DRAW);
      for (const [l, n, o] of [
        [0, 4, 0],
        [1, 4, 16],
        [2, 2, 32],
      ]) {
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, o);
      }
      const ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
      instAttr(5, ISTRIDE);
      return { vao, n: m.idx.length };
    };
    meshes = { block: make(blockMesh()), ring: make(ringMesh()) };
    quad = {};
    const qb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, qb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    for (const k of ['plain', 'decal']) {
      quad[k] = gl.createVertexArray();
      gl.bindVertexArray(quad[k]);
      gl.bindBuffer(gl.ARRAY_BUFFER, qb);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      if (k === 'decal') instAttr(4, 16);
    }
    gl.bindVertexArray(null);
    const st = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, st);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
    smooth();
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    const sf = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, sf);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, st, 0);
    gl.drawBuffers([gl.NONE]);
    shadow = { t: st, f: sf };
    bgTex = gl.createTexture();
    setBackground(null);
    maxS = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    fb = null;
  }
  let bleed = 0; // 底图四边各多画了几个像素：错版挪出去的那一条是真的画，不是镜像
  function setBackground(src, m = 0) {
    bleed = m;
    gl.bindTexture(gl.TEXTURE_2D, bgTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    smooth(gl.MIRRORED_REPEAT); // 底图错版会挪出去几个像素：照镜子补上，取边上的颜色会拖出一道道条纹
  }
  function target(w, h) {
    if (fb && fb.w === w && fb.h === h) return fb;
    if (fb) {
      gl.deleteFramebuffer(fb.ms);
      gl.deleteFramebuffer(fb.f);
      gl.deleteRenderbuffer(fb.c);
      gl.deleteRenderbuffer(fb.d);
      gl.deleteTexture(fb.t);
    }
    const ms = gl.createFramebuffer();
    const c = gl.createRenderbuffer();
    const d = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, c);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, maxS, gl.RGBA8, w, h);
    gl.bindRenderbuffer(gl.RENDERBUFFER, d);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, maxS, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
    const t = gl.createTexture();
    const f = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    smooth();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return (fb = { w, h, ms, c, d, t, f });
  }
  const light = norm([-0.5, -0.62, 1.05]);
  // 画一帧。S = { blocks, rings, decals, overs: Float32Array 列表, cam, look }
  function render(S) {
    if (gl.isContextLost()) return;
    const w = canvas.width;
    const h = canvas.height;
    const L = S.look;
    const T = target(w, h);
    const VP = S.cam.vp;
    const LM = lightMatrix(S.cam.bounds);
    const V = S.cam.view;
    const upload = a => {
      gl.bindBuffer(gl.ARRAY_BUFFER, inst);
      gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW);
    };
    const solids = [
      ['block', S.blocks],
      ['ring', S.rings],
    ];
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadow.f);
    gl.viewport(0, 0, SM, SM);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    for (const [k, a] of solids)
      if (a.length) {
        const Q = P[k + 'S'];
        gl.useProgram(Q.p);
        gl.uniformMatrix4fv(Q.u.uVP, false, LM);
        upload(a);
        gl.bindVertexArray(meshes[k].vao);
        gl.drawElementsInstanced(gl.TRIANGLES, meshes[k].n, gl.UNSIGNED_SHORT, 0, a.length / ISTRIDE);
      }
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, shadow.t);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, bgTex);
    {
      const Q = P.ground;
      gl.useProgram(Q.p);
      gl.uniformMatrix4fv(Q.u.uVP, false, VP);
      gl.uniformMatrix4fv(Q.u.uLM, false, LM);
      gl.uniform4fv(Q.u.uRect, S.cam.ground);
      gl.uniform1f(Q.u.uZ, S.groundZ ?? -0.9);
      gl.uniform1i(Q.u.uBg, 0);
      gl.uniform4f(
        Q.u.uBgFit,
        w / (w + 2 * bleed),
        h / (h + 2 * bleed),
        bleed / (w + 2 * bleed),
        bleed / (h + 2 * bleed),
      );
      gl.uniform1i(Q.u.uSM, 1);
      gl.uniform3fv(Q.u.uCast, S.cast ?? L.cast);
      gl.uniform1f(Q.u.uNight, L.night ? 1 : 0);
      gl.uniformMatrix3x2fv(
        Q.u.uBgOff,
        false,
        (S.bgOff ?? [0, 0, 0, 0, 0, 0]).map((q, i) => (i % 2 ? (-q * S.dpr) / h : (q * S.dpr) / w)),
      );
      gl.bindVertexArray(quad.plain);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    for (const [k, a] of solids)
      if (a.length) {
        const Q = P[k];
        gl.useProgram(Q.p);
        gl.uniformMatrix4fv(Q.u.uVP, false, VP);
        gl.uniformMatrix4fv(Q.u.uLM, false, LM);
        gl.uniform3fv(Q.u.uL, light);
        gl.uniform3fv(Q.u.uV, V);
        gl.uniform3fv(Q.u.uCast, L.castTop);
        gl.uniform1i(Q.u.uSM, 1);
        upload(a);
        gl.bindVertexArray(meshes[k].vao);
        gl.drawElementsInstanced(gl.TRIANGLES, meshes[k].n, gl.UNSIGNED_SHORT, 0, a.length / ISTRIDE);
      }
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    for (const [k, a] of [
      ['decal', S.decals],
      ['over', S.overs],
    ])
      if (a.length) {
        const Q = P[k];
        gl.useProgram(Q.p);
        gl.uniformMatrix4fv(Q.u.uVP, false, VP);
        if (k === 'decal') {
          gl.blendEquation(gl.FUNC_ADD);
          gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        } else {
          gl.blendEquation(gl.MAX);
          gl.blendFunc(gl.ONE, gl.ONE);
        }
        upload(a);
        gl.bindVertexArray(quad.decal);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, a.length / 16);
      }
    gl.blendEquation(gl.FUNC_ADD);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.ms);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.f);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    print(T.t, w, h, S.dpr, L, S.print);
  }
  // 把一张墨量图印到当前帧缓冲
  function print(tex, w, h, dpr, L, R = {}) {
    const Q = P.print;
    const u = Q.u;
    gl.useProgram(Q.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(u.uInk, 0);
    gl.uniform2f(u.uRes, w, h);
    gl.uniform1f(u.uDpr, dpr);
    gl.uniform3fv(u.uPaper, L.paper);
    gl.uniformMatrix3fv(u.uInks, false, [...L.inks[0], ...L.inks[1], ...L.inks[2]]);
    gl.uniform1f(u.uNight, L.night ? 1 : 0);
    gl.uniformMatrix3x2fv(u.uOff, false, R.off ?? NONE);
    gl.uniformMatrix3x2fv(u.uDotOff, false, R.dotOff ?? R.off ?? NONE);
    gl.uniform3fv(u.uReveal, R.reveal ?? [1, 1, 1]);
    gl.uniform1f(u.uFeed, R.feed ?? 0);
    gl.uniform3fv(u.uPaperNext, R.paperNext ?? L.paper);
    gl.uniform1f(u.uGrain, R.grain ?? 1);
    gl.uniform1f(u.uDot, R.dot ?? L.dot ?? 5.2);
    gl.uniform1f(u.uCut, R.cut ?? 2);
    gl.uniform1f(u.uLine, R.line ?? 1);
    gl.uniform1f(u.uFlat, R.flat ?? 0);
    gl.bindVertexArray(quad.plain);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindVertexArray(null);
  }
  // 印一张平面海报（画布里的 RGB 就是三块版的墨量），返回印好的画布
  function printSheet(src, L, { dpr = 1, ...R } = {}) {
    const w = src.width;
    const h = src.height;
    const t = gl.createTexture();
    const ot = gl.createTexture();
    const f = gl.createFramebuffer();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    smooth();
    gl.bindTexture(gl.TEXTURE_2D, ot);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ot, 0);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.viewport(0, 0, w, h);
    print(t, w, h, dpr, L, R);
    const px = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteTexture(t);
    gl.deleteTexture(ot);
    gl.deleteFramebuffer(f);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d');
    const im = x.createImageData(w, h);
    for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
    x.putImageData(im, 0, 0);
    return c;
  }
  build();
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => {
    build();
    api.onrestore?.();
  });
  const api = { gl, render, setBackground, printSheet, onrestore: null };
  return api;
  function lightMatrix(b) {
    // 正交光源，包住棋盘
    const c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, 0];
    const r = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2 + 1.6;
    const f = light;
    const up = [0, 1, 0];
    const x = norm(cross(up, f));
    const y = cross(f, x);
    const t = -1 / r;
    const d = v => v[0] * c[0] + v[1] * c[1] + v[2] * c[2];
    return new Float32Array([
      x[0] / r,
      y[0] / r,
      f[0] * t * 0.5,
      0,
      x[1] / r,
      y[1] / r,
      f[1] * t * 0.5,
      0,
      x[2] / r,
      y[2] / r,
      f[2] * t * 0.5,
      0,
      -d(x) / r,
      -d(y) / r,
      -d(f) * t * 0.5,
      1,
    ]);
  }
}
const NONE = [0, 0, 0, 0, 0, 0];
const norm = v => {
  const l = Math.hypot(...v);
  return v.map(x => x / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// 正交相机：俯视略倾斜。x 向右，y 向下（屏幕），z 朝上。scale = 每格多少 CSS 像素
export function camera({ cx, cy, scale, tilt, w, h, ox = 0, oy = 0 }) {
  const c = Math.cos(tilt);
  const s = Math.sin(tilt);
  const X = (2 * scale) / w;
  const Y = (2 * scale) / h;
  const D = 0.02;
  // 按列存。屏幕 x = x，屏幕 y = y cos - z sin，深度 = 离相机的距离
  const m = [X, 0, 0, 0, 0, -Y * c, -D * s, 0, 0, Y * s, -D * c, 0, 0, 0, 0, 1];
  m[12] = (2 * ox) / w - X * cx;
  m[13] = Y * c * cy - (2 * oy) / h;
  m[14] = D * s * cy;
  const hx = (w / scale) * 0.75 + 3;
  const hy = (h / scale / c) * 0.75 + 3;
  return {
    vp: new Float32Array(m),
    view: [0, s, c],
    ground: [cx - hx, cy - hy, cx + hx, cy + hy],
    project: (x, y, z = 0) => {
      const a = m[0] * x + m[12];
      const b = m[5] * y + m[9] * z + m[13];
      return [(a * 0.5 + 0.5) * w, (0.5 - b * 0.5) * h];
    },
    scale,
  };
}
