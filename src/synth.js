// 音色。全部是纯函数：给频率，算出一段波形。没有采样文件，也就能在测试里逐个量响度、频谱和爆音。
// 整个模块包在一个函数里，因为它的源码要原样送进后台线程执行。
export function makeSynth() {
  const TAU = Math.PI * 2;
  const rng = s => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  // 模态合成：每个分音 = [频率比, 幅度, 衰减到千分之一的秒数]，双段衰减更像真的弦
  function modal(
    sr,
    f,
    dur,
    parts,
    {
      attack = 0.003,
      detune = 0.5,
      spread = 0.5,
      tail = 0.22,
      trem = 0,
      tremHz = 4.6,
      noise = 0,
      noiseHz = 1800,
      noiseT = 0.012,
      seed = 1,
    } = {},
  ) {
    const n = Math.ceil(dur * sr);
    const L = new Float32Array(n);
    const R = new Float32Array(n);
    const r = rng(seed);
    for (const [ratio, amp, t60] of parts) {
      if (f * ratio > sr * 0.45) continue;
      for (const side of [-1, 1]) {
        const w = (TAU * f * ratio * 2 ** ((side * detune) / 1200)) / sr;
        const k = Math.exp(-6.9 / (t60 * sr));
        const k2 = Math.exp(-6.9 / (t60 * 3.2 * sr));
        // 用递推振子，避免每个采样点都算正弦
        let a = Math.sin(r() * 0.4);
        let b = Math.sin(Math.asin(a) - w);
        let c = 2 * Math.cos(w);
        let e1 = 1 - tail;
        let e2 = tail;
        const gl = amp * 0.5 * (1 - side * spread * 0.5);
        const gr = amp * 0.5 * (1 + side * spread * 0.5);
        for (let i = 0; i < n; i++) {
          const y = a;
          const e = e1 + e2;
          L[i] += y * e * gl;
          R[i] += y * e * gr;
          a = c * a - b;
          b = y;
          e1 *= k;
          e2 *= k2;
        }
      }
    }
    if (noise) {
      let lp = 0;
      let hp = 0;
      const q = 1 - Math.exp((-TAU * noiseHz) / sr);
      const kk = Math.exp(-1 / (noiseT * sr));
      let e = noise;
      for (let i = 0; i < Math.min(n, (sr * noiseT * 8) | 0); i++) {
        const x = r() * 2 - 1;
        lp += (x - lp) * q;
        hp += (lp - hp) * 0.06;
        const y = (lp - hp) * e;
        e *= kk;
        L[i] += y;
        R[i] += y;
      }
    }
    const A = Math.max(1, (attack * sr) | 0);
    const Z = (n * 0.34) | 0; // 尾巴收得长一点，避免低音被切断
    for (let i = 0; i < A; i++) {
      const g = 0.5 - 0.5 * Math.cos((Math.PI * i) / A);
      L[i] *= g;
      R[i] *= g;
    }
    if (trem)
      for (let i = 0; i < n; i++) {
        const m = Math.sin((TAU * tremHz * i) / sr) * trem * Math.min(1, i / (sr * 0.25));
        L[i] *= 1 - m;
        R[i] *= 1 + m;
      }
    for (let i = 0; i < Z; i++) {
      const g = 0.5 - 0.5 * Math.cos((Math.PI * i) / Z);
      L[n - 1 - i] *= g;
      R[n - 1 - i] *= g;
    }
    return level([L, R]);
  }
  function level(w, to = 0.9) {
    let p = 0;
    for (const c of w)
      for (const v of c) {
        const a = v < 0 ? -v : v;
        if (a > p) p = a;
      }
    if (p) for (const c of w) for (let i = 0; i < c.length; i++) c[i] *= to / p;
    return w;
  }
  const scaleT = (f, base) => base * Math.min(1.6, Math.max(0.35, (330 / f) ** 0.55));

  const VOICES = {
    // 你：毡槌敲弦，暖，起音清楚
    felt(sr, m) {
      const f = hz(m);
      const T = scaleT(f, 2.6);
      const B = 0.00035;
      const p = [];
      for (let n = 1; n <= 9; n++)
        p.push([
          n * Math.sqrt(1 + B * n * n),
          n ** -1.55 * Math.exp(-(n - 1) * 0.16 * (f / 330)),
          T / (1 + 0.42 * (n - 1)),
        ]);
      return modal(sr, f, Math.min(3.4, T * 1.35), p, {
        attack: 0.0028,
        detune: 0.7,
        spread: 0.45,
        noise: 0.11,
        noiseHz: 1500,
        noiseT: 0.009,
        seed: m,
      });
    },
    // 回声：带一点颤音的铝片琴，柔，像从远处传回来
    vibe(sr, m) {
      const f = hz(m);
      const T = scaleT(f, 3.4);
      return modal(
        sr,
        f,
        Math.min(3.8, T * 1.2),
        [
          [1, 1, T],
          [3.0, 0.3, T * 0.55],
          [5.0, 0.1, T * 0.3],
          [9.9, 0.025, T * 0.08],
        ],
        {
          attack: 0.01,
          detune: 0.35,
          spread: 0.5,
          trem: 0.16,
          tail: 0.3,
          noise: 0.035,
          noiseHz: 900,
          noiseT: 0.014,
          seed: m + 99,
        },
      );
    },
    // 第三声部：钢片琴，亮而短
    celesta(sr, m) {
      const f = hz(m);
      const T = scaleT(f, 1.7);
      return modal(
        sr,
        f,
        Math.min(2.4, T * 1.4),
        [
          [1, 1, T],
          [4.0, 0.32, T * 0.35],
          [9.9, 0.1, T * 0.1],
        ],
        { attack: 0.0015, detune: 0.35, spread: 0.5, noise: 0.05, noiseHz: 3200, noiseT: 0.005, seed: m + 199 },
      );
    },
    // 撞墙：闷住的弦，加一点木头声
    mute(sr, m) {
      const f = hz(m);
      return modal(
        sr,
        f,
        0.34,
        [
          [1, 1, 0.2],
          [2.01, 0.5, 0.11],
          [3.02, 0.25, 0.07],
          [4.1, 0.12, 0.04],
        ],
        { attack: 0.0015, detune: 0.4, spread: 0.2, tail: 0, noise: 0.55, noiseHz: 1100, noiseT: 0.01, seed: m + 299 },
      );
    },
    bass(sr, m) {
      const f = hz(m);
      return modal(
        sr,
        f,
        3.6,
        [
          [1, 1, 2.6],
          [2, 0.38, 1.5],
          [3, 0.14, 0.8],
          [4, 0.05, 0.5],
        ],
        { attack: 0.012, tail: 0.1, detune: 0.3, spread: 0.1, seed: m + 399 },
      );
    },
    // 铺底：慢起慢落的弦乐群
    pad(sr, m, dur = 5.2) {
      const f = hz(m);
      const n = Math.ceil(dur * sr);
      const L = new Float32Array(n);
      const R = new Float32Array(n);
      const r = rng(m + 499);
      for (let h = 1; h <= 6; h++)
        for (let k = 0; k < 3; k++) {
          const det = (r() - 0.5) * 9;
          const w = (TAU * f * h * 2 ** (det / 1200)) / sr;
          const amp = h ** -1.75 * 0.33 * Math.exp((-(h - 1) * f) / 1500);
          const pan = r();
          if (f * h > sr * 0.45) continue;
          let a = Math.sin(r() * TAU);
          let b = Math.sin(Math.asin(a) - w);
          const c = 2 * Math.cos(w);
          const vw = (TAU * (0.09 + r() * 0.21)) / sr;
          const vp = r() * TAU;
          for (let i = 0; i < n; i++) {
            const y = a;
            const g = amp * (0.78 + 0.22 * Math.sin(vp + vw * i));
            L[i] += y * g * Math.sqrt(1 - pan);
            R[i] += y * g * Math.sqrt(pan);
            a = c * a - b;
            b = y;
          }
        }
      const A = Math.min(n, (1.1 * sr) | 0);
      const Z = Math.min(n, (1.9 * sr) | 0);
      for (let i = 0; i < A; i++) {
        const g = 0.5 - 0.5 * Math.cos((Math.PI * i) / A);
        L[i] *= g;
        R[i] *= g;
      }
      for (let i = 0; i < Z; i++) {
        const g = 0.5 - 0.5 * Math.cos((Math.PI * i) / Z);
        L[n - 1 - i] *= g;
        R[n - 1 - i] *= g;
      }
      return level([L, R], 0.6);
    },
  };
  const buf = (sr, d) => [new Float32Array((sr * d) | 0), new Float32Array((sr * d) | 0)];
  // 音效都从印刷车间里来：纸、滚筒、压印
  const FX = {
    // 套准的一下：压力下去、金属扣上
    register(sr) {
      const [L, R] = buf(sr, 0.9);
      const r = rng(7);
      let ph = 0;
      let lp = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        ph += (TAU * (52 + 120 * Math.exp(-t * 38))) / sr;
        lp += (r() * 2 - 1 - lp) * 0.32;
        const thump = Math.sin(ph) * Math.exp(-t * 11) * 0.9;
        const clack = lp * Math.exp(-t * 95) * 0.9 + (t > 0.024 ? lp * Math.exp(-(t - 0.024) * 120) * 0.5 : 0);
        const ring = (Math.sin(TAU * 1864 * t) * 0.1 + Math.sin(TAU * 2793 * t) * 0.06) * Math.exp(-t * 14);
        const y = (thump + clack + ring) * Math.min(1, i / 40);
        L[i] = y;
        R[i] = y * 0.96;
      }
      return level([L, R]);
    },
    // 滚筒：一块版印过去
    roller(sr) {
      const [L, R] = buf(sr, 0.62);
      const r = rng(17);
      let l1 = 0;
      let l2 = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const u = t / 0.62;
        const e = Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.7;
        const tick = Math.exp(-((t * 21) % 1) * 7);
        l1 += (r() * 2 - 1 - l1) * 0.1;
        l2 += (r() * 2 - 1 - l2) * 0.42;
        const y = (l1 * 1.1 + l2 * 0.28 * tick) * e;
        L[i] = y * (1 - u * 0.5);
        R[i] = y * (0.5 + u * 0.5);
      }
      return [L, R];
    },
    // 走纸
    paper(sr) {
      const [L, R] = buf(sr, 0.42);
      const r = rng(27);
      let lp = 0;
      let hp = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        const u = t / 0.42;
        const x = r() * 2 - 1;
        const k = 0.18 + 0.5 * u;
        lp += (x - lp) * k;
        hp += (lp - hp) * 0.08;
        const e = Math.sin(Math.PI * u) ** 1.4 * (0.75 + 0.25 * Math.sin(u * 40));
        const y = (lp - hp) * e * 0.55;
        L[i] = y;
        R[i] = y * (0.7 + 0.3 * u);
      }
      return [L, R];
    },
    // 桥升起 / 落下：短促的纸板声
    up(sr) {
      return thunk(sr, 210, 330, 0.13);
    },
    down(sr) {
      return thunk(sr, 280, 150, 0.14);
    },
    tick(sr) {
      const [L, R] = buf(sr, 0.05);
      const r = rng(3);
      let lp = 0;
      for (let i = 0; i < L.length; i++) {
        const t = i / sr;
        lp += (r() * 2 - 1 - lp) * 0.5;
        L[i] = R[i] = (lp * 0.5 + Math.sin(TAU * 1250 * t) * 0.35) * Math.exp(-t * 130) * Math.min(1, i / 20);
      }
      return [L, R];
    },
  };
  function thunk(sr, f0, f1, d) {
    const [L, R] = buf(sr, d * 2);
    const r = rng(f0);
    let ph = 0;
    let lp = 0;
    for (let i = 0; i < L.length; i++) {
      const t = i / sr;
      const u = Math.min(1, t / d);
      ph += (TAU * (f0 + (f1 - f0) * u)) / sr;
      lp += (r() * 2 - 1 - lp) * 0.22;
      const y = (Math.sin(ph) * 0.5 + lp * 0.7) * Math.exp(-t * 26) * Math.min(1, i / 60);
      L[i] = y;
      R[i] = y;
    }
    return [L, R];
  }
  // 混响：高频衰减得比低频快的扩散噪声，加几个早期反射
  function impulse(sr, T = 2.3) {
    const n = (T * 1.15 * sr) | 0;
    const out = [];
    for (const s of [41, 83]) {
      const r = rng(s);
      const y = new Float32Array(n);
      let a = 0;
      let b = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        const x = r() * 2 - 1;
        a += (x - a) * 0.18;
        b += (x - b) * 0.55;
        y[i] =
          (a * 1.5 * Math.exp((-6.9 * t) / T) +
            (b - a) * 0.8 * Math.exp((-6.9 * t) / (T * 0.62)) +
            (x - b) * 0.22 * Math.exp((-6.9 * t) / (T * 0.28))) *
          Math.min(1, t / 0.018);
      }
      for (let k = 0; k < 7; k++) {
        const i = ((0.009 + r() * 0.05) * sr) | 0;
        y[i] += (r() < 0.5 ? -1 : 1) * (0.55 - k * 0.06);
      }
      let e = 0;
      for (const v of y) e += v * v;
      const g = 1 / Math.sqrt(e);
      for (let i = 0; i < n; i++) y[i] *= g;
      out.push(y);
    }
    return out;
  }
  return { hz, VOICES, FX, impulse };
}
const M = makeSynth();
export const hz = M.hz;
export const VOICES = M.VOICES;
export const FX = M.FX;
export const impulse = M.impulse;
