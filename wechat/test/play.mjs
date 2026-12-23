// 只用手指，从首页玩到第三关：滑、点按钮、退一步、从头来、存海报、切后台。一次开几台脾气不同的手机。
// 用法：node test/play.mjs [编号……]　不写就全跑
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
const pick = process.argv.slice(2).map(Number);
const s = await stand();
let bad = 0;
async function play([name, q, size]) {
  const p = await s.phone(q, size);
  const out = [];
  const claim = (t, ok, more = '') => {
    if (!ok) (bad++, out.push(`  ✗ ${t}　${typeof more === 'string' ? more : JSON.stringify(more)}`));
    else out.push('');
  };
  const silent = /mute|deaf/.test(q);
  try {
    const at = async () => p.state();
    claim('打开就是首页', (await at()).page === 'home', await at());
    await p.nap(300);
    claim('还没碰屏幕，没叫醒过声卡', !(await p.ev('log.woken')), await p.ev('[log.woken,!!log.audio]'));
    await p.tap('玩头三关');
    let a = await at();
    claim('点「玩头三关」进第一关', a.page === 'play' && a.id === 'c1', a);
    if (!/mute/.test(q)) claim('一碰屏幕就叫醒声卡', (await p.ev('log.woken')) > 0);
    await p.nap(700);
    const said = () => p.ev('GameGlobal.probe.spoken()');
    claim('第一关开局就说往哪滑', /往哪滑就往哪走/.test(await said()), await said());
    await p.tapAt(size.w * 0.5, size.h * 0.4);
    claim('点棋盘会说手指滑一下，人没动', /^手指滑一下/.test(await said()) && (await at()).t === 0, await said());
    // 走岔 → 字条上有「退一步」
    await p.go('RL');
    await p.tap('字条上的退一步');
    a = await at();
    claim('字条上的退一步退回一拍', a.t === 1, a);
    await p.tap('退一步');
    await p.tap('退一步');
    a = await at();
    claim('退到头再点也没事', a.t === 0 && !a.won, a);
    await p.go('UU');
    await p.tap('从头来');
    a = await at();
    claim('从头来', a.t === 0, a);
    for (const [id, keys, next] of [['c1', 'RRL', 1], ['c2', 'URURD', 1], ['c3', 'URDRLD', 0]]) {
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
        await p.S('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 150, y: 300 }] });
        for (const x of [170, 190, 210]) await p.S('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: 300 }] });
        const held = (await at()).t;
        await p.ev('on.hide(),on.show({}),0');
        await p.nap(900);
        claim('按着手指切走，回来不会自己走', (await at()).t === held, [held, (await at()).t]);
        await p.S('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await p.tap('从头来');
      }
      await p.ev('log.peak=0');
      await p.go(keys);
      a = await at();
      claim(`${id} 滑过关`, a.id === id && a.won, a);
      if (!silent) claim(`${id} 真的有声音`, (await p.ev('log.peak')) > 0.02, await p.ev('log.peak'));
      await p.until('GameGlobal.probe.G.page==="sheet"', 7000);
      if (next) await p.tap('下一关');
      await p.nap(250);
    }
    await p.tap('存下海报');
    await p.until('log.saved.length', 6000);
    const saved = await p.ev(`(async()=>{const i=document.createElement('img');i.src=log.saved[0];await i.decode();return[i.width,i.height]})()`);
    claim('存下的海报 1080×1512', saved[0] === 1080 && saved[1] === 1512, saved);
    await p.tap('回首页');
    claim('回到首页', (await at()).page === 'home');
    // 刚过关就点「首页」，曲子不能追到首页上来
    await p.tap('玩头三关');
    await p.nap(400);
    await p.go('RRL');
    await p.tapAt(...(await p.ev("GameGlobal.probe.where('首页')")));
    await p.nap(900);
    claim('过关就回首页，曲子不跟来', (await at()).page === 'home' && !(await p.ev('GameGlobal.probe.audio.playing')), await at());
    const sour = await p.ev("GameGlobal.probe.remarks.filter(t=>t.startsWith('声音 '))");
    claim('声音没抛过错', !sour.length, sour);
    claim('每一帧都画了屏幕', (await p.ev('log.blank')) === 0, await p.ev('log.blank'));
    const e = await p.ev('({save:JSON.stringify(wxDisk()),vib:Object.keys(log.calls).filter(k=>/^vibrate /.test(k)).length,modals:log.modals,peak:log.peak})');
    claim('过的关存下来了', ['c1', 'c2', 'c3'].every(k => e.save.includes(k)), e.save.slice(0, 200));
    claim('三种力度都振过', e.vib === 3, String(e.vib));
    claim('没弹过报错', !e.modals.length, e.modals);
    claim('声音没有顶破', e.peak <= 1, String(e.peak));
    const err = await p.errors();
    claim('全程零报错', !err.length, [...new Set(err)].slice(0, 6));
  } catch (e) {
    claim('中途断了', false, String(e.message).slice(0, 400));
  }
  console.log(`${out.some(Boolean) ? '✗' : '✓'} ${name}　${out.filter(t => !t).length}/${out.length}` + out.filter(Boolean).map(t => '\n' + t).join(''));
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
  const [a] = await say('nogl');
  claim('拿不到 WebGL 会弹窗', /WebGL/.test(first(a[0])), a);
  const [b] = await say('noshader');
  claim('着色器编译不过，弹窗第一行写着原因', b.length === 1 && /没启动起来.*着色器.*dFdx/.test(first(b[0])), b);
  const [c] = await say('', 'on.error({message:"试一试"}),on.rejection({reason:Error("再试一次")}),0');
  claim('没接住的错只弹第一个', c.length === 1 && /试一试/.test(first(c[0])), c);
  const [d] = await say('', 'on.rejection({reason:TypeError("少了一个东西")}),0');
  claim('弹窗第一行有错误名和原因', /TypeError: 少了一个东西/.test(first(d[0])) && /@game/.test(d[0]), d);
  const [e] = await say('noshare', "GameGlobal.probe.open(0),GameGlobal.probe.act(1),GameGlobal.probe.act(1),GameGlobal.probe.act(3),0", 2600);
  claim('还没点就没有弹窗', !e.length, e);
  const p = (await say('noshare', "GameGlobal.probe.open(0),GameGlobal.probe.act(1),GameGlobal.probe.act(1),GameGlobal.probe.act(3),0", 2600))[1];
  await p.tap('存下海报');
  await p.nap(600);
  claim('分享菜单打不开会说一声', /分享菜单没打开/.test((await p.ev('log.modals'))[0] ?? ''), await p.ev('log.modals'));
  const [f, o] = await say('noput', "GameGlobal.probe.open(0),GameGlobal.probe.act(1),GameGlobal.probe.act(1),GameGlobal.probe.act(3),0", 2600);
  await o.tap('下一关');
  claim('putImageData 用不了，画不出海报也能进下一关', !f.length && (await o.state()).page === 'play', [f, await o.state()]);
  const [g, h] = await say('crashed', '0', 500);
  claim('上次接混响闪退过，这次不接，别的照常', !g.length && !(await h.ev("log.audio && wxDisk()['duiwei.loop'] === ''")) && (await h.ev('GameGlobal.probe.remarks')).some(t => /闪退/.test(t)), g);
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
  claim('微信自己的错不弹窗，记一笔', !m.length && (await l.ev('GameGlobal.probe.remarks')).filter(t => /微信自己/.test(t)).length === 2, [m, await l.ev('GameGlobal.probe.remarks')]);
  claim('黑屏时控制台里看得出走到哪一步', [/代码跑起来了，WebGL 拿到了/, /量完显卡/, /首页画完了.*颜色 2\d\d,2\d\d,2\d\d/].every(t => l.logs.some(q => t.test(q))), l.logs);
  // 问显卡是按帧数数的，屏幕只有三十帧时（远程桌面）要四秒才弹，所以等到弹窗为止，不写死秒数
  const [, r] = await say('', 'log.lose(),0');
  const n = await r.until('log.modals.length&&log.modals', 10000).catch(() => []);
  claim('显卡把画面收走了，会弹窗说一声', n.length === 1 && /显卡把画面收走了/.test(first(n[0])), n);
  await r.ev("on.memory({level:15}),0");
  claim('内存告急记一笔，不弹窗', (await r.ev('log.modals')).length === 1 && (await r.ev('GameGlobal.probe.remarks')).includes('内存告急 15'), await r.ev('GameGlobal.probe.remarks'));
}
try {
  await Promise.all([...PHONES.filter((_, i) => !pick.length || pick.includes(i + 1)).map(play), ...(!pick.length || pick.includes(0) ? [broken()] : [])]);
  console.log(bad ? `有 ${bad} 项没过` : '全部通过');
} finally {
  await s.close();
}
process.exitCode = bad ? 1 : 0;
