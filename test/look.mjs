// 截图走查：node test/look.mjs <输出目录> [--size=1280x800] [--dpr=1] [--only=title,wall,walls,L3,…]
// 标题（自己演一遍）、头一张练习、章名卡、几关的开局 / 走到一半 / 过关一瞬 / 海报页、海报墙（解了几关 / 全解开）
import { serve, launch } from '../tools/chrome.mjs';
import { mkdirSync } from 'node:fs';
const args = process.argv.slice(2);
const A = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => a.slice(2).split('=')));
const out = args.find(a => !a.startsWith('--'));
const [w, h] = (A.size ?? '1280x800').split('x').map(Number);
const dpr = +(A.dpr ?? 1);
const only = A.only?.split(',');
mkdirSync(out, { recursive: true });
const s = await serve();
const b = await launch({ w, h, dpr });
const view = { w, h, dpr, mobile: w < 700 };
const job = async (name, f) => {
  if (only && !only.includes(name)) return;
  const p = await b.page(s.url + 'index.html' + (name[0] === 'L' ? `?level=${name.slice(1)}` : ''), view);
  const shot = k => p.shot(`${out}/${name}${k}.png`);
  try {
    await p.until('globalThis.DW&&DW.G.mode&&!DW.G.busy', 9000);
    await f(p, shot);
  } catch (e) {
    console.log(name, String(e.message).slice(0, 500));
  }
  if (p.logs.length) console.log(name, p.logs.slice(0, 4).join('\n').slice(0, 900));
};
const wall = pick => async (p, shot) => {
  await p.ev(
    `(()=>{DW.LEVELS.forEach((l,i)=>{if(!l.tape&&(${pick}))DW.store.solve(l.id,DW.solveLevel(l).path,{tried:[101,10203],pause:i%3?null:[2,18]})});document.getElementById('t-wall').click()})()`,
  );
  await p.until('DW.G.mode==="wall"&&!DW.G.busy');
  await p.sleep(1500);
  await shot('');
};
const level = async (p, shot) => {
  const path = await p.ev('DW.solve().path');
  await p.sleep(300);
  await shot('a');
  for (const u of path.slice(0, -1)) {
    await p.ev(`DW.act(${u})`);
    await p.sleep(60);
  }
  await p.sleep(500);
  await shot('b');
  await p.ev(`DW.act(${path.at(-1)})`);
  await p.sleep(260);
  await shot('c');
  await p.until('DW.G.mode==="win"&&!DW.G.busy', 20000);
  await p.sleep(1200);
  await shot('d');
};
try {
  await Promise.all([
    job('title', async (p, shot) => {
      await p.sleep(400);
      await shot('0');
      await p.until('DW.G.title.solvedTitle()', 9000);
      await p.sleep(500);
      await shot('1');
      await p.key('Enter');
      await p.until('DW.G.mode==="play"&&!DW.G.busy', 6000);
      for (let i = 0; i < 4; i++) {
        await p.sleep(700);
        await shot(`-练习${i}`);
        await p.key('ArrowRight');
      }
    }),
    job('wall', wall('i%7<4&&i<18')),
    job('walls', wall('true')),
    ...(only?.filter(n => n[0] === 'L') ?? ['L1', 'L3', 'L5', 'L8']).map(n => job(n, level)),
  ]);
} finally {
  await b.close();
  s.close();
}
