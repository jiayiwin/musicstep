// 共用的模块在小游戏里要改的几处。原文件不动，打包时换上；每一处必须正好对上，原文件改了对不上就报错，不会悄悄打出坏包。
// 写法：[原来的, 换成的, 出现几次]，或者 { from, to, put }：从 from 起到 to 之前整段换掉
const top = s => [/^/, s + '\n'];
export const PATCHES = {
  'poster.js': [
    top("import { ADD } from './plat.js';"),
    ["'lighter'", 'ADD', 2],
    ['x.fill(P[i]);', 'P[i].on(x).fill();'],
    ['x.clip(P[0]);', 'P[0].on(x).clip();'],
    ['x.fill(P[1]);', 'P[1].on(x).fill();'],
    [`const F = '"PingFang SC","Source Han Sans SC","Noto Sans SC","Microsoft YaHei",sans-serif';`, "const F = 'sans-serif';"],
    ['x.font = `700 ${5.2 * k}px ${F}`;', 'x.font = `bold ${5.2 * k}px ${F}`;'],
    ['x.font = `500 ${2.9 * k}px ${F}`;', 'x.font = `${2.9 * k}px ${F}`;'],
  ],
  'strip.js': [
    top("import { round, dash } from './plat.js';"),
    ["    cv.style.width = w + 'px';\n    cv.style.height = h + 'px';\n", ''],
    [`const SANS = "'Helvetica Neue',Arial,'PingFang SC','Source Han Sans SC','Noto Sans SC','Microsoft YaHei',sans-serif";`, "const SANS = 'sans-serif';"],
    ['x.roundRect(', 'round(x, '],
    [/x\.setLineDash\(/g, 'dash(x, ', 4],
    [/x\.font = `(600|700) /g, 'x.font = `bold ', 4],
    ['system-ui,sans-serif', 'sans-serif'],
    [', 0, 7)', ', 0, Math.PI * 2)', 10],
  ],
  'screens.js': [['x.font = `900 ${size}px "PingFang SC","Source Han Sans SC","Noto Sans SC","Microsoft YaHei",sans-serif`;', 'x.font = `bold ${size}px sans-serif`;']],
  // 小游戏只有竖屏：平板再宽，按钮也排在谱带底下
  'view.js': [['export const upright = () => G.W < 760 && G.H >= G.W;', 'export const upright = () => true;'], ["throw Error('这个浏览器没有 WebGL2');", "throw Error('这台手机拿不到 WebGL');"], ["  $('no-gl').hidden = false;\n", '']],
  // 整圆写成 0 到 7，有的画布会先对一圈取余，只剩一小截
  'letter.js': [[', 0, 7)', ', 0, Math.PI * 2)', 2]],
  'press.js': [
    top("import { gl1, translate, SHADOW } from './gl1.js';\nimport { blank } from './plat.js';"),
    ['    gl.shaderSource(sh, s);', '    const T = translate(s, t === gl.FRAGMENT_SHADER);\n    for (const [n, k] of T.names) gl.bindAttribLocation(p, n, k);\n    gl.shaderSource(sh, T.s);'],
    ["const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });", 'const gl = gl1();'],
    ['const SM = 1536;', 'const SM = SHADOW;'],
    // 阴影图：深度拆进颜色里，不能插值
    {
      from: '    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE',
      to: '    shadow = { t: st, f: sf };',
      put: `    for (const k of ['MIN', 'MAG']) gl.texParameteri(gl.TEXTURE_2D, gl[\`TEXTURE_\${k}_FILTER\`], gl.NEAREST);
    const sf = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, sf);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, st, 0);
    const sd = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, sd);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, SM, SM);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, sd);
`,
    },
    ['gl.DEPTH_COMPONENT24, SM, SM', 'gl.RGBA8, SM, SM'],
    ['    maxS = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));\n', ''],
    ['quad, shadow, fb, bgTex, maxS;', 'quad, shadow, fb, bgTex;'],
    {
      from: '    if (fb) {\n      gl.deleteFramebuffer(fb.ms);',
      to: '  const light = norm(',
      put: `    if (fb) {
      gl.deleteFramebuffer(fb.f);
      gl.deleteRenderbuffer(fb.d);
      gl.deleteTexture(fb.t);
    }
    const t = gl.createTexture();
    const f = gl.createFramebuffer();
    const d = gl.createRenderbuffer();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    smooth();
    gl.bindRenderbuffer(gl.RENDERBUFFER, d);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
    return (fb = { w, h, ms: f, d, t, f });
  }
`,
    },
    ['    gl.clear(gl.DEPTH_BUFFER_BIT);', '    gl.clearColor(1, 1, 1, 1);\n    gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);'],
    // 贴花的边多宽算一个像素：WebGL1 没有 fwidth，正交相机下可以直接算出来
    ["        if (k === 'decal') {\n          gl.blendEquation", "        gl.uniform1f(Q.u.uPx, 2 / (Math.hypot(VP[0], VP[4]) * w));\n        if (k === 'decal') {\n          gl.blendEquation"],
    { from: '    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.ms);', to: '    gl.viewport(0, 0, w, h);\n    print(T.t', put: '    gl.bindFramebuffer(gl.FRAMEBUFFER, canvas.to ?? null); // 平时印到屏幕上，体检时印到旁边\n' },
    // 画面没变也要每帧重印：微信的屏幕画布不画就可能黑掉、花掉。墨量图还留着，只做最后一遍
    ['    print(T.t, w, h, S.dpr, L, S.print);', '    print(...(again = [T.t, w, h, S.dpr, L, S.print]));'],
    ['x.createImageData(w, h)', 'blank(x, w, h)'],
    { from: "  canvas.addEventListener('webglcontextlost'", to: '  const api = ', put: `  let again = null;
  const reprint = () => {
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, again[1], again[2]);
    print(...again);
  };
` },
    ['const api = { gl, render, ', 'const api = { gl, render, reprint, '],
  ],
  'audio.js': [
    { from: "import { VOICES, FX, impulse, makeSynth } from './synth.js';", to: 'export const INST', put: `import { FX } from './synth.js';
import { tank } from './tank.js';
import { ask, has, note, pump } from './notes.js';
import { param } from './ramp.js';
import { openSound, awake, calm, rouse, attempt, risky, remark } from './plat.js';
` },
    // 混响换成延时线；哪个节点造不出来，就少那一段，别的照响
    { from: '  const out = node(LEVEL);', to: '  // 一条母线分两路', put: `  const out = node(LEVEL);
  const comp = attempt('压限器', () => {
    const q = ctx.createDynamicsCompressor();
    q.threshold.value = -16;
    q.ratio.value = 3.2;
    q.knee.value = 12;
    q.attack.value = 0.006;
    q.release.value = 0.22;
    return q;
  }) ?? node(1);
  const wet = node(0.85);
  const low = node(1);
  const held = [comp, wet, low]; // 一直拿着，免得被提前回收
  attempt('混响', () => {
    if (!risky('loop')) return remark('上次一接混响就闪退，这次没接');
    const cut = ctx.createBiquadFilter();
    const room = tank(ctx);
    held.push(cut, ...room.all);
    cut.type = 'highpass';
    cut.frequency.value = 170;
    low.connect(cut);
    cut.connect(room.input);
    room.output.connect(wet);
  });
  wet.connect(comp);
  comp.connect(out);
  out.connect(ctx.destination);
` },
    ['  return { ctx, out, music: bus(), fx: bus() };', '  return { ctx, out, held, music: bus(), fx: bus() };'],
    ['  const cache = new Map();\n', ''],
    ["  ask('impulse');\n", ''],
    { from: '      const K = globalThis.AudioContext', to: '      rig = createRig(ctx, true);', put: "      ctx = attempt('开声卡', openSound) ?? null;\n      if (!ctx) return;\n" },
    // 声卡醒了会不会来通知，官方没写；没来就每一帧自己看一眼
    ['  let late = null;', '  let wake = null;\n  let poke = 3;\n  let late = null;'],
    ['      ctx.onstatechange = () => {', '      ctx.onstatechange = wake = () => {'],
    { from: '  // 一段波形不属于哪个声卡', to: '  // 演奏单独走一条母线', put: `  // 在某条母线上放一个音。音还没解开就不出声
  function hit(R, bus, name, m, when, gain, { pan = 0, wet = 0.3, rate = 1, fade } = {}) {
    const q = note(name, m);
    if (!q) return MUTE;
    const c = R.ctx;
    const s = c.createBufferSource();
    const g = c.createGain();
    const used = [s, g];
    s.buffer = q.b;
    if (rate !== 1) s.playbackRate.value = rate;
    g.gain.value = gain;
    s.connect(g);
    g.connect(bus.dry);
    if (wet) {
      const w = c.createGain();
      w.gain.value = wet;
      g.connect(w);
      w.connect(bus.wet);
      used.push(w);
    }
    if (fade) {
      param(g.gain).setValueAtTime(gain, when + fade[0]);
      param(g.gain).exponentialRampToValueAtTime(gain * 0.001, when + fade[1]);
    }
    live.set(used, Math.max(when, c.currentTime) + q.b.duration + 1); // 没人引用的节点会被提前回收，声音就断了；放完再放手、拆线
    s.start(Math.max(when, c.currentTime), q.at);
    return { s: { stop: x => calm(() => s.stop(x)) }, g }; // 放完的音再叫停，较真的手机会抛错，后面的音就跟着丢了
  }
` },
    [/([\w.]+\.gain)\.(setValueAtTime|exponentialRampToValueAtTime|setTargetAtTime|cancelScheduledValues)\(/g, 'param($1).$2('],
    ["return !!ctx && ctx.state === 'running';", 'return awake(ctx);'],
    ['ctx.resume().catch(() => {});', 'rouse(ctx);', 2],
    // 官方说 iPhone 高性能模式建好声卡要主动叫醒一次，那时它报的状态未必准：头几下不管它怎么说都叫
    ['      if (ctx && !A.on && ctx.state', '      if (ctx && (poke-- > 0 || !A.on) && ctx.state'],
    ['if (x) ctx.suspend();', 'if (x) calm(() => ctx.suspend());'],
    // iPhone 高性能模式退到后台再回来，声卡叫不醒，官方说要关掉重开
    ['    // 先把会用到的音排进队里', `    again() {
      if (!ctx) return;
      calm(() => ctx.close());
      ctx = rig = pad = perf = null;
      drones.clear();
      live.clear();
      for (const r of ring) r.length = 0;
      poke = 3;
      A.unlock();
    },
    // 先把会用到的音排进队里`],
    { from: '    ready: list =>', to: '    fx(name, gain = 1', put: `    ready: list => list.every(([n, m]) => has(n + m)),
    idle() {
      pump();
      if (!ctx) return;
      if (late) wake();
      const t = ctx.currentTime;
      for (const [used, end] of live)
        if (t > end) {
          live.delete(used);
          for (const n of used) n.disconnect();
        }
    },
` },
    ["![...tones.map(m => 'pad' + m), 'bass' + bass].every(k => bank.has(k))", "![...tones.map(m => 'pad' + m), 'bass' + bass].every(has)"],
    ['o.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(5), new Float32Array([0, 1, 0.5, 0.35, 0.12])));', "attempt('持续音的音色', () => o.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(5), new Float32Array([0, 1, 0.5, 0.35, 0.12]))));"],
    { from: '    // 离线渲染：返回 WAV 的字节', to: '  };\n  return A;', put: '' },
    { from: 'function encode(buf)', to: null, put: "const live = new Map(); // 正在响的节点 → 什么时候放完\nconst nop = () => {};\nconst MUTE = { s: { stop: nop }, g: { gain: { value: 0, setValueAtTime: nop, exponentialRampToValueAtTime: nop, setTargetAtTime: nop, cancelScheduledValues: nop } } };\n" },
  ],
};
// 只给测试用：不换画法，照网页版的 WebGL2 原样打一份，好和小游戏的 WebGL1 逐关比（test/same.mjs）
export const WEB2 = {
  'plat.js': [["cv.getContext('webgl'", "cv.getContext('webgl2'"]],
  'press.js': [
    top("import { screen } from './plat.js';"),
    ["const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });", 'const gl = screen;'],
    ['    gl.bindFramebuffer(gl.FRAMEBUFFER, null);\n    gl.viewport(0, 0, w, h);\n    print(T.t', '    gl.bindFramebuffer(gl.FRAMEBUFFER, canvas.to ?? null);\n    gl.viewport(0, 0, w, h);\n    print(T.t'],
    { from: "  canvas.addEventListener('webglcontextlost'", to: '  const api = ', put: '' },
  ],
  'glass.js': [["translate('#version 300 es\\nprecision highp float;' + src, type === gl.FRAGMENT_SHADER).s", "'#version 300 es\\nprecision highp float;' + src"]],
};
export function patch(file, text, list = PATCHES[file]) {
  for (const p of list ?? []) {
    if (Array.isArray(p)) {
      const [a, b, n = a instanceof RegExp ? null : 1] = p;
      const found = a instanceof RegExp ? (text.match(new RegExp(a.source, a.flags.includes('g') ? a.flags : a.flags + 'g')) ?? []).length : text.split(a).length - 1;
      if (n === null ? !found : found !== n) throw Error(`${file} 里「${a}」出现了 ${found} 次，应该是 ${n ?? '至少 1'} 次`);
      text = a instanceof RegExp ? text.replace(a, b) : text.split(a).join(b);
    } else {
      const i = text.indexOf(p.from);
      const j = p.to === null ? text.length : text.indexOf(p.to, i);
      if (i < 0 || j < 0 || text.indexOf(p.from, i + 1) >= 0) throw Error(`${file} 里找不到（或者不止一处）从「${p.from.slice(0, 40)}」到「${p.to?.slice(0, 40)}」的那一段`);
      text = text.slice(0, i) + p.put + text.slice(j);
    }
  }
  return text;
}
