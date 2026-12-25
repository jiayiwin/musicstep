// 只用手指：甩长纸、两根手指、平板、窄屏的「怎么玩」、窗口半路变大变小、正式版说的话、内存告急。
// 用法：node test/odd.mjs [编号……]
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { stand } from './drive.mjs';
import { LEVELS } from '../../src/levels.js';
import { compile, initial } from '../../src/core.js';
import { solve } from '../../src/solve.js';
const Q = 'GameGlobal.probe';
const solved = Object.fromEntries(
  LEVELS.filter(l => !l.tape).map(l => {
    const C = compile(l);
    const p = solve(C, initial(C)).path.map(u => 'URDL'[u]).join('');
    return [l.id, { n: p.length, p }];
  }),
);
const disk = save => 'disk=' + encodeURIComponent(JSON.stringify({ 'duiwei.v1': JSON.stringify({ v: 1, seen: { title: 1 }, ...save }) }));
const ALL = disk({ solved });
const pick = process.argv.slice(2).map(Number);
const s = await stand();
let bad = 0;
const jobs = [];
const job = (n, name, q, size, f, { modals = 0, noisy = false } = {}) => {
  if (pick.length && !pick.includes(n)) return;
  jobs.push(async () => {
    const out = [];
    const claim = (t, ok, more = '') => ok || (bad++, out.push(`  ✗ ${t}　${JSON.stringify(more).slice(0, 500)}`));
    let note = '';
    try {
      const p = await s.phone(q, size);
      const neat = async t => {
        const l = await p.look();
        claim(`${t}摆得对`, !l.length, l.slice(0, 4));
      };
      note = (await f(p, claim, neat)) ?? '';
      const err = await p.errors();
      claim('全程零报错', noisy || !err.length, [...new Set(err)].slice(0, 5));
      claim(`弹窗该有 ${modals} 个`, (await p.ev('log.modals')).length === modals, await p.ev('log.modals'));
    } catch (e) {
      claim('中途断了', false, String(e.message).slice(0, 400));
    }
    console.log(`${out.length ? '✗' : '✓'} ${name}${note ? '　' + note : ''}${out.map(t => '\n' + t).join('')}`);
  });
};
const wall = async p => {
  await p.ev(`${Q}.DW.wall(),0`);
  await p.nap(300);
  await p.at('wall');
  await p.nap(600);
};
job(1, '甩长纸：同样一甩，触摸送得匀不匀、机器忙不忙，都滑得差不多远', ALL, { w: 390, h: 844, dpr: 2 }, async (p, claim) => {
  await wall(p);
  // 把钟攥在手里，照时间表喂同一条轨迹。t 是每一下离开头多少毫秒；最后一个是松手
  // 写成 [时刻, 高度] 的，照写的走。stamp = 事件自己带着时刻，一毫秒走多少。late = 全都攒到最后一刻才一起送到
  let day = 0; // 每甩一下，钟往后拨五秒
  const fling = (times, { stamp = 0, late = false } = {}) =>
    p.ev(`(()=>{const n=${Q}.$('wall');n.slide=null;n.sc=800;const real=Date.now,t0=(window.zero??=real())+${(day += 5000)};let t=0;const end=${times.at(-1)};Date.now=()=>t0+(${late}?end+90:t);
      const e=y=>{const l=[{identifier:9,clientX:200,clientY:y}];return{touches:l,changedTouches:l,...(${stamp}?{timeStamp:(5e3+t0-window.zero+t)*${stamp}}:{})}};
      const at=${JSON.stringify(times.slice(0, -1).map((q, i) => (Array.isArray(q) ? q : [q, 18 * (i + 1)])))};on.touchstart(e(640));let y=640;for(const[q,up]of at){t=q;on.touchmove(e(y=640-up))}
      t=end;on.touchend({...e(y),touches:[]});Date.now=real;const v=n.slide?.v??0;n.slide=null;return+v.toFixed(2)})()`);
  const even = await fling([16, 32, 48, 64, 80, 96, 112, 120]);
  const clump = await fling([16, 32, 64, 65, 65, 96, 96, 97]);
  const jam = await fling([40, 80, 81, 120, 120, 120, 120, 121]);
  const held = await fling([16, 32, 48, 64, 80, 96, 112, 300]);
  await fling([16, 32, 48], { stamp: 1 }); // 头一下拿来对表
  const late = await fling([16, 32, 48, 64, 80, 96, 112, 120], { stamp: 1, late: true });
  const rest = await fling([16, 32, 48, 64, 464, 480, 496, 512, 520], { stamp: 1 });
  const lump = await fling([16, 32, 48, [200, 225], 208], { stamp: 1 });
  const odd = [];
  for (const stamp of [0.001, 1000]) {
    await fling([16, 32, 48], { stamp });
    odd.push(await fling([16, 32, 48, 64, 80, 96, 112, 120], { stamp }));
  }
  claim('匀着送，每毫秒一像素上下', even > 0.7 && even < 1.6, even);
  claim('挤在一起送，快慢差不多', clump / even > 0.6 && clump / even < 1.7, [even, clump]);
  claim('一卡一卡地送，也没冲出去', jam / even > 0.5 && jam / even < 2, [even, jam]);
  claim('停住了再松手，不滑', held === 0, held);
  claim('机器卡住、最后一起送到，看手指真动的时刻，还是一样快', Math.abs(late / even - 1) < 0.2, [even, late]);
  claim('拖一段、停一停、再甩：照甩的那一下算', Math.abs(rest / even - 1) < 0.2, [even, rest]);
  claim('手机卡了一下，中间几下并成一下：还是一样快', Math.abs(lump / even - 1) < 0.2, [even, lump]);
  claim('手机给的时刻按秒、按微秒算，也不会乱飞或者甩不动', odd.every(v => Math.abs(v / even - 1) < 0.2), [even, odd]);
  // 松手和下一帧挤在同一毫秒：不能当场停下
  const slid = await p.ev(`(async()=>{const n=${Q}.$('wall');n.sc=800;const real=Date.now,t0=real();let t=0;Date.now=()=>t0+t;
    const e=y=>{const l=[{identifier:9,clientX:200,clientY:y}];return{touches:l,changedTouches:l}};
    on.touchstart(e(640));for(let i=1;i<8;i++){t=i*16;on.touchmove(e(640-18*i))}on.touchend({...e(514),touches:[]});
    const from=n.sc;for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);const still=!!n.slide;Date.now=()=>real();await new Promise(r=>setTimeout(r,900));Date.now=real;return[still,Math.round(n.sc-from)]})()`);
  claim('时间没走，还在滑着', slid[0], slid);
  claim('接着滑出去一段', slid[1] > 120, slid);
  return `每毫秒 ${[even, clump, jam, late, rest, lump].join('、')} 像素，松手后又滑 ${slid[1]}`;
});
job(2, '按着的按钮被另一根手指换走了，松手不算点', disk({ solved: { c1: solved.c1, c2: solved.c2 } }), { w: 390, h: 844, dpr: 2 }, async (p, claim) => {
  const two = (type, ...at) => p.S('Input.dispatchTouchEvent', { type, touchPoints: at.map(([x, y, id]) => ({ x, y, id })) });
  await p.nap(600);
  const [a, b] = [[...(await p.where('海报墙')), 1], [...(await p.where('继续')), 2]];
  await two('touchStart', a);
  await two('touchStart', a, b);
  await p.nap(60);
  await two('touchEnd', b); // 只松开点「继续」的那根
  await p.nap(300);
  await p.until(`['card','play'].includes(${Q}.G.mode)&&!${Q}.G.busy`, 9000);
  await p.nap(300);
  const was = (await p.state()).mode;
  await two('touchEnd');
  await p.nap(900);
  const mode = (await p.state()).mode;
  claim('还在刚才那一页', mode !== 'wall' && mode !== 'title', [was, mode]);
  return `按住「海报墙」，点了「继续」，松手后在 ${mode}`;
});
for (const [i, w, h] of [[3, 768, 1024], [4, 1024, 1366]])
  job(i, `平板 ${w}×${h}：步数不压谱带，走过的都看得见`, ALL, { w, h, dpr: 1.5 }, async (p, claim, neat) => {
    await p.ev(`${Q}.DW.open(${Q}.DW.LEVELS.find(l=>l.id==='c7'),{card:false,first:[]}),0`);
    await p.nap(300);
    await p.at('play');
    await p.go('RLRLRLRL');
    await p.nap(300);
    claim('走了八步', (await p.state()).t === 8, await p.state());
    await neat('走了八步');
    await p.tap('菜单');
    await p.tap('怎么玩');
    await p.nap(500);
    await neat('怎么玩');
  });
