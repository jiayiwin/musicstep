// 穷举工具（tools/atlas.mjs）和正式求解器是两套代码：现场翻几小批关，抽样对拍最短步数、解的种数、解法本身。
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT } from '../tools/chrome.mjs';
import { compile, initial, step, won } from '../src/core.js';
import { solve } from '../src/solve.js';

const canon = (delay, mirror) => ({ kind: 'canon', delay, ...(mirror && { mirror }) });
const BATCH = [
  ['卡农', [canon(1)], '4-6', 'aA'],
  ['晚两拍', [canon(2)], '4-5', 'aA'],
  ['倒影', [canon(1, 'v')], '4-6', 'a1'],
  ['逆行', [{ kind: 'crab', delay: 2, mirror: 'both' }], '4-5', 'aA'],
  ['赋格', [canon(1), canon(2)], '4-5', ''],
];
const dir = mkdtempSync(join(tmpdir(), 'duiwei-atlas-'));
let bad = 0;
let all = 0;
try {
  for (const [name, echo, n, pal] of BATCH) {
    const out = join(dir, 'x.json');
    const args = [
      `--echo=${JSON.stringify(echo)}`,
      `--n=${n}`,
      `--pal=${pal}`,
      '--jobs=4',
      '--secs=12',
      `--out=${out}`,
    ];
    execFileSync(process.execPath, [join(ROOT, 'tools/atlas.mjs'), ...args], { stdio: 'ignore' });
    const found = Object.values(JSON.parse(readFileSync(out, 'utf8'))).flatMap(a => a.slice(0, 6));
    for (const o of found) {
      const C = compile(o.L);
      const r = solve(C, initial(C), { maxDepth: 24 });
      let S = initial(C);
      for (const c of o.path) S = step(C, S, 'URDL'.indexOf(c)).S;
      if (r.len === o.len && r.ways === o.ways && won(C, S)) continue;
      if (bad++ < 5)
        console.log(`✗ ${name}：穷举说 ${o.len} 步 ${o.ways} 种（${o.path}），求解器说 ${r.len} 步 ${r.ways} 种`);
    }
    all += found.length;
    if (!found.length) {
      bad++;
      console.log(`✗ ${name}：一关也没翻出来`);
    }
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log(`穷举对拍：${all} 关，不一致 ${bad}`);
process.exit(bad ? 1 : 0);
