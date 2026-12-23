// 混音台。音符都来自 synth.js 现算的波形；同一套线路既能实时播放，也能离线渲染成 WAV。
import { VOICES, FX, impulse, makeSynth } from './synth.js';
const RATE = 48000;
// 波形在后台线程里算，画面不会卡；开不了线程（个别嵌入页面）就退回主线程，趁空闲一点点算。
const bank = new Map();
const asked = new Map();
const left = [];
let worker = null;
let arrived = null;
const calc = (n, m) => (n === 'impulse' ? impulse(RATE) : VOICES[n] ? VOICES[n](RATE, m) : FX[n](RATE));
const keep = (k, w) => {
  bank.set(k, w);
  arrived?.(k);
  return w;
};
try {
  worker = new Worker(
    URL.createObjectURL(
      new Blob(
        [
          `const M=(${makeSynth})();onmessage=({data:[n,m]})=>{const w=n==='impulse'?M.impulse(${RATE}):M.VOICES[n]?M.VOICES[n](${RATE},m):M.FX[n](${RATE});postMessage([n+m,w[0],w[1]],[...new Set([w[0].buffer,w[1].buffer])])}`,
        ],
        { type: 'text/javascript' },
      ),
    ),
  );
  worker.onmessage = ({ data: [k, L, R] }) => keep(k, [L, R]);
  worker.onerror = () => {
    worker = null;
    for (const [k, q] of asked) if (!bank.has(k)) left.push(q);
  };
} catch {
  worker = null;
}
function ask(n, m = '') {
  if (asked.has(n + m)) return;
  asked.set(n + m, [n, m]);
  worker ? worker.postMessage([n, m]) : left.push([n, m]);
}
export const INST = ['felt', 'vibe', 'celesta'];
export const endParts = e => [
  ['bass', e.bass],
  ...e.pad.flatMap(m => [
    ['pad', m],
    ['felt', m + 12],
  ]),
  ...(e.sus
    ? [
        ['felt', e.sus[0]],
        ['felt', e.sus[1]],
        ['pad', e.sus[1]],
      ]
    : []),
]; // 收尾要用的音
export const partsOf = s => [
  ...s.notes.map(q => [q.mute ? 'mute' : INST[q.voice], q.midi]),
  ...s.chords.flatMap(c => [['bass', c.bass], ...c.pad.map(m => ['pad', m])]),
  ...endParts(s.end),
]; // 演奏一首要用的音
const PAN = [-0.12, 0.2, -0.3];
const WET = [0.3, 0.46, 0.5];

