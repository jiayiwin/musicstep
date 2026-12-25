// 每一关、每一张练习在几种手机上都摆得开：格子够大；关名、规则、字条、「退几步」不盖棋盘、不出屏幕、不压胶囊；棋盘不压谱带。
// 用法：node test/crowd.mjs [从第几关] [到第几关]　不写就全查，练习跟在最后面
import { stand } from './drive.mjs';
import { LEVELS } from '../../src/levels.js';
import { LESSONS } from '../../src/lessons.js';
const Q = 'GameGlobal.probe';
const SIZES = [
  ['小屏老手机', 'nosafe', { w: 320, h: 568, dpr: 1 }, 34],
  ['没有刘海的', 'nosafe', { w: 375, h: 667, dpr: 1 }, 40],
  ['瘦长的', '', { w: 360, h: 780, dpr: 1 }, 40],
  ['大平板', '', { w: 834, h: 1112, dpr: 1 }, 60],
];
const SPOT = `(()=>{const q=${Q},{P,G,$}=q,C=q.DW.C,c=G.cam;q.live.flush();
  const B=C.cells.map(({x,y})=>[...c.project(x-.45,y-.45,.4),...c.project(x+.45,y+.45,0)]);
  const cell=c.project(1,0,0)[0]-c.project(0,0,0)[0],band=$('band').getBoundingClientRect(),bad=[];
  const cap=wx.getMenuButtonBoundingClientRect();
  for(const id of ['slug','p-note','b-dead','x-text','x-do']){const e=$(id);if(!e||e.seen!==q.live.all||!e.offsetWidth)continue;const r=e.getBoundingClientRect();
    if(r.left<0||r.right>P.W||r.top<0||r.bottom>P.H)bad.push(id+' 出了屏幕');
    if(B.some(b=>b[2]>r.left&&b[0]<r.right&&b[3]>r.top&&b[1]<r.bottom))bad.push(id+' 压着棋盘')}
  if(B.some(b=>b[0]<0||b[2]>P.W||b[1]<0))bad.push('棋盘出了屏幕');
  if(B.some(b=>b[2]>cap.left&&b[1]<cap.bottom))bad.push('棋盘压着胶囊');
  if(B.some(b=>b[3]>band.top+1))bad.push('棋盘压着谱带');
  return [cell,bad]})()`;
const all = [...LEVELS, ...LESSONS].map(l => l.id);
const [from, to] = [+(process.argv[2] ?? 1), +(process.argv[3] ?? all.length)];
const s = await stand();
let bad = 0;
async function one([name, q, size, least]) {
  const p = await s.phone(q, size);
  const wrong = [];
  let small = [1e9];
  for (const id of all.slice(from - 1, to)) {
    await p.ev(`${Q}.G.mode='x';${Q}.DW.show('${id}');0`);
    await p.until(`${Q}.G.mode==='play'&&!${Q}.G.busy&&${Q}.G.L.id==='${id}'`, 12000);
    const see = async what => {
      await p.nap(60);
      const [cell, list] = await p.ev(SPOT);
      if (cell < small[0]) small = [cell, id];
      if (cell < least) wrong.push(`${id}${what}一格只有 ${cell.toFixed(1)}`);
      for (const t of [...list, ...(await p.look())]) wrong.push(`${id}${what}${t}`);
    };
    await see(' ');
    if (LEVELS.some(l => l.id === id)) {
      await p.ev(`(()=>{const {$}=${Q},e=$('p-note');if(!e.offsetWidth){e.textContent='桥等大家走完这一拍才变，下一拍就能过。';e.classList.add('now')}
        $('b-dead').textContent='这里走不通了，退 12 步';$('b-dead').hidden=false})();0`);
      await see(' 两句话都在，');
      await p.ev(`${Q}.$('b-dead').hidden=true;0`);
    }
  }
  const err = await p.errors();
  if (err.length) wrong.push('报过错：' + [...new Set(err)].slice(0, 3).join('；').slice(0, 400));
  if (wrong.length) bad++;
  console.log(`${wrong.length ? '✗' : '✓'} ${name} ${size.w}×${size.h}　格子最小 ${small[0].toFixed(1)}（${small[1]}）${wrong.slice(0, 8).map(t => '\n  ' + t).join('')}${wrong.length > 8 ? `\n  一共 ${wrong.length} 处` : ''}`);
}
try {
  await Promise.all(SIZES.map(z => one(z).catch(e => (bad++, console.log(`✗ ${z[0]} 中途断了：${String(e.message).slice(0, 400)}`)))));
  console.log(bad ? `有 ${bad} 台没过` : '全部通过');
} finally {
  await s.close();
}
process.exitCode = bad ? 1 : 0;
