// 终曲截图：node test/suite.mjs <输出目录> [宽x高] [dpr]
import { serve, launch } from '../tools/chrome.mjs';
import { mkdirSync } from 'node:fs';
const [, , out, size = '1280x800', dpr = '1'] = process.argv;
const [w, h] = size.split('x').map(Number);
mkdirSync(out, { recursive: true });
const s = await serve();
const b = await launch({ w, h, dpr: +dpr });
try {
  const p = await b.page(s.url + 'index.html', { w, h, dpr: +dpr, mobile: w < 700 });
  await p.until('DW.G.mode==="title"&&!DW.G.busy');
  await p.ev(`(()=>{for(const l of DW.LEVELS){const r=DW.solveLevel(l);DW.store.solve(l.id,r.path);}})()`);
  await p.ev(`(DW.suite(),1)`);
  await p.until('DW.U&&DW.U.k>=0', 12000);
  const at = await p.ev('DW.U.items.map(q=>+q.t0.toFixed(2)).concat(+DW.U.end.toFixed(2))');
  console.log('各首开始的秒数', at.join(' '));
  const jump = async t => {
    await p.ev(`(()=>{const now=DW.U.clock()-DW.U.t0;DW.U.t0-=${t}-now;})()`);
  };
  const mid = at[Math.floor(at.length / 2)];
  await jump(mid + 0.3);
  await p.sleep(900);
  await p.shot(`${out}/suite-1.png`);
  await jump(at.at(-1) - 1.2);
  await p.sleep(700);
  await p.shot(`${out}/suite-2.png`);
  await p.until('DW.U.done', 9000);
  await p.sleep(700);
  await p.shot(`${out}/suite-3.png`);
  console.log(p.logs.slice(0, 5).join('\n'));
} finally {
  await b.close();
  s.close();
}
