// 只用手指：三首终曲各走一遍，走进死路按提醒退回来，108 关全解开以后翻海报墙、整卷连播，看占多少画布。
// 用法：node test/coda.mjs [编号……]　1 到 3 是三首终曲，4 是走不通，5 是全解开以后，6 是练习教歪了从头来
import { stand } from './drive.mjs';
import { LEVELS } from '../../src/levels.js';
import { compile, initial, step, won } from '../../src/core.js';
import { solve } from '../../src/solve.js';
const Q = 'GameGlobal.probe';
const abc = path => path.map(u => 'URDL'[u]).join('');
const solved = Object.fromEntries(
  LEVELS.filter(l => !l.tape).map(l => {
    const C = compile(l);
    const p = abc(solve(C, initial(C)).path);
    return [l.id, { n: p.length, p }];
  }),
);
const disk = save => 'disk=' + encodeURIComponent(JSON.stringify({ 'duiwei.v1': JSON.stringify({ v: 1, seen: { title: 1 }, ...save }) }));
const pick = process.argv.slice(2).map(Number);
const s = await stand();
let bad = 0;
const jobs = [];
const job = (n, name, f, q = '', size) => {
  if (pick.length && !pick.includes(n)) return;
  jobs.push(async () => {
    const out = [];
    const claim = (t, ok, more = '') => ok || (bad++, out.push(`  ✗ ${t}　${JSON.stringify(more).slice(0, 500)}`));
    let p;
    let note = '';
    try {
      p = await s.phone(q, size);
      const neat = async t => {
        const l = await p.look();
        claim(`${t}摆得对`, !l.length, l.slice(0, 4));
      };
      note = (await f(p, claim, neat)) ?? '';
      const err = await p.errors();
      claim('全程零报错', !err.length, [...new Set(err)].slice(0, 5));
      claim('没弹过报错', !(await p.ev('log.modals')).length, await p.ev('log.modals'));
    } catch (e) {
      claim('中途断了', false, String(e.message).slice(0, 400) + ' ' + JSON.stringify(await p?.state().catch(() => '')));
    }
    console.log(`${out.length ? '✗' : '✓'} ${name}${note ? '　' + note : ''}${out.map(t => '\n' + t).join('')}`);
  });
};
const PHONES = [{ w: 390, h: 844, dpr: 3 }, { w: 320, h: 568, dpr: 2 }, { w: 360, h: 780, dpr: 3 }];
LEVELS.filter(l => l.tape).forEach((l, i) =>
  job(
    i + 1,
    `终曲「${l.name}」`,
    async (p, claim, neat) => {
      await p.ev(`${Q}.DW.open(${Q}.DW.LEVELS.find(l=>l.id==='${l.id}')),0`);
      await p.nap(300);
      await p.at('card');
      await p.nap(700);
      await neat('章名');
      await p.tapAt(p.w / 2, p.h / 2);
      await p.at('play');
      await p.nap(400);
      await neat('开局');
      const path = abc(await p.ev(`${Q}.DW.solve().path`));
      claim('走得通', path.length > 3, path);
      await p.go(path.slice(0, 2));
      await p.tap('b-hint');
      await neat('提示');
      claim('提示里有话', (await p.text('hint-text')).length > 6, await p.text('hint-text'));
      await p.tap('知道了');
      await p.go(path.slice(2));
      await p.nap(200);
      claim('滑过关', (await p.state()).won, await p.state());
      await p.at('win', 15000);
      await p.nap(1500);
      await neat('海报');
      return `${l.id} ${path}，接下来的按钮是「${await p.text('w-next')}」`;
    },
    disk({ solved }),
    PHONES[i],
  ),
);
job(4, '走不通了，按提醒退回来', async (p, claim, neat) => {
  // 找一串最短的、走进去就出不来的走法，再多走几步：走错六步以上才提醒
  const L = LEVELS.find(l => l.id === 'g1');
  const C = compile(L);
  const LIMIT = { maxDepth: 60, maxStates: 2e6 };
  const alive = S => solve(C, S, LIMIT).len >= 0;
  let line = null;
  let edge = [[initial(C), []]];
  while (!line && edge[0][1].length < 7) {
    const next = [];
    for (const [S, w] of edge)
      for (const u of [0, 1, 2, 3]) {
        const n = step(C, S, u).S;
        if (won(C, n)) continue;
        if (!alive(n)) {
          line = [...w, u];
          break;
        }
        if (next.length < 60) next.push([n, [...w, u]]);
      }
    edge = next;
  }
  claim('这一关走得死', !!line);
  line = [...line, 0, 1, 2, 3, 0, 1, 2];
  await p.ev(`${Q}.DW.open(${Q}.DW.LEVELS.find(l=>l.id==='${L.id}'),{card:false,first:[]}),0`);
  await p.nap(300);
  await p.at('play');
  await p.go(abc(line));
  await p.until(`!${Q}.$('b-dead').hidden`, 6000);
  await p.nap(200);
  await neat('提醒');
  const said = await p.text('b-dead');
  claim('说清退几步', /退 ?\d+ ?步/.test(said), said);
  await p.tap('b-dead');
  await p.until(`${Q}.$('b-dead').hidden`, 6000);
  await p.nap(300);
  claim('退完又走得通', await p.ev(`${Q}.DW.solve().len>0`), await p.state());
  return `${abc(line)} 走死，提醒「${said}」`;
}, disk({ solved: {} }), { w: 320, h: 568, dpr: 2 });
job(5, '108 关全解开', async (p, claim, neat) => {
  // 画布占多少：长 × 宽 × 4 字节，先收一遍垃圾，只算还有人用着的
  const mega = async () => {
    await p.S('HeapProfiler.collectGarbage');
    return p.ev('Math.round(log.canvases.map(r=>r.deref()).filter(Boolean).reduce((a,c)=>a+c.width*c.height*4,0)/1e6)');
  };
  await p.ev(`${Q}.DW.wall(),0`);
  await p.nap(300);
  await p.at('wall');
  await p.nap(1500);
  await neat('海报墙');
  let top = await mega();
  const end = await p.ev(`(n=>n.full-n.h)(${Q}.$('wall'))`);
  claim('墙长得要翻', end > 1000, end);
  for (let y = 0; y <= end; y += p.h * 0.8) {
    await p.ev(`${Q}.$('wall').scrollTop=${y},0`);
    await p.nap(350);
    top = Math.max(top, await mega());
  }
  await p.nap(1200);
  await neat('翻到底');
  claim('画布不超过 100 MB', top <= 100, top);
  const note = [`翻完整面墙，画布最多 ${top} MB`];
  await p.ev(`${Q}.DW.suite(1),0`);
  await p.nap(300);
  await p.until(`${Q}.G.mode==='suite'`, 9000);
  await p.nap(2500);
  await neat('连播');
  await p.tapAt(p.w / 2, p.h * 0.4);
  claim('点一下先问一句', /再点一下/.test(await p.text('toast')), await p.text('toast'));
  await p.nap(500);
  await p.tapAt(p.w / 2, p.h * 0.4);
  await p.until(`!${Q}.$('s-coda').hidden`, 5000);
  await p.nap(1500);
  await neat('连播完');
  note.push(`第二卷连播完 ${await mega()} MB`);
  await p.tap('s-save');
  await p.until('log.saved.length', 15000);
  const wall = await p.ev("(async()=>{const i=document.createElement('img');i.src=log.saved[0];await i.decode();return[i.width,i.height]})()");
  claim('存下的整面墙不超过 3000', Math.max(...wall) <= 3000 && Math.min(...wall) > 400, wall);
  note.push(`存成 ${wall.join('×')}`);
  return note.join('，');
}, disk({ solved }), { w: 390, h: 844, dpr: 3 });
job(6, '练习教歪了，点「从头来」', async (p, claim, neat) => {
  await p.ev(`${Q}.DW.show('t12'),0`);
  await p.nap(300);
  await p.at('play');
  await p.go('U');
  await p.nap(500);
  claim('叫人从头来', /从头来/.test(await p.text('x-do')), [await p.text('x-text'), await p.text('x-do')]);
  await neat('教歪了');
  const [x, y] = await p.ev(`(()=>{const r=${Q}.$('x-do').children[0].getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()`);
  await p.tapAt(x, y);
  await p.nap(300);
  claim('点了就从头来', (await p.state()).t === 0, await p.state());
  await p.go('RLLL');
  await p.nap(500);
  claim('照着教的走，过了', (await p.state()).won, await p.state());
}, disk({ solved: {} }), { w: 360, h: 780, dpr: 2 });
try {
  await Promise.all(jobs.map(f => f()));
  console.log(bad ? `有 ${bad} 项没过` : '全部通过');
} finally {
  await s.close();
}
process.exitCode = bad ? 1 : 0;
