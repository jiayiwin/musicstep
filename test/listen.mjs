// 「听」：我听不见，只能量。每一卷连起来离线渲染一遍，逐首检查响度、削波、静音和爆音。
//   node test/listen.mjs [输出前缀]      给了前缀就把每一卷的 wav 存下来
import { writeFileSync } from 'node:fs';
import { serve, launch } from '../tools/chrome.mjs';
import { VOLUMES } from '../src/course.js';

const out = process.argv[2];
const s = await serve();
const b = await launch({ w: 640, h: 480 });
const dB = x => 20 * Math.log10(x + 1e-9);
let failed = 0;
async function hear({ name }, vol) {
  const lines = [];
  const check = (ok, text) => {
    if (!ok) failed++;
    lines.push(`${ok ? '✓' : '✗'} ${text}`);
  };
  const p = await b.page(s.url + 'index.html', { w: 640, h: 480 });
  await p.until('DW.G.mode==="title"&&!DW.G.busy');
  const r = await p.ev(`(async () => {
    for (const l of DW.LEVELS) DW.store.solve(l.id, DW.solveLevel(l).path);
    DW.suite(${vol});
    while (!DW.U) await new Promise(ok => setTimeout(ok, 30));
    const items = DW.U.items.map(q => ({ name: q.l.name, t0: q.t0, score: q.score })), t = performance.now();
    const wav = await DW.audio.wav(items.map(q => q.score)), ms = performance.now() - t;
    const d = new DataView(wav.buffer), n = (wav.length - 44) / 4, rate = d.getUint32(24, true), frame = Math.round(rate * .1);
    let peak = 0, clip = 0, dc = 0, jump = 0, jumpAt = 0, last = 0, sum = 0; const env = [];
    for (let i = 0; i < n; i++) {
      const L = d.getInt16(44 + i * 4, true) / 32768, R = d.getInt16(46 + i * 4, true) / 32768, m = (L + R) / 2;
      peak = Math.max(peak, Math.abs(L), Math.abs(R)); if (Math.abs(L) > .999 || Math.abs(R) > .999) clip++;
      dc += m; if (Math.abs(m - last) > jump) { jump = Math.abs(m - last); jumpAt = i / rate; } last = m;
      sum += m * m; if (i % frame === frame - 1) { env.push(Math.sqrt(sum / frame)); sum = 0; }
    }
    let text = ''; if (${!!out}) for (let i = 0; i < wav.length; i += 8192) text += String.fromCharCode(...wav.subarray(i, i + 8192));
    return { ms, rate, sec: n / rate, peak, clip, dc: dc / n, jump, jumpAt, env, items: items.map(q => ({ name: q.name, t0: q.t0 })), wav: btoa(text) };
  })()`);
  const rms = a => Math.sqrt(a.reduce((x, e) => x + e * e, 0) / a.length);
  const loud = r.items.map((q, i) =>
    dB(rms(r.env.slice(Math.floor(q.t0 * 10), Math.floor((r.items[i + 1]?.t0 ?? r.sec - 2) * 10)))),
  );
  const body = r.env.slice(3, Math.floor((r.sec - 3) * 10));
  const mean = loud.reduce((a, x) => a + x, 0) / loud.length;
  let gap = 0;
  let run = 0;
  for (const e of body) {
    run = dB(e) < -50 ? run + 0.1 : 0;
    gap = Math.max(gap, run);
  }
  lines.push(`【${name}】${r.items.length} 首，${r.sec.toFixed(1)} 秒，渲染用了 ${(r.ms / 1000).toFixed(1)} 秒`);
  lines.push(r.items.map((q, i) => `${q.name} ${loud[i].toFixed(1)}`).join('  '));
  check(r.clip === 0, `没有削波（峰值 ${r.peak.toFixed(3)}）`);
  check(r.peak < 0.95 && r.peak > 0.3, '峰值留有余量，也不至于太小声');
  check(Math.abs(r.dc) < 0.002, `没有直流偏移（${r.dc.toExponential(1)}）`);
  check(r.jump < 0.35, `没有爆音（相邻两个采样最多差 ${r.jump.toFixed(3)}，在 ${r.jumpAt.toFixed(1)} 秒）`);
  check(gap < 0.6, `曲子之间不断气（最长静音 ${gap.toFixed(1)} 秒）`);
  check(
    loud.every(x => Math.abs(x - mean) < 5),
    `每首响度接近（平均 ${mean.toFixed(1)} dB，最大偏离 ${Math.max(...loud.map(x => Math.abs(x - mean))).toFixed(1)} dB）`,
  );
  check(!p.logs.length, `没有报错 ${p.logs.slice(0, 2).join(' ')}`);
  if (out) writeFileSync(`${out}-${vol + 1}.wav`, Buffer.from(r.wav, 'base64'));
  console.log(lines.join('\n'));
}
try {
  await Promise.all(VOLUMES.map(hear));
} finally {
  await b.close();
  s.close();
}
process.exit(failed ? 1 : 0);
