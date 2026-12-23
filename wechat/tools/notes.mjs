// 把要用到的音提前算好，压成 mp3 放进包里。iPhone 的微信没有即时编译，现算一关的音要好几秒。
// 用法：node tools/notes.mjs [几关]　（要有 ffmpeg）
// 每个文件开头埋了一个脉冲：mp3 解出来前面会多一小段空白，各家解码器多出来的长短不一样，找到脉冲就知道音从哪里开始。
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, readFileSync, statSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { VOICES, FX } from '../../src/synth.js';
import { compile } from '../../src/core.js';
import { LEVELS } from '../../src/levels.js';
import { tuning, MODES, voicing } from '../../src/music.js';
import { INST, endParts } from './parts.mjs';

const RATE = 48000;
export const MARK = Math.round(0.04 * RATE); // 脉冲在这里
export const FROM = Math.round(0.1 * RATE); // 音从这里开始
const many = +(process.argv[2] ?? 3);
const out = join(import.meta.dirname, '../game/snd');

const need = new Map();
const want = (n, m = '') => need.set(n + m, [n, m]);
for (const l of LEVELS.filter(l => !l.tape).slice(0, many)) {
  const C = compile(l);
  const t = tuning(C, l.ch);
  C.start.forEach((_, v) =>
    C.cells.forEach((_, k) => {
      want(INST[v], t.at(v, k));
      for (let d = 0; d < 4; d++) want('mute', t.ghost(v, k, d));
    }),
  );
  for (const q of endParts(t.end)) want(...q);
  for (const c in MODES[l.ch].chords) {
    const { bass, pad } = voicing(l.ch, c);
    want('bass', bass);
    pad.forEach(m => want('pad', m));
  }
}
for (const k in FX) want(k);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
let sec = 0;
for (const [k, [n, m]] of need) {
  const [L, R] = VOICES[n] ? VOICES[n](RATE, m) : FX[n](RATE);
  const N = FROM + L.length;
  const pcm = Buffer.alloc(N * 8);
  for (const [i, v] of [[-1, 0.45], [0, 0.9], [1, 0.45]]) for (const c of [0, 1]) pcm.writeFloatLE(v, (MARK + i) * 8 + c * 4);
  for (let i = 0; i < L.length; i++) {
    pcm.writeFloatLE(L[i], (FROM + i) * 8);
    pcm.writeFloatLE(R[i], (FROM + i) * 8 + 4);
  }
  sec += N / RATE;
  execFileSync('ffmpeg', ['-v', 'error', '-f', 'f32le', '-ar', String(RATE), '-ac', '2', '-i', 'pipe:0', '-c:a', 'libmp3lame', '-b:a', '96k', '-joint_stereo', '1', '-y', join(out, k + '.mp3')], { input: pcm });
}
writeFileSync(join(import.meta.dirname, '../src/shelf.js'), `// 由 tools/notes.mjs 生成：包里有哪些音\nexport const SHELF = '${[...need.keys()].join(' ')}'.split(' ');\n`);
const size = readdirSync(out).reduce((s, f) => s + statSync(join(out, f)).size, 0);
console.log(`${need.size} 个音，${sec.toFixed(0)} 秒，${(size / 1024).toFixed(0)} KB`);

// 核对：解开来，找到脉冲，和原来的波形逐点对
let worst = 0, name = '', late = new Set();
for (const [k, [n, m]] of need) {
  const pcm = execFileSync('ffmpeg', ['-v', 'error', '-i', join(out, k + '.mp3'), '-f', 'f32le', '-ac', '2', 'pipe:1'], { maxBuffer: 1 << 28 });
  const x = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.length >> 2);
  let at = 0, top = 0;
  for (let i = 0; i < 0.095 * RATE; i++) if (Math.abs(x[i * 2]) > top) [at, top] = [i, Math.abs(x[i * 2])];
  late.add(at - MARK);
  const [L] = VOICES[n] ? VOICES[n](RATE, m) : FX[n](RATE);
  let e = 0, s = 0;
  for (let i = 0; i < L.length; i++) { const q = x[(at - MARK + FROM + i) * 2] ?? 0; e += (q - L[i]) ** 2; s += L[i] ** 2; }
  const r = Math.sqrt(e / s);
  if (r > worst) [worst, name] = [r, k];
}
console.log(`解开后和原波形的差最大 ${(worst * 100).toFixed(1)}%（${name}）；开头多出来的空白 ${[...late].join('、')} 个采样点`);
