// 只用手指，从标题走到海报墙：练习、头三关、走错退步、切后台、存海报、翻墙、设置、整卷连播。一次开几台脾气不同的手机。
// 用法：node test/play.mjs [编号……]　不写就全跑，0 是「坏了要说得出来」
import { stand } from './drive.mjs';
const PHONES = [
  ['普通的', '', { w: 390, h: 844, dpr: 3 }],
  ['最难伺候的', 'hard&pad=1105', { w: 360, h: 780, dpr: 3 }],
  ['小屏老手机', 'old&nosafe&pad=2257&rate=44100', { w: 320, h: 568, dpr: 2 }],
  ['解码总失败', 'badaudio', { w: 412, h: 915, dpr: 2.625 }],
  ['解码没回音', 'deaf&nostate', { w: 375, h: 667, dpr: 2 }],
  ['没有声卡', 'mute', { w: 430, h: 932, dpr: 3 }],
  ['大平板', 'pad=529', { w: 834, h: 1112, dpr: 2 }],
];
const Q = 'GameGlobal.probe';
// 墙上头一张解过的海报在哪
const third = `()=>{const l=${Q}.DW.LEVELS.findIndex(l=>${Q}.DW.store.data.solved[l.id]);const b=[...${Q}.$('l-grid').querySelectorAll('.ch li')][l].children[0];const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}`;
const SAVED = 'disk=' + encodeURIComponent(JSON.stringify({ 'duiwei.v1': JSON.stringify({ v: 1, solved: { c1: { n: 3, p: 'RRL' }, c2: { n: 5, p: 'URURD' }, c3: { n: 6, p: 'URDRLD' } }, seen: { title: 1 } }) }));
const pick = process.argv.slice(2).map(Number);
const PART = +(process.env.PART ?? 0); // 1 前半段，2 后半段，不写就都跑
const s = await stand();
let bad = 0;
async function play([name, q, size], part) {
  const p = await s.phone(part === 2 ? [q, SAVED].filter(Boolean).join('&') : q, size);
  const out = [];
  const claim = (t, ok, more = '') => {
    if (!ok) (bad++, out.push(`  ✗ ${t}　${typeof more === 'string' ? more : JSON.stringify(more)}`));
    else out.push('');
  };
  const neat = async t => {
    const l = await p.look();
    claim(`${t}摆得对`, !l.length, l.slice(0, 4));
  };
  const silent = /mute|deaf/.test(q);
  try {
    let a = await p.state();
    claim('打开就是标题', a.mode === 'title', a);
    if (part === 2) await later({ p, q, size, claim, neat });
    else {
    await p.nap(300);
    claim('还没碰屏幕，没叫醒过声卡', !(await p.ev('log.woken')), await p.ev('[log.woken,!!log.audio]'));
    await neat('标题');
    // ---------- 练习 ----------
    await p.tap('开始');
    await p.until(`${Q}.G.mode==='play'&&!${Q}.G.busy`);
    a = await p.state();
    claim('头一回点「开始」是练习', a.id === 't1', a);
    if (!/mute/.test(q)) claim('一碰屏幕就叫醒声卡', (await p.ev('log.woken')) > 0);
    claim('说的是「滑」', /往右滑/.test(await p.text('x-do')), await p.text('x-do'));
    await neat('练习');
    await p.go('R');
    await p.nap(700);
    await p.go('RR');
    await p.nap(900);
    claim('练习过了', (await p.state()).won, await p.state());
    await neat('练习过了那一页');
    await p.tap('x-next');
    await p.nap(300);
    await p.at('play');
    a = await p.state();
    claim('练完就进第一关', a.id === 'c1' && a.t === 0, a);
    const said = () => p.text('p-note');
    claim('第一关开局就说往哪滑', /滑/.test(await said()), await said());
    await neat('第一关');
    await p.nap(450);
    await p.tapAt(size.w * 0.5, size.h * 0.3);
    claim('点棋盘会说手指滑一下，人没动', /手指滑一下/.test(await p.text('toast')) && (await p.state()).t === 0, await p.text('toast'));
    // ---------- 走岔、退步 ----------
    await p.go('RL');
    a = await p.state();
    claim('滑两下走两拍', a.t === 2, a);
    await p.tap('b-undo');
    claim('退一步退回一拍', (await p.state()).t === 1, await p.state());
    await p.tap('b-undo');
    await p.tap('b-undo');
    a = await p.state();
    claim('退到头再点也没事', a.t === 0 && !a.won, a);
    await p.go('UU');
    await p.tap('b-restart');
    claim('从头来', (await p.state()).t === 0, await p.state());
    // 从底下的按钮上起手一滑，算走步，不算点按钮
    const [bx, by] = await p.where('b-menu');
    await p.swipe(bx, by, 0, -70);
    await p.nap(250);
    claim('从按钮上起手滑出去，算走一步', (await p.state()).t === 1 && (await p.ev(`${Q}.$('menu').hidden`)), await p.state());
    await p.tap('b-restart');
    // ---------- 头三关 ----------
    for (const [id, keys] of [['c1', 'RRL'], ['c2', 'URURD'], ['c3', 'URDRLD']]) {
      if (id === 'c3') {
        // 切到后台再回来
        await p.go('U');
        if (!/mute/.test(q)) {
          const turns = to => p.until(`log.real()${to}"running"`, 4000).then(() => true, () => false);
          await p.ev('on.hide(),0');
          const slept = await turns('!==');
          await p.ev('on.show({}),0');
          claim('切到后台声音停，回来接着响', slept && (await turns('===')), slept ? '回来没醒' : '没停下来');
        }
        // 手指还按着就切走，微信又没说手指抬起来了：回来不能自己一直走
        await p.touch('touchStart', 150, 300);
        for (const x of [170, 190, 210]) await p.touch('touchMove', x, 300);
        await p.nap(250);
        await p.ev('on.hide(),on.show({}),0');
        await p.nap(250);
        const held = (await p.state()).t;
        await p.nap(900);
        claim('按着手指切走，回来不会自己走', (await p.state()).t === held, [held, (await p.state()).t]);
        await p.touch('touchEnd');
        await p.tap('b-hint');
        await neat('提示');
        await p.tap('知道了');
        await p.tap('b-restart');
      }
      await p.ev('log.peak=0');
      await p.go(keys);
      await p.nap(200);
      a = await p.state();
      claim(`${id} 滑过关`, a.id === id && a.won, a);
      await p.at('win', 12000);
      if (!silent) claim(`${id} 真的有声音`, (await p.ev('log.peak')) > 0.02, await p.ev('log.peak'));
      await p.nap(1500);
      await neat(`${id} 的海报页`);
      if (id === 'c3') break;
      await p.tap('w-next');
      await p.nap(300);
      if (id === 'c1') {
        await p.at('card');
        await neat('章名');
        await p.nap(400);
        await p.tapAt(size.w / 2, size.h / 2);
      }
      await p.at('play');
      await p.nap(200);
      if (await p.ev(`!!${Q}.G.L.for`)) {
        // 桥和踏板的练习：跳过
        await neat('桥的练习');
        await p.tap('跳过练习');
        await p.nap(300);
        await p.until(`${Q}.G.mode==='play'&&!${Q}.G.busy&&!${Q}.G.L.for`);
        await p.nap(200);
      }
    }
    await finish({ p, claim, part });
    }
  } catch (e) {
    claim('中途断了', false, String(e.message).slice(0, 400) + ' ' + JSON.stringify(await p.state().catch(() => '')));
    const err = await p.errors().catch(() => []);
    if (err.length) claim('报过错', false, [...new Set(err)].map(t => t.slice(0, 300)).slice(0, 6));
  }
  console.log(`${out.some(Boolean) ? '✗' : '✓'} ${name}，${part === 2 ? '后' : '前'}半段　${out.filter(t => !t).length}/${out.length}` + out.filter(Boolean).map(t => '\n' + t).join(''));
}
async function finish({ p, claim, part }) {
  const sour = await p.ev(`${Q}.remarks.filter(t=>t.startsWith('声音 '))`);
  claim('声音没抛过错', !sour.length, sour);
  claim('每一帧都画了屏幕', (await p.ev('log.blank')) === 0, await p.ev('log.blank'));
  const e = await p.ev('({save:JSON.stringify(wxDisk()),vib:Object.keys(log.calls).filter(k=>/^vibrate /.test(k)).length,modals:log.modals,peak:log.peak})');
  claim('过的关存下来了', ['c1', 'c2', 'c3'].every(k => e.save.includes(k)), e.save.slice(0, 200));
  if (part === 1) claim('三种力度都振过', e.vib === 3, String(e.vib));
  claim('没弹过报错', !e.modals.length, e.modals);
  claim('声音没有顶破', !(e.peak > 1), String(e.peak));
  const err = await p.errors();
  claim('全程零报错', !err.length, [...new Set(err)].map(t => t.slice(0, 300)).slice(0, 6));
}
// 后半段：头三关已经过了，看海报墙、设置、整卷连播
async function later({ p, q, size, claim, neat }) {
  // ---------- 海报墙 ----------
  await p.ev(`${Q}.DW.wall(),0`);
  await p.nap(200);
  await p.at('wall');
  await p.nap(900);
  await neat('海报墙');
  const sc = () => p.ev(`${Q}.$('wall').scrollTop`);
  await p.drag(size.h * 0.8, size.h * 0.4);
  const let0 = await sc();
  await p.nap(600);
  claim('手指翻得动，松手还滑一段', let0 > size.h * 0.2 && (await sc()) > let0 + 5, [let0, await sc()]);
  claim('翻墙不算点海报', (await p.state()).mode === 'wall', await p.state());
  await p.ev(`${Q}.$('wall').scrollTop=0,0`);
  // 点一张解过的，翻出来，存成图片
  await p.nap(200);
  await p.tapAt(...(await p.ev(`(${third})()`)));
  await p.nap(300);
  await p.at('win');
  await p.nap(1500);
  await neat('翻出来的海报');
  await p.tap('w-save');
  await p.until('log.saved.length', 6000);
  const pic = i => p.ev(`(async()=>{const i=document.createElement('img');i.src=log.saved[${i}];await i.decode();return[i.width,i.height]})()`);
  const saved = await pic(0);
  claim('存下的海报 1080×1512', saved[0] === 1080 && saved[1] === 1512, saved);
  await p.tap('w-wall');
  await p.nap(300);
  await p.at('wall');
  await p.nap(700); // 刚换页的一小会儿不收点击
  // 没开的关点了会说先去解哪几关
  const far = `(()=>{const b=[...${Q}.$('l-grid').querySelectorAll('.ch button')].find(b=>b.getAttribute('aria-disabled'));const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`;
  const [fx, fy] = await p.ev(far);
  if (fy > 100 && fy < size.h - 20) {
    await p.tapAt(fx, fy);
    await p.nap(200);
    claim('没开的关点了会说先解哪几关', (await p.text('toast')).length > 4 && (await p.state()).mode === 'wall', await p.text('toast'));
  }
  await p.tap('返回');
  await p.nap(300);
  // ---------- 设置 ----------
  await p.ev(`${Q}.DW.title(),0`);
  await p.nap(200);
  await p.at('title');
  await p.tap('设置');
  await neat('设置');
  const r = await p.ev(`(()=>{const r=${Q}.$('o-music').getBoundingClientRect();return [r.left,r.top+r.height/2,r.width]})()`);
  await p.touch('touchStart', r[0] + r[2] * 0.7, r[1]);
  for (let i = 7; i >= 2; i--) await p.touch('touchMove', r[0] + (r[2] * i) / 10, r[1]);
  await p.touch('touchEnd');
  const vol = await p.ev(`${Q}.DW.store.data.opts.music`);
  claim('音乐的滑块拖得动', vol > 0.05 && vol < 0.35, vol);
  await p.tap('打开全部关卡');
  claim('打开全部关卡，勾得上', await p.ev(`${Q}.DW.store.data.opts.all`));
  await p.tap('每走一步，手机轻轻振一下');
  claim('振动的勾去得掉', !(await p.ev(`${Q}.DW.store.data.opts.buzz`)));
  await p.tap('好了');
  // ---------- 整卷连播 ----------
  await p.ev(`${Q}.DW.suite(0),0`);
  await p.nap(300);
  await p.until(`${Q}.G.mode==='suite'`, 9000);
  await p.nap(1600);
  await neat('连播');
  await p.tapAt(size.w / 2, size.h * 0.4); // 不想等，直接印完：点一下先问一句，再点才算
  await p.nap(500);
  await p.tapAt(size.w / 2, size.h * 0.4);
  await p.until(`!${Q}.$('s-coda').hidden`, 3000);
  await p.nap(900);
  await neat('连播完');
  await p.tap('s-save');
  await p.until('log.saved.length>1', 6000);
  const wall = await pic(1);
  claim('存下的整面墙不超过 3000', Math.max(...wall) <= 3000 && Math.min(...wall) > 400, wall);
  await p.tap('s-title');
  await p.nap(300);
  await p.at('title');
  claim('回到标题', (await p.state()).mode === 'title');
  await p.tap('怎么玩');
  await p.nap(800);
  await neat('怎么玩');
  await p.tap('知道了');
  // 刚过关就点走，曲子不能追出来
  await p.ev(`${Q}.DW.open(${Q}.DW.LEVELS[0],{card:false,first:[]}),0`);
  await p.nap(300);
  await p.at('play');
  await p.go('RRL');
  await p.ev(`${Q}.DW.title(),0`);
  await p.nap(1500);
  claim('关了振动，走步过关都不振', !(await p.ev('Object.keys(log.calls).filter(k=>/^vibrate /.test(k)).length')), await p.ev('log.calls'));
  claim('过关就回标题，曲子不跟来', (await p.state()).mode === 'title' && !(await p.ev(`${Q}.DW.audio.playing`)), await p.state());
  await finish({ p, claim, part: 2 });
}
async function broken() {
  // 坏了要说得出来，原因在第一行（iPhone 的堆栈里没有原因）
  const say = async (q, act = '0', wait = 200) => {
    const p = await s.phone(q);
    await p.ev(act);
    await p.nap(wait);
    return [await p.ev('log.modals'), p];
  };
  const first = t => t?.split('\n')[0] ?? '';
  const claim = (t, ok, more) => {
    if (!ok) bad++;
    console.log(`${ok ? '✓' : '✗'} ${t}${ok ? '' : '　' + JSON.stringify(more).slice(0, 500)}`);
  };
  const pass = async p => {
    // 直接把第三关走完，等到海报页
    await p.ev(`${Q}.DW.open(${Q}.DW.LEVELS[2],{card:false,first:[]}),0`);
    await p.nap(300);
    await p.at('play');
    await p.go('URDRLD');
    await p.at('win', 12000);
    await p.nap(1200);
  };
  const gallery = async p => {
    await p.ev(`${Q}.DW.wall(),0`);
    await p.nap(300);
    await p.at('wall');
    await p.nap(900);
    await p.tapAt(...(await p.ev(`(${third})()`)));
    await p.nap(300);
    await p.at('win');
    await p.nap(900);
  };
  const [[a], [b], [c], [d]] = await Promise.all([
    say('nogl'),
    say('noshader'),
    say('', 'on.error({message:"试一试"}),on.rejection({reason:Error("再试一次")}),0'),
    say('', 'on.rejection({reason:TypeError("少了一个东西")}),0'),
  ]);
  claim('拿不到 WebGL 会弹窗', /WebGL/.test(first(a[0])), a);
  claim('着色器编译不过，弹窗第一行写着原因', b.length === 1 && /没启动起来.*着色器.*dFdx/.test(first(b[0])), b);
  claim('没接住的错只弹第一个', c.length === 1 && /试一试/.test(first(c[0])), c);
  claim('弹窗第一行有错误名和原因', /TypeError: 少了一个东西/.test(first(d[0])) && /@game/.test(d[0]), d);
  const [p, o] = await Promise.all([s.phone('noshare'), s.phone('noput')]);
  await Promise.all([pass(p), pass(o)]);
  claim('还没点就没有弹窗', !(await p.ev('log.modals')).length, await p.ev('log.modals'));
  await gallery(p);
  await p.tap('w-save');
  await p.nap(600);
  claim('分享菜单打不开会说一声', /分享菜单没打开/.test((await p.ev('log.modals'))[0] ?? ''), await p.ev('log.modals'));
  await o.tap('w-next');
  await o.nap(300);
  await o.at('card').catch(() => {});
  claim('putImageData 用不了，画不出海报也能进下一关', !(await o.ev('log.modals')).length && ['card', 'play'].includes((await o.state()).mode), [await o.ev('log.modals'), await o.state()]);
  const [g, h] = await say('crashed', '0', 500);
  claim('上次接混响闪退过，这次不接，别的照常', !g.length && !(await h.ev("log.audio && wxDisk()['duiwei.loop'] === ''")) && (await h.ev(`${Q}.remarks`)).some(t => /闪退/.test(t)), g);
  const [, k] = await say('asleep', '0', 3600);
  const mark = async () => k.ev("wxDisk()['duiwei.loop'] ?? null");
  claim('声卡没走，平安过了三秒，记号就划掉', (await mark()) === null, await k.ev('wxDisk()'));
  // 声卡碰了屏幕才走，混响这时才真的开始：叫醒之前得再记一次，走过半秒再划掉
  await k.ev(`(()=>{const f=on.touchstart;on.touchstart=e=>{f(e);window.then=wxDisk()['duiwei.loop']??null;on.touchstart=f}})(),0`);
  await k.tapAt(195, 200);
  claim('叫醒声卡之前再记一次', typeof (await k.ev('window.then')) === 'string', await k.ev('window.then'));
  await k.until('log.audio.currentTime>0.8', 5000);
  claim('声卡走过半秒就划掉，不用等三秒', (await mark()) === null, await k.ev('wxDisk()'));
  const [m, l] = await say('', 'on.error({message:"Cannot read property x of undefined",stack:"at a (https://servicewechat.com/WAGame.js:1:2)"}),on.error({message:"appServiceSDKScriptError"}),0');
  claim('微信自己的错不弹窗，记一笔', !m.length && (await l.ev(`${Q}.remarks`)).filter(t => /微信自己/.test(t)).length === 2, [m, await l.ev(`${Q}.remarks`)]);
  claim('黑屏时控制台里看得出走到哪一步', [/代码跑起来了，WebGL 拿到了/, /量完显卡/, /第一屏画完了.*颜色 2\d\d,2\d\d,2\d\d/].every(t => l.logs.some(q => t.test(q))), l.logs);
  // 问显卡是按帧数数的，屏幕只有三十帧时（远程桌面）要四秒才弹，所以等到弹窗为止，不写死秒数
  const [, r] = await say('', 'log.lose(),0');
  const n = await r.until('log.modals.length&&log.modals', 10000).catch(() => []);
  claim('显卡把画面收走了，会弹窗说一声', n.length === 1 && /显卡把画面收走了/.test(first(n[0])), n);
  await r.ev('on.memory({level:15}),0');
  claim('内存告急记一笔，不弹窗', (await r.ev('log.modals')).length === 1 && (await r.ev(`${Q}.remarks`)).includes('内存告急 15'), await r.ev(`${Q}.remarks`));
  const [, v] = await say('env=release');
  await v.tap('设置');
  claim('正式发布的版本里没有真机体检', !(await v.where('真机体检')) && !!(await v.where('清空存档')));
}
try {
  await Promise.all([...PHONES.filter((_, i) => !pick.length || pick.includes(i + 1)).flatMap(o => [1, 2].filter(n => !PART || n === PART).map(n => play(o, n))), ...(!pick.length || pick.includes(0) ? [broken()] : [])]);
  console.log(bad ? `有 ${bad} 项没过` : '全部通过');
} finally {
  await s.close();
}
process.exitCode = bad ? 1 : 0;
