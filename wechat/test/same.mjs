// 每一关逐关比：小游戏的 WebGL1 画法和网页版的 WebGL2 画法，两倍屏，开局和走几步以后各一张。
// 3×3 平均以后，任一颜色差超过 40（满分 255）算「明显不同」。node test/same.mjs [从第几关] [到第几关]
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { stand } from './drive.mjs';
import { LEVELS } from '../../src/levels.js';
const here = join(import.meta.dirname, '..');
const [from, to] = [+(process.argv[2] ?? 1), +(process.argv[3] ?? LEVELS.length)];
const code = execFileSync(process.execPath, [join(here, 'tools/pack.mjs'), '--web2'], { encoding: 'utf8', maxBuffer: 1 << 26 });
const s = await stand();
try {
  const p = await s.phone('', { dpr: 1 });
  await p.nap(300);
  await p.ev(`window.b=twin(${JSON.stringify(code)});window.a=GameGlobal.probe;
    window.blur=({px,W,H})=>{const o=new Float32Array(W*H*3);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)for(let c=0;c<3;c++){let t=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)t+=px[((y+j)*W+x+i)*4+c];o[(y*W+x)*3+c]=t/9}return o};
    window.cmp=(id,path)=>{const A=blur(a.still(id,path,2)),B=blur(b.still(id,path,2));let n=0,sum=0;for(let i=0;i<A.length;i+=3){const d=Math.max(Math.abs(A[i]-B[i]),Math.abs(A[i+1]-B[i+1]),Math.abs(A[i+2]-B[i+2]));sum+=d;if(d>40)n++}return [n/(A.length/3)*100,sum/(A.length/3)]};0`);
  const rows = [];
  for (const l of LEVELS.slice(from - 1, to)) for (const path of [[], [1, 2, 1, 0]]) rows.push([`${l.id}${path.length ? '+4' : ''}`, ...(await p.ev(`cmp('${l.id}',${JSON.stringify(path)})`))]);
  const pct = rows.map(r => r[1]).sort((x, y) => x - y);
  const top = rows.reduce((x, y) => (y[1] > x[1] ? y : x));
  console.log(`${rows.length} 幅：明显不同的像素，中位数 ${pct[pct.length >> 1].toFixed(2)}%，最多 ${top[1].toFixed(2)}%（${top[0]}）；平均色差最大 ${Math.max(...rows.map(r => r[2])).toFixed(1)}/255`);
  const err = await p.errors();
  if (err.length || top[1] > 1) (console.log(err.slice(0, 3)), (process.exitCode = 1));
} finally {
  await s.close();
}