const LEVEL = 0.66; // 总音量
export function createRig(ctx, live = false) {
  // ctx 可以是实时的也可以是离线的
  const node = v => {
    const g = ctx.createGain();
    g.gain.value = v;
    return g;
  };
  const out = node(LEVEL);
  const comp = ctx.createDynamicsCompressor();
  const conv = ctx.createConvolver();
  const wet = node(0.85);
  const low = ctx.createBiquadFilter();
  comp.threshold.value = -16;
  comp.ratio.value = 3.2;
  comp.knee.value = 12;
  comp.attack.value = 0.006;
  comp.release.value = 0.22;
  const room = () => {
    const [l, r] =
      ctx.sampleRate === RATE ? (bank.get('impulse') ?? keep('impulse', calc('impulse'))) : impulse(ctx.sampleRate);
    const ir = ctx.createBuffer(2, l.length, ctx.sampleRate);
    ir.copyToChannel(l, 0);
    ir.copyToChannel(r, 1);
    conv.buffer = ir;
  };
  conv.normalize = false;
  if (!live || bank.has('impulse')) room();
  else
    arrived = k => {
      if (k === 'impulse') {
        arrived = null;
        room();
      }
    };
  low.type = 'highpass';
  low.frequency.value = 170;
  low.connect(conv);
  conv.connect(wet);
  wet.connect(comp);
  comp.connect(out);
  out.connect(ctx.destination);
  // 一条母线分两路：直达和混响。调音量要两路一起动，不然拉到底还剩一屋子回响
  const bus = () => {
    const b = { dry: node(1), wet: node(1) };
    b.dry.connect(comp);
    b.wet.connect(low);
    return b;
  };
  return { ctx, out, music: bus(), fx: bus() };
}
export function createAudio() {
  let ctx = null;
  let rig = null;
  let vol = { music: 0.8, fx: 0.8 };
  let perf = null; // 正在演奏的一份谱：{ until, stop }
  let pad = null;
  let woke = false; // 玩家动过手，声卡可以响了
  let late = null; // 声卡还没醒时走的那一步，醒来补上（浏览器头一次打开声卡要半秒左右）
  let foot = [0, 0]; // 脚下踩着的踏板，声卡醒来时照着补上持续音
  const drones = new Map();
  const ring = [[], [], []]; // ring：每个声部还在响的音
  const cache = new Map();
  ask('impulse');
  for (const k in FX) ask(k);
  // 一段波形不属于哪个声卡，实时播放和离线渲染共用一份
  const buffer = (name, m) => {
    const k = name + m;
    let b = cache.get(k);
    if (!b) {
      const [L, R] = bank.get(k) ?? keep(k, calc(name, m));
      b = new AudioBuffer({ numberOfChannels: 2, length: L.length, sampleRate: RATE });
      b.copyToChannel(L, 0);
      b.copyToChannel(R, 1);
      cache.set(k, b);
    }
    return b;
  };
  // 在某条母线上放一个音
  function hit(R, bus, name, m, when, gain, { pan = 0, wet = 0.3, rate = 1, fade } = {}) {
    const c = R.ctx;
    const s = c.createBufferSource();
    const g = c.createGain();
    s.buffer = buffer(name, m);
    s.playbackRate.value = rate;
    g.gain.value = gain;
    let tip = g;
    if (pan && c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = pan;
      g.connect(p);
      tip = p;
    }
    s.connect(g);
    tip.connect(bus.dry);
    if (wet) {
      const w = c.createGain();
      w.gain.value = wet;
      tip.connect(w);
      w.connect(bus.wet);
    }
    if (fade) {
      g.gain.setValueAtTime(gain, when + fade[0]);
      g.gain.exponentialRampToValueAtTime(gain * 0.001, when + fade[1]);
    }
    s.start(Math.max(when, c.currentTime));
    return { s, g };
  }
  // 演奏单独走一条母线，停的时候整条一起收
  function stage(fade) {
    A.stop();
    A.hush();
    const c = ctx;
    const bus = { dry: c.createGain(), wet: c.createGain() };
    bus.dry.connect(rig.music.dry);
    bus.wet.connect(rig.music.wet);
    const stop = () => {
      for (const g of [bus.dry, bus.wet]) g.gain.setTargetAtTime(0, c.currentTime, fade);
      setTimeout(() => {
        bus.dry.disconnect();
        bus.wet.disconnect();
      }, fade * 1e4);
    };
    return { bus, stop };
  }
  const A = {
    get on() {
      return !!ctx && ctx.state === 'running';
    },
    get playing() {
      return !!perf && ctx.currentTime < perf.until;
    },
    get droning() {
      return drones.size;
    },
    get time() {
      return ctx ? ctx.currentTime : 0;
    },
    get ctx() {
      return ctx;
    },
    // 打开声卡要一百多毫秒，放在页面加载时做；真正出声要等玩家第一次操作
    open() {
      if (ctx) return;
      const K = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!K) return;
      try {
        ctx = new K({ latencyHint: 'interactive', sampleRate: RATE });
      } catch {
        try {
          ctx = new K();
        } catch {
          ctx = null;
          return;
        }
      }
      rig = createRig(ctx, true);
      A.volume(vol);
      ctx.onstatechange = () => {
        if (!A.on) return;
        if (late && performance.now() - late.t < 800) A.step(late.notes);
        late = null;
        A.pedal(...foot);
      };
    },
    // 玩家一动手就调。除了刚打开时的 suspended，来电、闹钟打断以后 iPhone 会停在 interrupted，也得自己叫醒
    unlock() {
      A.open();
      woke = true;
      if (ctx && !A.on && ctx.state !== 'closed') ctx.resume().catch(() => {});
    },
    volume(v) {
      vol = { ...vol, ...v };
      if (!ctx) return;
      const to = (g, x) => g.gain.setTargetAtTime(x, ctx.currentTime, 0.03);
      for (const k of ['music', 'fx']) for (const g of [rig[k].dry, rig[k].wet]) to(g, vol[k] ** 1.6 * 1.25);
      to(rig.out, vol.music || vol.fx ? LEVEL : 0); // 混响里还有两秒多的余音，静音要连它一起收
    },
    // 切到后台就停。回来时不看当初停在什么状态：飞快地切来切去，那个状态不可信
    suspend(x) {
      if (!ctx) return;
      if (x) ctx.suspend();
      else if (woke) ctx.resume().catch(() => {});
    },
    // 先把会用到的音排进队里，排在前面的先算
    prepare(list) {
      for (const [n, m] of list) ask(n, m);
    },
    ready: list => list.every(([n, m]) => bank.has(n + m)),
    idle(ms = 5) {
      const t = performance.now();
      while (left.length && performance.now() - t < ms) {
        const [n, m] = left.shift();
        if (!bank.has(n + m)) keep(n + m, calc(n, m));
      }
    },
    fx(name, gain = 1, o = {}) {
      if (A.on) hit(rig, rig.fx, name, '', ctx.currentTime + (o.delay ?? 0), gain, { wet: 0.12, ...o });
    },
    // 走一步：几个声部同时出声
    step(notes) {
      if (!A.on) {
        late = { t: performance.now(), notes };
        return;
      }
      const t = ctx.currentTime + 0.004;
      for (const q of notes) {
        const on = t + q.voice * 0.035;
        const h = hit(
          rig,
          rig.music,
          q.mute ? 'mute' : INST[q.voice],
          q.midi,
          on,
          (q.mute ? 0.3 : 0.42) * [1, 0.67, 0.92][q.voice],
          { pan: PAN[q.voice], wet: WET[q.voice] * (q.mute ? 0.5 : 1) },
        );
        if (q.mute) continue;
        const r = ring[q.voice];
        r.push(h); // 撞墙不打断正在响的实音；新的实音进来，旧音 90ms 收掉；踩着踏板就不收，最多叠 4 个
        while (r.length > (drones.size ? 4 : 1)) {
          const o = r.shift();
          o.g.gain.cancelScheduledValues(on);
          o.g.gain.setTargetAtTime(0, on, 0.09);
          o.s.stop(on + 1);
        }
      }
    },
    // 过关那一声：低音和主和弦立刻落下，延留音两拍后解决
    land(e, beat = 0.28) {
      if (!A.on) return;
      const bus = rig.music;
      const t = ctx.currentTime + 0.03;
      A.hush();
      hit(rig, bus, 'bass', e.bass, t, 0.34, { wet: 0.12 });
      pad = e.pad.map((m, i) => hit(rig, bus, 'pad', m, t, 0.09, { pan: (i - 0.5) * 0.5, wet: 0.5 }));
      if (e.sus) {
        hit(rig, bus, 'felt', e.sus[0], t + 0.1, 0.2, { pan: 0.1, wet: 0.5, fade: [2 * beat - 0.1, 2 * beat + 0.15] });
        hit(rig, bus, 'felt', e.sus[1], t + 2 * beat, 0.26, { pan: 0.1, wet: 0.55 });
      }
    },
    chord(tones, bass) {
      // 换铺底和弦
      if (!A.on || ![...tones.map(m => 'pad' + m), 'bass' + bass].every(k => bank.has(k))) return;
      const t = ctx.currentTime;
      if (pad)
        for (const h of pad) {
          h.g.gain.cancelScheduledValues(t);
          h.g.gain.setTargetAtTime(0, t, 0.5);
          h.s.stop(t + 3);
        }
      pad = tones.map((m, i) => hit(rig, rig.music, 'pad', m, t, 0.055, { pan: (i - 1.5) * 0.3, wet: 0.5 }));
      if (bass) hit(rig, rig.music, 'bass', bass, t, 0.16, { wet: 0.1 });
    },
    hush() {
      if (!ctx || !pad) return;
      const t = ctx.currentTime;
      for (const h of pad) h.g.gain.setTargetAtTime(0, t, 0.4);
      pad = null;
    },
    // 踏板 = 延音：踩着的时候一直有一个低低的持续音。a 主音、b 五度、c 高八度主音、d 高八度五度；四个调式都有纯五度
    pedal(bits, tonic) {
      foot = [bits, tonic];
      if (!ctx || (bits && !A.on)) return;
      const t = ctx.currentTime;
      [0, 7, 12, 19].forEach((up, i) => {
        const h = drones.get(i);
        if ((bits >> i) & 1) {
          if (h) return;
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(5), new Float32Array([0, 1, 0.5, 0.35, 0.12]))); // 加了 2、3、4 倍频，小喇叭也听得见
          o.frequency.value = 440 * 2 ** ((tonic + up - 69) / 12);
          g.gain.setValueAtTime(0, t);
          g.gain.setTargetAtTime(0.05, t, 0.09);
          o.connect(g);
          g.connect(rig.music.dry);
          g.connect(rig.music.wet);
          o.start();
          drones.set(i, { o, g });
        } else if (h) {
          h.g.gain.cancelScheduledValues(t);
          h.g.gain.setTargetAtTime(0, t, 0.14);
          h.o.stop(t + 1.2);
          drones.delete(i);
        }
      });
    },
    // 演奏整份谱。返回 { t0, beat }，画面按同一个时钟走
    perform(score) {
      if (!A.on) return null;
      const { bus, stop } = stage(0.06);
      const t0 = ctx.currentTime + 0.12;
      const p = schedule(rig, bus, score, t0, hit, 0, passes(score));
      return (perf = { t0, beat: p.beat, until: t0 + p.total, stop });
    },
    // 一首接一首：调用者临近时再排下一首
    chain() {
      if (!A.on) return null;
      const { bus, stop } = stage(0.12);
      perf = { until: Infinity, stop };
      return { add: (score, t0, link) => schedule(rig, bus, score, t0, hit, link) };
    },
    stop() {
      perf?.stop();
      perf = null;
    },
    // 换画面时全收掉：演奏、铺底和弦、踏板的持续音
    quiet() {
      A.stop();
      A.hush();
      A.pedal(0);
    },
    // 离线渲染：返回 WAV 的字节
    async wav(scores) {
      const at = timeline(scores);
      const end = at.at(-1);
      const off = new OfflineAudioContext(2, Math.ceil((end.t0 + length(end.score) + 0.9) * RATE), RATE);
      const R = createRig(off);
      for (const q of at) schedule(R, R.music, q.score, q.t0 + 0.05, hit, q.link);
      return encode(await off.startRendering());
    },
  };
  return A;
}
export const beatOf = s => 60 / s.bpm / 2; // 一步 = 一个八分音符
export const lap = s => Math.ceil(s.beats / s.seg) * s.seg; // 一遍补到整小节
export const passes = s => (s.beats <= 8 ? 3 : s.beats <= 16 ? 2 : 1); // 过关演奏几遍：独奏 → 二重 → 全奏；短的多放一遍
export const length = (s, laps = 1) => ((laps - 1) * lap(s) + s.beats) * beatOf(s) + 3.2;
// 连成一首时每首从什么时候开始：末音落在小节头，下一首的弱起正好填进这一小节的尾巴；换章多停一小节
export function timeline(scores) {
  let t = 0;
  return scores.map((s, i) => {
    const b = beatOf(s);
    const nx = scores[i + 1];
    let link = 0;
    if (nx) {
      link = s.seg - 1 - nx.off + (nx.mode !== s.mode ? s.seg : 0);
      while (link < 1) link += s.seg;
    }
    const q = { score: s, t0: t, beat: b, link };
    t += (s.beats + link) * b;
    return q;
  });
}
// link = 收尾之后几拍接下一首（0 = 这是最后一首，让尾音响完）；laps = 演奏几遍，和弦和低音只在最后一遍
function schedule(R, bus, s, t0, hit, link = 0, laps = 1) {
  const b = beatOf(s);
  const E = s.end;
  const H = (...a) => hit(R, bus, ...a);
  let e = t0;
  for (let p = 0; p < laps; p++) {
    const at = t0 + p * lap(s) * b;
    const left = laps - 1 - p;
    for (const q of s.notes) {
      if (left === 2 && q.who) continue; // 三遍里的第一遍只有你
      const arch = left ? 0.85 : 0.7 + 0.34 * Math.sin(Math.PI * Math.min(1, (q.beat + 0.5) / s.beats) ** 1.25 * 0.72);
      const human = (((q.beat * 7919 + q.voice * 104729) % 13) - 6) * 0.0007;
      H(
        q.mute ? 'mute' : INST[q.voice],
        q.midi,
        at + q.beat * b + q.voice * 0.012 + human,
        q.vel * arch * (q.mute ? 0.42 : 0.5),
        { pan: PAN[q.voice], wet: WET[q.voice] },
      );
    }
    if (left) continue;
    e = at + E.beat * b;
    s.chords.forEach((c, i) => {
      const d = ((s.chords[i + 1] ?? E).beat - c.beat) * b;
      const w = at + c.beat * b;
      H('bass', c.bass, w, 0.3, { wet: 0.08, fade: [d * 0.9, d + 0.35] });
      c.pad.forEach((m, k) => H('pad', m, w - 0.05, 0.085, { pan: (k - 1) * 0.4, wet: 0.4, fade: [d + 0.1, d + 1.1] }));
    });
  }
  const d = (link + 1) * b; // 终止：主和弦和最后一个旋律音同时落下
  H('bass', E.bass, e, link ? 0.34 : 0.42, { wet: 0.12, ...(link && { fade: [d * 0.8, d + 0.3] }) });
  E.pad.forEach((m, k) => {
    H('pad', m, e - 0.1, 0.1, { pan: (k - 0.5) * 0.5, wet: 0.5, fade: link ? [d * 0.8, d + 0.8] : [1.8, 3.6] });
    H('felt', m + 12, e + 0.05 + k * 0.055, link ? 0.15 : 0.2, {
      pan: -0.2 + k * 0.15,
      wet: 0.5,
      ...(link && { fade: [d, d + 1] }),
    });
  });
  if (E.sus && !link) {
    H('felt', E.sus[0], e + 0.16, 0.24, { pan: 0.1, wet: 0.5, fade: [2 * b - 0.1, 2 * b + 0.15] });
    H('felt', E.sus[1], e + 2 * b, 0.3, { pan: 0.1, wet: 0.55 });
    H('pad', E.sus[1], e + 2 * b - 0.1, 0.09, { pan: 0.2, wet: 0.5, fade: [1.4, 3] });
  }
  return { beat: b, total: link ? (s.beats + link) * b : length(s, laps) };
}
function encode(buf) {
  const n = buf.length;
  const ch = [buf.getChannelData(0), buf.getChannelData(1)];
  const o = new DataView(new ArrayBuffer(44 + n * 4));
  const w = (p, s) => [...s].forEach((c, i) => o.setUint8(p + i, c.charCodeAt(0)));
  w(0, 'RIFF');
  o.setUint32(4, 36 + n * 4, true);
  w(8, 'WAVEfmt ');
  o.setUint32(16, 16, true);
  o.setUint16(20, 1, true);
  o.setUint16(22, 2, true);
  o.setUint32(24, buf.sampleRate, true);
  o.setUint32(28, buf.sampleRate * 4, true);
  o.setUint16(32, 4, true);
  o.setUint16(34, 16, true);
  w(36, 'data');
  o.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++)
    for (let c = 0; c < 2; c++) o.setInt16(44 + i * 4 + c * 2, Math.max(-1, Math.min(1, ch[c][i])) * 32767, true);
  return new Uint8Array(o.buffer);
}