for (const [i, w, h] of [[5, 320, 568], [6, 360, 780], [7, 375, 667]])
  job(i, `窄屏 ${w}×${h}：「怎么玩」里演示的按键一个不缺`, '', { w, h, dpr: 2 }, async (p, claim, neat) => {
    await p.nap(300);
    await p.tap('怎么玩');
    await p.nap(700);
    await neat('怎么玩');
    const box = await p.ev(`(()=>{const d=${Q}.document,r=n=>{const q=n.getBoundingClientRect();return[Math.round(q.left),Math.round(q.right)]};return{show:r(d.querySelectorAll('.show')[0]),keys:[...d.querySelectorAll('#h-keys .keycap')].map(r)}})()`);
    claim('按键都在深色块里', box.keys.length >= 3 && box.keys.every(([a, b]) => a >= box.show[0] && b <= box.show[1]), box);
  });
job(8, '玩到一半窗口变了：展开、合上，看得见的按钮都点得中', disk({ solved: { c1: solved.c1 } }), { w: 390, h: 844, dpr: 2 }, async (p, claim, neat) => {
  await p.nap(400);
  await p.size(780, 844, 2, true);
  await p.nap(500);
  claim('游戏知道窗口变宽了', (await p.ev(`[${Q}.P.W,${Q}.P.H]`)).join() === '780,844', await p.ev(`[${Q}.P.W,${Q}.P.H]`));
  await neat('展开后的标题');
  await p.tap('设置');
  await p.nap(400);
  claim('点「设置」，菜单开了', await p.ev(`!${Q}.$('menu').hidden`));
  await neat('展开后的设置');
  await p.tap('好了');
  await p.nap(300);
  await p.tap('继续');
  await p.nap(500);
  await p.until(`['card','play'].includes(${Q}.G.mode)&&!${Q}.G.busy`, 9000);
  if ((await p.state()).mode === 'card') await p.tapAt(p.w / 2, p.h / 2);
  await p.at('play');
  await p.size(390, 844, 2, true);
  await p.nap(500);
  await neat('合上后的棋盘');
  const t = (await p.state()).t;
  await p.go('R');
  claim('滑一下，走一步', (await p.state()).t === t + 1, await p.state());
  await p.tap('菜单');
  await p.nap(400);
  claim('点「菜单」，菜单开了', await p.ev(`!${Q}.$('menu').hidden`));
  claim('没有哪一帧是空的', !(await p.ev('log.blank')), await p.ev('log.blank'));
});
job(9, '正式版：分享菜单打不开，说的是给玩家听的话', 'env=release&noshare&' + disk({ solved: { c1: solved.c1 } }), { w: 390, h: 844, dpr: 2 }, async (p, claim) => {
  await wall(p);
  await p.tapAt(...(await p.ev(`(()=>{const r=${Q}.$('l-grid').querySelectorAll('.ch li')[0].children[0].getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()`)));
  await p.at('win');
  await p.nap(900);
  await p.tap('w-save');
  await p.until('log.modals.length', 5000);
  const t = (await p.ev('log.modals'))[0];
  claim('叫玩家截屏留着，不叫人发回来', /截屏留着/.test(t) && !/发回来/.test(t), t);
  return t;
}, { modals: 1 });
job(10, '正式版：出了错，也不叫玩家发截图', 'env=release', { w: 390, h: 844, dpr: 2 }, async (p, claim) => {
  await p.nap(300);
  await p.ev('on.error({message:"试一试"}),0');
  await p.until('log.modals.length', 3000);
  const t = (await p.ev('log.modals'))[0];
  claim('叫玩家从后台划掉再打开', /后台划掉/.test(t) && !/截图|试一试/.test(t), t);
  return t;
}, { modals: 1, noisy: true });
job(11, '内存告急：用不着的音扔掉，眼前这一关照样响', ALL, { w: 390, h: 844, dpr: 2 }, async (p, claim) => {
  const loud = async id => {
    await p.ev(`${Q}.DW.open(${Q}.DW.LEVELS.find(l=>l.id==='${id}'),{card:false,first:[]}),0`);
    await p.nap(300);
    await p.at('play');
    await p.tapAt(195, 330);
    await p.nap(1500);
    await p.ev('log.peak=0');
    await p.go('RL');
    await p.nap(500);
    return p.ev('log.peak');
  };
  const before = await loud('c2');
  for (const id of ['i2', 'f3', 'n2', 'q3', 'g2', 'w3', 'z2']) await p.ev(`(async()=>{${Q}.DW.open(${Q}.DW.LEVELS.find(l=>l.id==='${id}'),{card:false,first:[]});await new Promise(r=>setTimeout(r,900))})()`);
  await p.nap(1500);
  const gc = await p.ev('log.calls.triggerGC??0');
  const kept = await p.ev(`(()=>{on.memory({level:10});return ${Q}.spent&&1})()`);
  claim('叫过一次收内存', (await p.ev('log.calls.triggerGC??0')) > gc, gc);
  const after = await loud('c2');
  claim('回到前面的关，还是响的', kept && before > 0.01 && after > before * 0.4, [before, after]);
  return `最响 ${before.toFixed(3)} → ${after.toFixed(3)}`;
});
// 眼前是哪几张、屏幕上三分之一处是哪张、上头标着哪一卷
const VIEW = `(()=>{const q=${Q},H=q.P.H;q.live.flush();
  const all=[...q.document.querySelectorAll('.ch li')].map(li=>({t:li.textContent.trim(),r:li.getBoundingClientRect()})).filter(o=>o.r.top>120&&o.r.bottom<H);
  const far=o=>Math.abs((o.r.top+o.r.bottom)/2-H*0.35);
  return{all:all.map(o=>o.t),mid:all.reduce((a,b)=>far(b)<far(a)-1?b:a).t,vol:q.$('l-vols').children.findIndex(b=>b.getAttribute('aria-current')==='true')}})()`;
