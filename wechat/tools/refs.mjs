// 在电脑上画出体检要比的那几幅，记成 src/refs.js。改了画面以后要重跑：pack → refs → pack
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { stand } from '../test/drive.mjs';
const s = await stand();
try {
  const p = await s.phone();
  const shots = await p.ev(`(async()=>{const {probe:q}=GameGlobal;const o={};for(const [id,path] of Object.entries(q.SHOTS))o[id]=q.grid(id==='sheet'?q.sheet():q.still(id,path));return o})()`);
  const hex = a => a.map(v => v.toString(16).padStart(2, '0')).join('');
  writeFileSync(join(import.meta.dirname, '../src/refs.js'), `// 由 tools/refs.mjs 生成：体检那几幅画，每格的平均色\nexport const REFS = {\n${Object.entries(shots).map(([k, v]) => `  ${k}: '${hex(v)}',`).join('\n')}\n};\n`);
  console.log(Object.entries(shots).map(([k, v]) => `${k} ${v.length / 3} 格`).join('，'), await p.errors());
} finally {
  await s.close();
}
