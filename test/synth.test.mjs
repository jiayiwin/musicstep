// 逐个音色量：有没有爆音、直流、NaN，音高准不准，尾巴有没有收干净，算得快不快。
import { VOICES, FX, impulse, hz } from '../src/synth.js';
const sr = 44100;
let bad = 0;
const fail = m => {
  bad++;
  console.log('✗ ' + m);
};
const stat = ([L, R]) => {
  let pk = 0;
  let dc = 0;
  let e = 0;
  let jump = 0;
  for (let i = 0; i < L.length; i++) {
    const v = (L[i] + R[i]) / 2;
    if (!Number.isFinite(v)) return { nan: true };
    pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
    dc += v;
    e += v * v;
    if (i) jump = Math.max(jump, Math.abs(L[i] - L[i - 1]));
  }
  return {
    pk,
    dc: dc / L.length,
    rms: Math.sqrt(e / L.length),
    end: Math.max(Math.abs(L.at(-1)), Math.abs(R.at(-1))),
    start: Math.abs(L[0]),
    jump,
    dur: L.length / sr,
  };
};
// 自相关找基频
function pitch(x, guess) {
  const N = 8192;
  const o = (sr * 0.06) | 0;
  const lo = Math.floor(sr / guess / 1.06);
  const hi = Math.ceil((sr / guess) * 1.06);
  let best = -1;
  let at = 0;
  const c = l => {
    let s = 0;
    for (let i = 0; i < N; i++) s += x[o + i] * x[o + i + l];
    return s;
  };
  const m = [];
  for (let l = lo; l <= hi; l++) {
    m[l] = c(l);
    if (m[l] > best) {
      best = m[l];
      at = l;
    }
  }
  const a = m[at - 1] ?? 0;
  const b = m[at];
  const d = m[at + 1] ?? 0;
  const k = (a - d) / (2 * (a - 2 * b + d) || 1);
  return sr / (at + k);
}
for (const [name, f] of Object.entries(VOICES)) {
  const t0 = performance.now();
  const rows = [];
  for (const m of name === 'bass'
    ? [31, 38, 43, 50]
    : name === 'pad'
      ? [50, 57, 62, 69]
      : [48, 55, 60, 67, 72, 79, 84, 91]) {
    const w = f(sr, m);
    const s = stat(w);
    if (s.nan) {
      fail(`${name} ${m} NaN`);
      continue;
    }
    if (Math.abs(s.dc) > 2e-3) fail(`${name} ${m} 直流 ${s.dc}`);
    if (s.end > 2e-3) fail(`${name} ${m} 尾巴没收干净 ${s.end}`);
    if (s.start > 0.05) fail(`${name} ${m} 起音爆 ${s.start}`);
    if (name !== 'mute' && name !== 'pad') {
      const p = pitch(w[0], hz(m));
      const cents = 1200 * Math.log2(p / hz(m));
      if (Math.abs(cents) > 9) fail(`${name} ${m} 音高偏 ${cents.toFixed(1)} 音分`);
    }
    rows.push(`${m}:峰${s.pk.toFixed(2)}/均${s.rms.toFixed(3)}/${s.dur.toFixed(1)}s`);
  }
  console.log(name.padEnd(8), rows.join('  '), `${((performance.now() - t0) / rows.length).toFixed(1)}ms/个`);
}
for (const [name, f] of Object.entries(FX)) {
  const s = stat(f(sr));
  if (s.nan) fail(name);
  if (s.end > 3e-3) fail(`${name} 尾巴 ${s.end}`);
  console.log(
    name.padEnd(8),
    `峰${s.pk.toFixed(2)} 均${s.rms.toFixed(3)} ${s.dur.toFixed(2)}s 跳变${s.jump.toFixed(2)}`,
  );
}
const t0 = performance.now();
const ir = impulse(sr);
console.log(
  '混响',
  ir
    .map(y => stat([y, y]))
    .map(s => `峰${s.pk.toFixed(2)} ${s.dur.toFixed(1)}s`)
    .join(' '),
  `${(performance.now() - t0).toFixed(0)}ms`,
);
console.log(bad ? `${bad} 处不合格` : '音色全部合格');
process.exit(bad ? 1 : 0);