job(13, '海报墙翻到一半窗口变了：还停在原来那几张，卷名也对', ALL, { w: 390, h: 844, dpr: 2 }, async (p, claim) => {
  await wall(p);
  for (const [i, t] of [[1, '变奏'], [2, '记号']]) {
    await p.tap(t);
    await p.nap(900);
    const [a] = [await p.ev(VIEW)];
    await p.size(780, 844, 2, true);
    await p.nap(700);
    const b = await p.ev(VIEW);
    claim(`${t}：展开以后还看得见刚才眼前那张`, b.all.includes(a.mid), [a.mid, b.all]);
    claim(`${t}：展开以后卷名没标错`, a.vol === i && b.vol === i, [a.vol, b.vol]);
    await p.size(390, 844, 2, true);
    await p.nap(700);
    const c = await p.ev(VIEW);
    claim(`${t}：合上以后回到原处`, c.all.includes(a.mid) && c.vol === i, [a.mid, c.all, c.vol]);
    // 点开屏幕最底下的一张，看的时候展开，再回墙上
    const last = c.all[c.all.length - 1];
    await p.tapAt(...(await p.ev(`(()=>{const q=${Q};q.live.flush();const r=[...q.document.querySelectorAll('.ch li')].find(l=>l.textContent.trim()===${JSON.stringify(last)}).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()`)));
    await p.at('win');
    await p.nap(700);
    await p.size(780, 844, 2, true);
    await p.nap(500);
    await p.tap('w-wall');
    await p.at('wall');
    await p.nap(500);
    const d = await p.ev(VIEW);
    claim(`${t}：看完「${last}」回来，它还在眼前`, d.all.includes(last), d.all);
    await p.size(390, 844, 2, true);
    await p.nap(500);
  }
  // 从关里打开海报墙，一下没翻就展开
  await p.ev(`${Q}.DW.open(${Q}.DW.LEVELS.find(l=>l.id==='s3'),{card:false,first:[]}),0`);
  await p.nap(300);
  await p.at('play');
  await p.ev(`${Q}.DW.wall(),0`);
  await p.nap(300);
  await p.at('wall');
  await p.nap(500);
  const e = await p.ev(VIEW);
  await p.size(780, 844, 2, true);
  await p.nap(600);
  const f = await p.ev(VIEW);
  claim('刚打开、一下没翻就展开，也还停在那儿', f.all.includes(e.mid), [e.mid, f.all]);
});
job(14, '整卷连播时展开：放过的海报按新的大小重印，不糊', ALL, { w: 390, h: 844, dpr: 2 }, async (p, claim) => {
  await p.nap(400);
  await p.ev(`${Q}.DW.suite(0),0`);
  await p.until(`${Q}.DW.U&&${Q}.DW.U.k>=2`, 40000);
  await p.nap(900);
  const blur = () => p.ev(`(()=>{const q=${Q};q.live.flush();return q.DW.U.cells.filter(e=>e.firstChild&&e.classList.contains('done')).map(e=>[e.firstChild.pic.width,Math.round(e.getBoundingClientRect().width*q.P.dpr)])})()`);
  const a = await blur();
  await p.size(780, 844, 2, true);
  await p.nap(900);
  const b = await blur();
  claim('合着的时候够清楚', a.length >= 2 && a.every(([have, want]) => have >= want * 0.95), a);
  claim('展开以后也够清楚', b.length >= 2 && b.every(([have, want]) => have >= want * 0.95), b);
  return `${JSON.stringify(a[0])} → ${JSON.stringify(b[0])}`;
});
job(12, '送审包：打得出来，而且写明了不是试玩', '', { w: 390, h: 844, dpr: 1 }, async (p, claim) => {
  const code = execFileSync(process.execPath, [join(import.meta.dirname, '../tools/pack.mjs'), '--release', '--print'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  claim('TRIAL 是假的', /TRIAL = false/.test(code) && code.length > 3e5, code.slice(0, 300));
});
try {
  const queue = [...jobs];
  await Promise.all(Array.from({ length: 5 }, async () => { while (queue.length) await queue.shift()(); }));
  console.log(bad ? `有 ${bad} 项没过` : '全部通过');
} finally {
  await s.close();
}
process.exitCode = bad ? 1 : 0;
