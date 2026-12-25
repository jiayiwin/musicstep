// 端到端测试：真的打开网页，真的按键。
// node test/e2e.mjs [--only=levels,first,flow,finale,undo,touch,hint,fixed,taps,layout] [--jobs=4] [--part=1/3]
// 页面开得太多，无头浏览器会顾不过来；要快就分成几份，各跑各的进程。
import { serve, launch } from '../tools/chrome.mjs';
import { compile, initial, step, key, won } from '../src/core.js';
import { solve } from '../src/solve.js';
import { LEVELS, VOLUMES, inVolume, ruleOf } from '../src/course.js';
import { LESSONS } from '../src/lessons.js';
import { GUIDED, guide, TIPS } from '../src/guide.js';

const flag = (name, or) => process.argv.find(a => a.startsWith(`--${name}=`))?.split('=')[1] ?? or;
const only = flag('only')?.split(',');
const [part, parts] = flag('part', '1/1').split('/').map(Number);
const ARROW = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'];
const PHONE = { w: 390, h: 844, dpr: 2, mobile: true };

// ---------- 用例登记 ----------
const cases = [];
// at：直接进第几关（序号或编号）；不写就从标题画面开始。noisy：这一条本来就会在控制台留话
// fresh：头一次来的人。不写就当成练习都做过了，省得每条都先走一遍
const test = (group, name, { at, noisy, fresh, before = '', ...page }, body) =>
  cases.push({
    group,
    name: `${group} ${name}`,
    at,
    noisy,
    page: { ...page, before: (fresh ? '' : MET) + before },
    body,
  });
const DONE = JSON.stringify({ v: 1, seen: Object.fromEntries(LESSONS.map(l => ['x' + l.for, 1])) }); // 每一张练习都做过了
const MET = `try{localStorage.getItem('duiwei.v1')||localStorage.setItem('duiwei.v1','${DONE}')}catch{};`;
const must = (good, why) => {
  if (!good) throw Error(why);
};
const q = JSON.stringify;
const ready = mode => `DW.G.mode===${q(mode)}&&!DW.G.busy`;
const PLAYALL = "document.querySelector('#l-grid .all:not([hidden])').click()"; // 海报墙上，第一卷旁边的「连起来听」
const textOf = id => `document.getElementById(${q(id)}).textContent`;
const tapOn = id => `document.getElementById(${q(id)}).click()`;
const shown = id => `!document.getElementById(${q(id)}).hidden`;
const SNAP = 'JSON.stringify([DW.S.t,DW.S.pos,DW.S.hist])';

const finger = (p, type, ...at) =>
  p.S('Input.dispatchTouchEvent', { type, touchPoints: at.map(([x, y], id) => ({ x, y, id })) });
async function play(p, path) {
  const from = await p.ev('DW.S.t');
  for (const [i, u] of path.entries()) {
    await p.key(ARROW[u]);
    await p.until(`DW.S.t===${from + i + 1}`, 4000);
    await p.sleep(90);
  }
}
async function win(p) {
  const { path } = await p.ev('DW.solve()');
  await play(p, path);
  await p.until('DW.G.won', 2000);
  return path;
}
const settled = p => p.until('performance.now()-DW.G.wonAt>650'); // 刚过关的一小会儿不认回车
async function toPoster(p) {
  await settled(p);
  await p.key('Escape');
  await p.until(ready('win'));
}
// 等着走到另一关；路上有章名卡就翻过去
async function moved(p, id) {
  const there = `${ready('play')}&&DW.G.L.id!==${q(id)}`;
  await p.until(`${ready('card')}||${there}`);
  if (await p.ev(ready('card'))) {
    await p.sleep(350); // 关了动画的时候，刚摆出来那一下不认回车
    await p.key('Enter');
  }
  await p.until(there);
}
// 存一批最短解进去，好像已经玩过了
const pretend = (p, ids) =>
  p.ev(`(${q(ids)}).forEach(id=>DW.store.solve(id,DW.solveLevel(DW.LEVELS.find(l=>l.id===id)).path))`);

// ---------- 每一关都能照最短解走完 ----------
for (const l of LEVELS.filter(l => !l.tape))
  test('levels', `${l.id} ${l.name}`, { at: l.id }, async p => {
    const path = await win(p);
    must(path.length === l.par, `最短 ${path.length} 步，写的是 ${l.par}`);
    await toPoster(p);
    const n = await p.ev(`DW.store.data.solved[${q(l.id)}]?.n`);
    must(n === l.par, `存下来的步数是 ${n}`);
  });

// ---------- 从头到尾的流程 ----------
test('flow', '过关后回车看海报，再回车去下一关', { at: 1 }, async p => {
  await win(p);
  await settled(p);
  await p.key('Enter');
  await p.until(ready('win'));
  await p.key('Enter');
  await moved(p, 'c1');
});
test('flow', '演奏时点下一关就直接走', { at: 1 }, async p => {
  await win(p);
  await p.ev('window.saw=false;setInterval(()=>{if(DW.G.mode==="win")window.saw=true},5);1'); // 盯着有没有闪过海报页
  await settled(p);
  await p.click('#b-next');
  await moved(p, 'c1');
  must(!(await p.ev('window.saw')), '闪过了海报页');
});
test('flow', '手快多按的回车不算', { at: 1 }, async p => {
  await win(p);
  await p.key('Enter');
  await p.sleep(300);
  must(await p.ev('DW.G.L.id==="c1"&&DW.G.won'), '一过关就被跳走了');
});
test('flow', '海报页回车去下一关', { at: 1 }, async p => {
  await win(p);
  await toPoster(p);
  await p.key('Enter');
  await moved(p, 'c1');
});
test('flow', '刷新网页接着玩', { at: 3 }, async p => {
  await play(p, (await p.ev('DW.solve().path')).slice(0, 2));
  const before = await p.ev(SNAP);
  await p.S('Page.reload');
  await p.sleep(200);
  await p.until(ready('play'));
  must((await p.ev(SNAP)) === before, '刷新以后局面不一样');
});
test('flow', '显卡重置以后接着玩', { at: 3 }, async p => {
  await play(p, (await p.ev('DW.solve().path')).slice(0, 2));
  const before = await p.ev(SNAP);
  await p.ev(`(()=>{window.old=1;const x=document.getElementById('gl').getContext('webgl2').getExtension('WEBGL_lose_context');
    x.loseContext();setTimeout(()=>x.restoreContext(),200)})()`);
  await p.sleep(600);
  must((await p.ev('window.old')) === 1, '网页被刷新了');
  must((await p.ev(SNAP)) === before, '画面回来了，局面却变了');
  await play(p, [(await p.ev('DW.solve().path'))[0]]);
});
test('flow', '从海报墙进关', {}, async p => {
  await pretend(p, ['c1']);
  await p.ev(tapOn('t-wall'));
  await p.until(ready('wall'));
  await p.ev("document.querySelector('#l-grid .ch button:not([aria-disabled])').click()");
  await p.until(ready('win'));
  must((await p.ev(textOf('w-next'))) === '重玩这关', '主按钮不是「重玩这关」');
  must((await p.ev("document.getElementById('win').getAttribute('aria-label')")) === '海报', '读屏还念「过关」');
  await p.click('#w-next');
  await p.until(ready('play'));
  must(await p.ev('DW.G.L.id==="c1"'), '点开的不是第一关');
});
test('flow', '重玩解过的关，下一关就是挨着的那一关', { at: 1 }, async p => {
  await pretend(p, ['c1', 'c2', 'c3']);
  await win(p);
  await settled(p);
  must((await p.ev(textOf('b-next'))) === '下一关', `按钮写的是「${await p.ev(textOf('b-next'))}」`);
  await p.click('#b-next');
  await moved(p, 'c1');
  must((await p.ev('DW.G.L.id')) === 'c2', `去了 ${await p.ev('DW.G.L.id')}`);
});
test('flow', '后面几关早解过了，按钮上写明去第几关', { at: 2 }, async p => {
  await pretend(p, ['c1', 'c3', 'c4']);
  await win(p);
  await settled(p);
  must((await p.ev(textOf('b-next'))) === '去第 5 关', `按钮写的是「${await p.ev(textOf('b-next'))}」`);
  await toPoster(p);
  must((await p.ev(textOf('w-next'))) === '去第 5 关', `海报页的按钮写的是「${await p.ev(textOf('w-next'))}」`);
  await p.click('#w-next');
  await moved(p, 'c2');
  must((await p.ev('DW.G.L.id')) === 'c5', `去了 ${await p.ev('DW.G.L.id')}`);
});
test('flow', '从海报墙进没解过的关', {}, async p => {
  await pretend(p, ['c1']);
  await p.ev(tapOn('t-wall'));
  await p.until(ready('wall'));
  await p.ev("document.querySelectorAll('#l-grid .ch button:not([aria-disabled])')[2].click()");
  await p.until(ready('play'));
  must(await p.ev('DW.G.L.id==="c3"'), '点开的不是第三关');
});
// 放在 claude.ai 里：不能自己下载，要走它给的接口；图片能存，音频不能
const HOST = `window.claude={use:async n=>{await new Promise(r=>setTimeout(r,300));
  return n==='downloads'?{save:async o=>{window.saved=[o.filename,o.data.type,o.data.size]}}:null}}`;
// 头三张海报上不摆存图片、存音频的按钮，所以先当成解过几关
const EARLY = ['c2', 'c3', 'c4'];
test('flow', '在线版存海报', { at: 1, before: HOST }, async p => {
  await pretend(p, EARLY);
  await win(p);
  await toPoster(p);
  must(!(await p.ev(shown('w-wav'))), '存不了的音频还摆着按钮');
  await p.until(shown('w-save'), 3000);
  await p.click('#w-save');
  await p.until('window.saved', 4000);
  const [name, type, size] = await p.ev('window.saved');
  must(/\.png$/.test(name) && type === 'image/png' && size > 20000, `存下来的是 ${name} ${type} ${size}`);
  must(!(await p.ev(shown('toast'))), '存好了还弹提示');
});
test('flow', '在线版不给存时不摆按钮', { at: 1, before: 'window.claude={use:async()=>null}' }, async p => {
  await pretend(p, EARLY);
  await win(p);
  await toPoster(p);
  await p.sleep(600);
  for (const id of ['w-save', 'w-wav']) must(!(await p.ev(shown(id))), `${id} 还摆着`);
});
test('flow', '打开全部关卡', {}, async p => {
  await p.ev("DW.store.set('all',true)");
  await p.ev(tapOn('t-wall'));
  await p.until(ready('wall'));
  const shut = await p.ev("document.querySelectorAll('#l-grid button[aria-disabled]').length");
  must(!shut, `还有 ${shut} 关锁着`);
});
test('flow', '加演不挡路', { at: 'c6' }, async p => {
  await pretend(p, ['c1', 'c2', 'c3', 'c4', 'c5']);
  await win(p);
  await toPoster(p);
  must(await p.ev(shown('w-extra')), '海报页没露出加演按钮');
  must((await p.ev(textOf('w-extra'))).startsWith('加演'), '加演按钮文字不对');
  await p.key('Enter');
  await p.until(ready('card')); // 第一次进第二章，先看章名
  await moved(p, 'c6');
  must((await p.ev('DW.G.L.id')) === 'i1', '音叉之后应该去下一章');
});
test('flow', '点过按钮再用键盘', { at: 1 }, async p => {
  await p.key('ArrowUp');
  await p.until('DW.S.t===1');
  await p.click('#b-undo');
  await p.until('DW.S.t===0', 2000);
  await win(p); // 焦点要是还留在「退一步」上，回车就被它吃掉了
  await settled(p);
  await p.key('Enter');
  await p.until(ready('win'));
  await p.key('Enter');
  await moved(p, 'c1');
});
test('flow', '设置面板圈住焦点', { at: 1 }, async p => {
  await p.key('Escape');
  await p.until(shown('menu'), 2000);
  for (let i = 0; i < 14; i++) {
    must(
      await p.ev("document.activeElement===document.body||!!document.activeElement.closest('#menu')"),
      `按 ${i} 次 Tab 就跑到面板外面去了`,
    );
    await p.key('Tab');
  }
  await p.key('Escape');
  await p.until(`!(${shown('menu')})`, 2000);
  must((await p.ev('document.activeElement.id')) === 'board', '关掉设置，焦点没回到棋盘');
  await play(p, [0]);
});
test('flow', '嵌在别的网页里', { path: 'src/levels.js' }, async p => {
  await p.ev(
    `document.body.innerHTML='<iframe src="../index.html" style="position:fixed;inset:0;width:100%;height:100%;border:0"></iframe>'`,
  );
  await p.until('frames[0]?.DW?.G.mode==="title"&&!frames[0].DW.G.busy');
  // 点「开始」，键盘就到了里面那一页
  const [x, y] = await p.ev(
    "(r=>[r.x+r.width/2,r.y+r.height/2])(frames[0].document.getElementById('t-go').getBoundingClientRect())",
  );
  await p.sleep(350);
  await p.click(x, y);
  await p.until('frames[0].DW.G.mode==="play"&&!frames[0].DW.G.busy');
  await p.key('ArrowRight');
  await p.until('frames[0].DW.S.t===1', 2000);
});
const JUNK =
  '{"v":1,"solved":{"c1":{"n":9},"c2":{"n":2,"p":"UU"},"end":{"n":1,"p":"U","l":{"tried":[],"tape":3}}},"now":5}';
test('flow', '坏掉的存档也打得开', { before: `localStorage.setItem('duiwei.v1',${q(JUNK)})` }, async p => {
  must((await p.ev('Object.keys(DW.store.data.solved).length')) === 0, '过不了关的旧解还留着');
});
const NO_GL = `HTMLCanvasElement.prototype.getContext=(f=>function(k,...a){return k==='webgl2'?null:f.call(this,k,...a)})(HTMLCanvasElement.prototype.getContext)`;
test('flow', '没有 WebGL2 时说清楚', { before: NO_GL, wait: shown('no-gl'), noisy: true }, async p => {
  must((await p.ev(textOf('no-gl'))).includes('请换一个新版'), '没说该怎么办');
});

// ---------- 头一次来的人 ----------
const right = async (p, id, want) => {
  const said = await p.ev(textOf(id));
  must(said.includes(want), `该说「${want}」，写的是「${said}」`);
};
const visible = id => `document.getElementById(${q(id)}).offsetWidth>0`;
const capAt = "document.querySelector('#x-do .keycap')?.getAttribute('aria-label')";
const inLesson = id => `${ready('play')}&&DW.G.L.id===${q(id)}`;
test('first', '从标题一路走到第二关', { fresh: true }, async p => {
  must((await p.ev(textOf('t-go'))) === '开始', '主按钮不是「开始」');
  must(!(await p.ev(visible('t-wall'))), '还没有海报，海报墙先别摆出来');
  await p.key('ArrowRight');
  await p.until(inLesson('t1'));
  for (const want of ['红的是你', '回声还没到', '撞墙也算一拍']) {
    await right(p, 'x-text', want);
    must((await p.ev(capAt)) === '右', '键帽指的不是右');
    await play(p, [1]);
  }
  must(await p.ev('DW.G.won'), '三下还没过');
  await right(p, 'x-text', '过关');
  await right(p, 'x-next', '开始第 1 关');
  must((await p.ev("document.querySelectorAll('#x-do.both>div').length")) === 2, '两排按键没并着摆出来');
  await p.key('ArrowRight'); // 没收住的手
  await p.sleep(300);
  must(await p.ev('DW.G.L.id==="t1"'), '还没看清就翻走了');
  await p.sleep(1700);
  await p.key('ArrowRight');
  await p.until(inLesson('c1'));
  await right(p, 'p-note', '同时站上自己的靶子');
  await play(p, [1]);
  await right(p, 'p-note', '回声还没到');
  await play(p, [1]);
  await right(p, 'p-note', '能和它同时到');
  await play(p, [3]);
  await p.until('DW.G.won');
  await right(p, 'p-note', '过关');
  await toPoster(p);
  await right(p, 'w-stat', '印成了这张海报');
  for (const id of ['w-save', 'w-wav']) must(!(await p.ev(visible(id))), `头一张海报上就摆着 ${id}`);
  await p.sleep(1000);
  await p.key('ArrowRight'); // 刚学会按 →，海报上也认
  await p.until(ready('card'));
  await right(p, 'c-name', '卡农');
  await p.key('Enter');
  await p.until(inLesson('c2'));
});
test('first', '练过的不再练，刷新网页也记得', { fresh: true }, async p => {
  await p.ev(tapOn('t-go'));
  await p.until(inLesson('t1'));
  await play(p, [1, 1, 1]);
  await p.click('#x-next');
  await p.until(inLesson('c1'));
  await p.S('Page.reload');
  await p.sleep(200);
  await p.until(ready('title'));
  must((await p.ev(textOf('t-go'))) === '继续', '主按钮不是「继续」');
  await p.key('Enter');
  await p.until(`${ready('play')}`);
  must(await p.ev('DW.G.L.id==="c1"'), '又练了一遍');
});
for (const [who, size, want] of [
  ['电脑', {}, '照方框里的箭头按方向键，回声下一拍照着走。让你们俩同时站上自己的靶子。'],
  ['手机', PHONE, '照方框里的箭头滑，回声下一拍照着走。让你们俩同时站上自己的靶子。'],
])
  test('first', `${who}上跳过练习，第一关先说怎么走`, { fresh: true, ...size }, async p => {
    const note = () => p.ev(`[${textOf('p-note')},document.getElementById('p-note').className.includes('now')]`);
    if (size.mobile) {
      const [x, y] = await p.ev(
        "(r=>[r.x+r.width/2,r.y+r.height/2])(document.getElementById('t-go').getBoundingClientRect())",
      );
      await p.sleep(350);
      await finger(p, 'touchStart', [x, y]);
      await finger(p, 'touchEnd');
    } else await p.ev(tapOn('t-go'));
    await p.until(inLesson('t1'));
    await p.ev(tapOn('b-skip'));
    await p.until(inLesson('c1'));
    must(q(await note()) === q([want, true]), `写的是 ${q(await note())}`);
    await play(p, [0]);
    must((await note())[0] !== want, '会走了还留着那句话');
  });
test('first', '用手指就说滑，用键盘就说按', { fresh: true, ...PHONE }, async p => {
  await p.sleep(350);
  await p.swipe(195, 300, 70, 0); // 标题上滑一下，也算开始
  await p.until(inLesson('t1'));
  await right(p, 'x-do', '往右滑');
  await p.swipe(195, 300, 70, 0);
  await p.until('DW.S.t===1', 3000);
  await right(p, 'x-text', '你刚滑的');
  await p.key('ArrowRight');
  await p.until('DW.S.t===2', 3000);
  must((await p.ev(textOf('x-do'))) === '按方向键', '换了键盘，还叫人滑');
  await finger(p, 'touchStart', [195, 300]);
  await finger(p, 'touchEnd');
  await right(p, 'x-do', '往右滑');
});
// 照着键帽走，几下能过
async function follow(p, most) {
  for (let i = 0; i < most && !(await p.ev('DW.G.won')); i++) {
    // 教歪了、救不回来的，指的是「从头来」：点它，回到第一句
    if (await p.ev("document.querySelector('#x-do .keycap.word')?.textContent==='R'")) {
      must(!(await p.ev('DW.solve().path?.length')), '还走得通，却叫人从头来');
      await p.click('#x-do .keycap.word');
      await p.until('DW.S.t===0', 3000);
      continue;
    }
    const d = '上右下左'.indexOf(await p.ev(capAt));
    must(d >= 0, `「${await p.ev(textOf('x-text'))}」后面没有键帽`);
    await play(p, [d]);
  }
  must(await p.ev('DW.G.won'), `照着键帽走了 ${most} 下还没过`);
}
for (const l of LESSONS)
  test('first', `练习「${l.name}」照着走能过，走岔了也领得回来`, { at: 1, fresh: true }, async p => {
    const start = async () => {
      await p.ev(`DW.show(${q(l.id)});1`);
      await p.until(inLesson(l.id));
    };
    await start();
    for (const at of Object.keys(l.say).sort((a, b) => a.length - b.length)) {
      await right(p, 'x-text', l.say[at][0]);
      must(await p.ev('[...document.querySelectorAll("#tags span")].every(e=>e.textContent)'), '有空的名牌');
      await play(p, ['上右下左'.indexOf(await p.ev(capAt))]);
    }
    must(await p.ev('DW.G.won'), '照着教的走，没过');
    await right(p, 'x-text', l.done);
    const good = l.say[''][1];
    for (const d of [0, 1, 2, 3].filter(d => d !== good)) {
      await start();
      await play(p, [d, d]);
      if (await p.ev('DW.G.won')) continue;
      await follow(p, 10);
    }
  });
test('first', '键帽点一下，等于按了', { at: 1, fresh: true }, async p => {
  await p.ev('DW.show("t1");1');
  await p.until(inLesson('t1'));
  await p.sleep(400);
  await p.click('#x-do .keycap');
  await p.until('DW.S.t===1', 2000);
});
test('first', '练习里翻「怎么玩」，再从头教一遍', { fresh: true }, async p => {
  await p.ev(tapOn('t-go'));
  await p.until(inLesson('t1'));
  await play(p, [1]);
  await p.key('Escape');
  await p.until(shown('menu'), 2000);
  await p.sleep(450);
  await p.click('#m-help');
  await p.until(shown('help'), 2000);
  must(!(await p.ev(shown('menu'))), '菜单还摊着');
  must((await p.ev("document.querySelectorAll('#h-rules li').length")) === 4, '规则不是四条');
  must(!(await p.ev(visible('h-more'))), '还没遇到的东西先写出来了');
  await p.key('Escape');
  await p.until(`!(${shown('help')})`, 2000);
  must((await p.ev('DW.S.t')) === 1, '翻一下说明，步子没了');
  await p.key('Escape');
  await p.until(shown('menu'), 2000);
  await p.sleep(450);
  await p.click('#m-help');
  await p.until(shown('help'), 2000);
  await p.sleep(450);
  await p.click('#h-try');
  await p.until(`${inLesson('t1')}&&DW.S.t===0`);
});
test('first', '玩到一半翻「怎么玩」：写着这一关的规则和遇到过的东西', { at: 'i2' }, async p => {
  await play(p, [(await p.ev('DW.solve().path'))[0]]);
  await p.key('Escape');
  await p.until(shown('menu'), 2000);
  await p.sleep(450);
  await p.click('#m-help');
  await p.until(shown('help'), 2000);
  await right(p, 'h-now', '上下反着走');
  for (const t of ['踏板和桥', '上下反着的回声']) await right(p, 'h-here', t);
  await right(p, 'h-known', '倒着走的回声');
  must(!(await p.ev(`/踏板和桥|上下反着/.test(${textOf('h-known')})`)), '这一关用得上的，底下又说了一遍');
  await p.sleep(450);
  await p.click('#h-try'); // 教完一遍，回到这一关，走过的还在
  await p.until(inLesson('t1'));
  await play(p, [1, 1, 1]);
  await right(p, 'x-next', '继续');
  await p.click('#x-next'); // 玩过第三关的人，踏板和桥也算基本功，一起再教
  await p.until(inLesson('t4'));
  await play(p, [1, 1, 3]);
  await right(p, 'x-next', '回第 9 关');
  await p.click('#x-next');
  await p.until(inLesson('i2'));
  must((await p.ev('DW.S.t')) === 1, '走过的那一步没了');
});
test('first', '「怎么玩」先讲这一关棋盘上有的，不用往下翻', { at: 'd7', ...PHONE }, async p => {
  await p.click('#b-menu');
  await p.until(shown('menu'), 2000);
  await p.sleep(450);
  await p.click('#m-help');
  await p.until(shown('help'), 2000);
  const names = await p.ev("[...document.querySelectorAll('#h-here b')].map(b=>b.textContent.trim()).join()");
  must(names === '踏板和桥,双框的桥,记号格', `列的是「${names}」`);
  const drawn = await p.ev(`[...document.querySelectorAll('#h-here li,#h-known li')].map(li=>{
    const c=li.querySelector('canvas');
    if(!c)return 0;
    const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,s=new Set();
    for(let i=0;i<d.length;i+=4)s.add(d[i]+','+d[i+1]+','+d[i+2]+','+d[i+3]);
    return s.size}).join()`);
  const n = drawn.split(',').map(Number);
  must(n.slice(0, 3).every(k => k > 5) && n.filter(k => k > 5).length === 8, `八种格子前头的小图没画全：${drawn}`);
  const low = await p.ev("document.getElementById('h-here').getBoundingClientRect().bottom-document.getElementById('h-ok').getBoundingClientRect().top");
  must(low < 0, `被底下的按钮挡住了 ${low.toFixed(0)} 像素`);
});
test('first', '「怎么玩」往下还有的时候说一声，翻到底就收起来', { at: 'd7', ...PHONE }, async p => {
  await p.ev(tapOn('m-help'));
  await p.until(shown('help'), 2000);
  const cue = "getComputedStyle(document.querySelector('#help .cue')).display!=='none'";
  must(await p.ev(cue), '底下还有，却没说');
  await p.ev("document.querySelector('#help .book').scrollTop=1e5;1");
  await p.until(`!(${cue})`, 1500);
});
test('first', '终曲里你是环，「怎么玩」跟着改口；放的不是你自己那次，也照实说', { at: 'end' }, async p => {
  const look = async (id, you, its) => {
    await p.ev(`DW.G.mode='x';DW.show(${q(id)});1`);
    await p.until(`${ready('play')}&&DW.G.L.id===${q(id)}`);
    await p.sleep(450);
    await p.ev(tapOn('m-help'));
    await p.until(shown('help'), 2000);
    await right(p, 'h-you', you);
    await right(p, 'h-its', its);
    must((await p.ev(shown('h-tape'))) === (id !== 'coda3'), '「慢一拍」和「照从前的走法」说反了');
    await p.sleep(450);
    await p.ev(tapOn('h-ok'));
    await p.until(`!(${shown('help')})`, 2000);
  };
  await look('end', '圆环是你', '备好的走法');
  for (const [id, where] of [['play', '屏幕上写着'], ['live', '念出来的是']]) must(!(await p.ev(`document.getElementById('${id}').textContent.includes('从前的你')`)), `放的是备好的一份，${where}「从前的你」`);
  await pretend(p, ['c4']);
  await look('end', '圆环是你', '从前的你');
  await look('coda3', '实心的是你', '圆环是你的回声');
});
test('first', '第三卷的章名卡画着那一章的格子，别的章不画', {}, async p => {
  for (const [id, n] of [['p1', 1], ['z1', 1], ['n1', 0], ['c2', 0], ['coda3', 0]]) {
    await p.ev(`DW.open(DW.LEVELS.find(l=>l.id===${q(id)}),{card:true,first:[]});1`);
    await p.until(`${ready('card')}&&document.getElementById('c-name').textContent.endsWith(DW.LEVELS.find(l=>l.id===${q(id)}).ch==='coda3'?'对位':'')`);
    const got = await p.ev("document.querySelectorAll('#c-tile canvas').length");
    must(got === n, `${id} 的章名卡上有 ${got} 张小图`);
  }
});
test('first', '网址带 ?new：当成头一次来，存档不动', { path: 'index.html?new' }, async p => {
  await pretend(p, ['c1', 'c2']);
  await p.ev("DW.store.data.last='c3'");
  must((await p.ev(textOf('t-go'))) === '开始', '主按钮不是「开始」');
  await p.key('Enter');
  await p.until(inLesson('t1'));
  await play(p, [1, 1, 1]);
  await p.click('#x-next');
  await p.until(inLesson('t4'));
  await play(p, [1, 1, 3]);
  await right(p, 'x-next', '第 3 关');
  await p.click('#x-next');
  await p.until(`${ready('card')}||${inLesson('c3')}`);
  must((await p.ev('Object.keys(DW.store.data.solved).join()')) === 'c1,c2', '存档变了');
});
test('first', '标题自己演一遍，字就拼上了', { fresh: true }, async p => {
  must(await p.ev(shown('t-who')), '两颗棋子没贴名牌');
  await p.until('DW.G.title.solvedTitle()', 9000);
  must(await p.ev(ready('title')), '演完就自己走掉了');
});
// 第一关走得到的局面都试一遍：说谁到了，就真的是谁到了
test('first', '第一关说的话和局面对得上', { at: 1 }, async p => {
  const bad = await p.ev(`(()=>{
    const out=[], seen=new Set(), {C}=DW;
    DW.store.data.seen.stuck=1; // 走得多了会提醒他去看提示，这里不要
    DW.store.solve=()=>{}; // 过了关也当没解开过，不然就不教了
    const say=()=>document.getElementById('p-note').textContent;
    const go=n=>{
      for(let u=0;u<4;u++){
        const {S}=DW;
        const won=DW.G.won;
        if(won)return;
        DW.act(u);
        if(DW.G.won){DW.G.won=false;DW.G.run++;DW.undo();continue}
        const [me,it]=DW.S.pos.map((p,v)=>p===C.mark[v]);
        const t=say();
        const k=DW.S.pos+'/'+DW.S.hist.at(-1);
        if(t.startsWith('你到了')!==(me&&!it))out.push(k+' '+t);
        if(t.startsWith('回声到了')!==it)out.push(k+' '+t);
        if(!t)out.push(k+' 没说话');
        if(!seen.has(k)&&n){seen.add(k);go(n-1)}
        DW.undo();
      }
    };
    go(5);
    return [seen.size,...out.slice(0,5)];
  })()`);
  must(bad.length === 1, bad.slice(1).join(' | '));
  must(bad[0] > 9, `只试到 ${bad[0]} 个局面`);
});
test('first', '用鼠标点旁边的格子也能走，点没格子的那边就是撞墙', { at: 1 }, async p => {
  const at = (dx, dy) => p.ev(`(()=>{const m=DW.C.cells[DW.S.pos[0]];return DW.G.cam.project(m.x+${dx},m.y+${dy})})()`);
  const click = async (dx, dy) => {
    const [x, y] = await at(dx, dy);
    await p.S('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    const cursor = await p.ev("document.getElementById('gl').style.cursor");
    for (const type of ['mousePressed', 'mouseReleased'])
      await p.S('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
    await p.sleep(250);
    return cursor;
  };
  const hist = () => p.ev('DW.S.hist.join("")');
  must((await click(1, 0)) === 'pointer', '能点的地方没换成小手');
  must((await hist()) === '1', `点右边那格，走的是「${await hist()}」`);
  await click(0.3, 1.2);
  must((await hist()) === '12', '点下面没格子的地方，没算撞墙');
  must((await click(-3, 1)) === '', '点不动的地方也是小手');
  must((await hist()) === '12', '点得老远也走了');
  must((await p.ev(textOf('toast'))).includes('点旁边的格子'), '点错地方没告诉他怎么走');
  await click(0, 0);
  must((await hist()) === '12', '点在自己身上也走了');
});
test('first', '第二关：字条后面画着该按的键，它和棋盘上的键帽点一下都等于按了', { at: 2 }, async p => {
  const hist = () => p.ev('DW.S.hist.join("")');
  const click = async ([x, y]) => {
    for (const type of ['mousePressed', 'mouseReleased'])
      await p.S('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
    await p.sleep(300);
  };
  const cap = "document.querySelector('#p-note .keycap')";
  must((await p.ev(`${cap}.getAttribute('aria-label')`)) === '上', '字条后面画的不是上');
  await click(await p.ev(`(r=>[r.x+r.width/2,r.y+r.height/2])(${cap}.getBoundingClientRect())`));
  must((await hist()) === '0', `点字条上的键帽，走的是「${await hist()}」`);
  await click(
    await p.ev(
      '(()=>{const [[i,d]]=DW.G.scene.trail;const q=DW.C.cells[DW.C.next[d][i]];return DW.G.cam.project(q.x,q.y)})()',
    ),
  );
  must((await hist()) === '01', `点棋盘上的键帽，走的是「${await hist()}」`);
  // 头一回撞墙会插一句话，这时候该按的键也得留着，而且是眼前该按的
  await right(p, 'p-note', '撞墙也算一拍，回声照样会学。接着按');
  must((await p.ev(`${cap}.getAttribute('aria-label')`)) === '上', '插话的时候，后面画的不是上');
  await p.key('ArrowUp');
  await p.key('ArrowRight');
  await p.sleep(300);
  await p.until(`${textOf('p-note')}.includes('能和它同时到')`, 5000); // 中间会插一句别的
  must(!(await p.ev(`!!${cap}`)), '最后一步该留给他自己想，字条上还画着键');
});
test('first', '第三关：键帽那格正站着回声，就挂到它前面，不让它盖住', { at: 3 }, async p => {
  await play(p, [0, 1, 2, 1, 0]); // 回声站定了，你还在踏板上：回家头一步就是它站的那格
  await p.sleep(500);
  const [over, z] = await p.ev(`(()=>{
    const {scene}=DW.G, d=scene.build(performance.now()).decals, m=DW.C.cells[DW.S.pos[1]], rows=[];
    for(let i=0;i<d.length;i+=16)rows.push([...d.slice(i,i+7)]);
    const [x,y,z]=rows.at(-1); // 最后画的就是压在最上面的
    const [X,Y]=DW.G.cam.project(x,y,z), [L,T]=DW.G.cam.project(m.x-.5,m.y-.5), [R,B]=DW.G.cam.project(m.x+.5,m.y+.5);
    return [X>L&&X<R&&Y>T&&Y<B, z];
  })()`);
  must(over && z > 0.4, `键帽没画在回声前面（在那一格上：${over}，高 ${z}）`);
});
test('first', '第三关：早早离开踏板就说一声；踏板和桥挂着牌子，解开以后收掉', { at: 3 }, async p => {
  const tags = () =>
    p.ev("[...document.querySelectorAll('#tags span')].filter(e=>!e.hidden).map(e=>e.textContent).join()");
  await right(p, 'p-note', '踩住踏板');
  await p.sleep(500); // 纸印好了才挂
  must((await tags()) === '踏板,桥', `牌子是「${await tags()}」`);
  await play(p, [0, 1]);
  await right(p, 'p-note', '桥通了');
  await play(p, [3]);
  await right(p, 'p-note', '你一走，桥就断了');
  await p.key('r');
  await p.sleep(200);
  await win(p);
  await p.ev('DW.show("c3");1');
  await p.until(`${inLesson('c3')}&&DW.S.t===0`);
  must((await tags()) === '', '解开过了还挂着牌子');
  must(!(await p.ev('DW.G.tell.length')), '解开过了谱带后面还写着说明');
});
test(
  'first',
  '头三关画着接下来要走的路：按一下少一个箭头，桥断着先画你去踏板的路，解开以后就没有了',
  { at: 1 },
  async p => {
    const left = async (n, when) => {
      const has = await p.ev('DW.G.scene.trail.length');
      must(has === n, `${when}：该画 ${n} 个箭头，画了 ${has} 个`);
    };
    await left(2, '第一关开头');
    await play(p, [1]);
    await left(1, '按了一下右');
    await p.key('z');
    await p.sleep(200);
    await left(2, '退回来');
    await p.ev('DW.show("c3");1');
    await p.until(inLesson('c3'));
    const who = () => p.ev('[...new Set(DW.G.scene.trail.map(q=>q[2]))].join()');
    await left(2, '桥还断着');
    must((await who()) === '0', '桥还断着，该画你去踏板的路');
    await play(p, [0, 1]);
    await left(2, '踩上踏板');
    must((await who()) === '1', '踩上踏板以后，该画回声的路');
    await play(p, [2, 1]);
    await left(1, '回声上了桥，你离家两步，只画头一步');
    must((await who()) === '0', '回声用不着你了，该画你回家的路');
    const cap = () => p.ev("document.querySelector('#p-note .keycap')?.getAttribute('aria-label')");
    must((await cap()) === '左', `字条后面该画 ←，画的是「${await cap()}」`);
    await play(p, [2]); // 斜着的靶子，先往下是墙：人没动，回声却学了去
    await left(0, '把回声带下了靶子');
    await right(p, 'p-note', '就离开靶子了');
    await p.click('#p-note .keycap');
    await p.until('DW.S.t===4', 1500);
    await left(1, '退回来了');
    await win(p);
    await left(0, '过关了');
    await p.ev('DW.show("c3");1');
    await p.until(`${inLesson('c3')}&&DW.S.t===0`);
    await play(p, [0, 1]);
    await left(0, '解开过了');
    must((await p.ev(textOf('p-note'))) === '', '解开过了还在教');
    await p.ev('DW.show("c4");1');
    await p.until(inLesson('c4'));
    await left(0, '第四关');
    await right(p, 'p-note', '它要走的路也不画了');
  },
);
test('first', '过关那一拍，两个靶子上同时荡开墨圈', { at: 1 }, async p => {
  await play(p, [1, 1, 3]);
  await p.until('DW.G.won&&DW.G.scene.burst>0', 2000);
  const at = await p.ev(`(()=>{
    const s=DW.G.scene, rows=ms=>{const d=s.build(s.burst+ms).decals,r=[];for(let i=0;i<d.length;i+=16)r.push([d[i],d[i+1],d[i+4],d[i+12]].join());return r};
    const plain=new Set(rows(9e4));
    return rows(150).filter(q=>!plain.has(q)&&q.endsWith(',1')).map(q=>q.split(',').slice(0,2).join()).join(' ');
  })()`);
  const spots = await p.ev('DW.C.mark.map(m=>[DW.C.cells[m].x,DW.C.cells[m].y].join())');
  must(
    [...new Set(at.split(' '))].sort().join() === [...spots].sort().join(),
    `墨圈的圆心在 ${at}，靶子在 ${spots.join(' ')}`,
  );
});
test(
  'first',
  '不开动画，过关时不荡墨圈',
  { at: 1, media: [{ name: 'prefers-reduced-motion', value: 'reduce' }] },
  async p => {
    await play(p, [1, 1, 3]);
    await p.until('DW.G.won&&DW.G.scene.glow[0]===1', 2000);
    must((await p.ev('DW.G.scene.burst')) < 0, '不开动画还在荡');
  },
);
test('first', '只差一两步时按 H，直接说下一步，底下那句先收起来', { at: 1 }, async p => {
  const dim = () => p.ev("+getComputedStyle(document.getElementById('p-note')).opacity<.1");
  await p.key('h');
  await p.until(shown('hint'), 1500);
  await right(p, 'hint-text', '你先到了也别停');
  await p.sleep(400); // 淡出去要一会儿
  must(await dim(), '提示摊开了，底下还说着另一句');
  await play(p, [1, 1, 1]);
  await p.sleep(400);
  must(!(await dim()), '提示收了，底下那句没回来');
  await p.key('h');
  await p.until(shown('hint'), 1500);
  await right(p, 'hint-text', '往左。站上你的靶子。');
});
// 等得久的那几句：把长的计时缩到十分之一
const NUDGE = way =>
  `${textOf('p-note')}.endsWith('试试按')&&document.querySelector('#p-note .keycap')?.getAttribute('aria-label')===${q(way)}`;
const HASTE = 'window.setTimeout=(f=>(g,ms,...a)=>f(g,ms>=10000?ms/10:ms,...a))(window.setTimeout);';
test('first', '头两关停着不动，会推一把', { at: 1, before: HASTE }, async p => {
  await p.until(NUDGE('右'), 4000);
  await p.click('#p-note .keycap');
  await p.until(`DW.S.hist.join('')==='1'&&${textOf('p-note')}.startsWith('你到了')`, 2000);
  await p.sleep(5000); // 字条上画着该按的键，等多久都不换掉
  await right(p, 'p-note', '你到了');
  await play(p, [1]);
  await p.until(`${textOf('p-note')}.includes('提示')`, 7000); // 只差最后一步，不说该按哪个，只说哪儿有提示
  await p.ev('DW.show("c2");1');
  await p.until(inLesson('c2'));
  await p.until(`${textOf('p-note')}.includes('没路的方向也能按')`, 4000);
});
test('first', '第二关：提前往回走，当场说错在哪，给一个退一步的键', { at: 2 }, async p => {
  await play(p, [0, 1, 0, 2]); // 还差一个 → 就急着回自己的靶子
  const note = (await p.ev(textOf('p-note'))).replaceAll('\u00a0', ' ');
  must(note === '回声要的是 →，你按了 ↓，它也会照着走。先退一步。Z', `说的是「${note}」`);
  must((await p.ev('DW.G.scene.trail.length')) === 0, '叫人退一步，棋盘上还画着新的路');
  await p.click('#p-note .keycap');
  await p.until('DW.S.t===3', 1500);
  await right(p, 'p-note', '一个个按完');
  must((await p.ev('DW.G.scene.trail.length')) === 1, '退回来，箭头没回来');
  await play(p, [1, 2]);
  await p.until('DW.G.won', 2000);
});
test('first', '从头来以后停着不动，照样会推一把', { at: 1, before: HASTE }, async p => {
  await play(p, [1]);
  await p.key('r');
  await p.until('DW.S.t===0', 2000);
  await p.until(NUDGE('右'), 4000);
});
test('first', '第二关：撞墙、回声照着走，各说一句', { at: 2 }, async p => {
  await play(p, [1]);
  await right(p, 'p-note', '撞墙也算一拍');
  await play(p, [0]);
  await play(p, [1]);
  await play(p, [0]);
  await right(p, 'p-note', '你撞的墙，就是回声走的路');
});

// ---------- 终曲：回声是自己的旧录音 ----------
const coda = LEVELS.find(l => l.tape);
const from = compile(LEVELS.find(l => l.id === coda.tape));
const dirs = s => [...s].map(c => 'URDL'.indexOf(c));
const after = path => path.reduce((S, u) => step(from, S, u).S, initial(from));
const finish = path => [...path, ...solve(from, after(path)).path];
const best = finish([]);
// 走出一条很长、又从不回到老局面的路
function farWalk(want, S = initial(from), path = [], seen = new Set([key(from, S)])) {
  if (path.length >= want) return path;
  for (const u of [0, 1, 2, 3]) {
    const next = step(from, S, u).S;
    const k = key(from, next);
    if (seen.has(k) || solve(from, next).len < 1) continue;
    seen.add(k);
    const r = farWalk(want, next, [...path, u], seen);
    if (r) return r;
  }
  return null;
}
for (const [what, first, want] of [
  ['头一次就走对', best, best],
  ['多走了几步', finish(dirs('UL')), null],
  ['来回绕圈，剪掉', finish(dirs('U'.repeat(20))), null],
  ['怎么剪都太长，换成最短的', finish(farWalk(24)), best],
  ['没有录音，用准备好的', null, dirs(coda.take)],
])
  test('finale', what, {}, async p => {
    await pretend(
      p,
      LEVELS.filter(l => !l.tape && l.id !== coda.tape).map(l => l.id),
    );
    if (first) for (const path of [first, best]) await p.ev(`DW.store.solve(${q(coda.tape)},${q(path)})`);
    await p.ev(`DW.open(DW.LEVELS.find(l=>l.tape),{card:false})`);
    await p.until(ready('play'));
    const tapeNow = () => p.ev('DW.C.L.echo[0].keys');
    const tape = await tapeNow();
    const line = tape.map(u => 'URDL'[u]).join('');
    must(!want || String(tape) === String(want), `录音是 ${line}`);
    must(won(from, after(tape)), `录音 ${line} 过不了原来那关`);
    must(tape.length <= 16, `录音 ${line} 太长`);
    must(new Set(tape.map((_, i) => key(from, after(tape.slice(0, i))))).size === tape.length, `录音 ${line} 在绕圈`);
    await win(p);
    await toPoster(p);
    const go = await p.ev(textOf('w-next'));
    must(go === '整卷连起来听', `终曲之后的按钮是「${go}」`);
    // 解开以后录音就定住：重玩原来那关，终曲存好的解法照样成立
    await p.ev(`delete DW.store.data.solved[${q(coda.tape)}]`);
    await p.ev(`DW.store.solve(${q(coda.tape)},${q(finish(dirs('UULU')))})`);
    await p.ev('DW.open(DW.LEVELS.find(l=>l.tape),{card:false})');
    await p.until(ready('play'));
    must(String(await tapeNow()) === String(tape), '解开之后录音变了');
  });

// ---------- 退一步 ----------
for (const at of [1, 3, 5])
  test('undo', `第 ${at} 关`, { at }, async p => {
    const path = (await p.ev('DW.solve().path')).slice(0, -1).slice(0, 5);
    const snaps = [await p.ev(SNAP)];
    for (const u of path) {
      await play(p, [u]);
      snaps.push(await p.ev(SNAP));
    }
    for (let i = path.length - 1; i >= 0; i--) {
      await p.key('z');
      await p.until(`DW.S.t===${i}`, 2000);
      must((await p.ev(SNAP)) === snaps[i], `退到第 ${i} 步，局面和当时不一样`);
    }
    await play(p, path.slice(0, 3));
    const before = await p.ev(SNAP);
    await p.key('r');
    await p.until('DW.S.t===0', 2000);
    await p.key('z');
    await p.sleep(150);
    must((await p.ev(SNAP)) === before, '误按「从头来」以后退不回去');
  });

// ---------- 触屏 ----------
test('touch', '四个方向各滑一下', { at: 1, ...PHONE }, async p => {
  const swipes = [
    [0, -70],
    [70, 0],
    [0, 70],
    [-70, 0],
  ];
  for (const [d, [dx, dy]] of swipes.entries()) {
    await p.swipe(195, 300, dx, dy);
    await p.until(`DW.S.t===${d + 1}`, 4000);
    must((await p.ev('DW.S.hist.at(-1)')) === d, `滑 (${dx},${dy}) 走成了别的方向`);
    await p.sleep(90);
  }
});
test('touch', '两指点一下退一步', { at: 1, ...PHONE }, async p => {
  await play(p, [0]);
  await finger(p, 'touchStart', [150, 300]);
  await finger(p, 'touchStart', [150, 300], [250, 300]);
  await finger(p, 'touchEnd');
  await p.until('DW.S.t===0', 2000);
});
test('touch', '过关后点一下看海报', { at: 1, ...PHONE }, async p => {
  await win(p);
  await settled(p);
  await finger(p, 'touchStart', [195, 300]);
  await finger(p, 'touchEnd');
  await p.until(ready('win'));
});

// ---------- 提示 ----------
const hintButton = (p, name) =>
  p.ev(`[...document.querySelectorAll('#hint button')].find(b=>b.textContent.startsWith(${q(name)}))?.click()??''`);
test('hint', '由浅到深，走一步就收起来', { at: 2 }, async p => {
  await p.key('h');
  await p.until(shown('hint'), 1500);
  const seen = [await p.ev(textOf('hint-text'))];
  for (const b of ['再说明白点', '告诉我下一步']) {
    await hintButton(p, b);
    seen.push(await p.ev(textOf('hint-text')));
  }
  must(new Set(seen).size === 3, `三层提示有重复：${seen.join(' / ')}`);
  await play(p, [(await p.ev('DW.solve().path'))[0]]);
  must(!(await p.ev(shown('hint'))), '走了一步，提示还挡着');
});
test('hint', '看完演示回到原处，也可以先去下一关', { at: 2 }, async p => {
  await play(p, [(await p.ev('DW.solve().path'))[0]]);
  const before = await p.ev(SNAP);
  await p.key('h');
  await p.until(shown('hint'), 1500);
  for (const b of ['再说明白点', '告诉我下一步', '整段走给我看']) await hintButton(p, b);
  await p.until('DW.G.demo', 1500);
  await p.until(`!DW.G.demo&&!DW.G.busy&&${shown('hint')}`);
  must((await p.ev(SNAP)) === before, '看完演示，局面没还原');
  must(!(await p.ev('DW.store.data.solved.c2')), '看演示也算过关了');
  await hintButton(p, '先去下一关');
  await moved(p, 'c2');
});

test('hint', '看完演示，走法留在谱上：照着走就一步步对上，走岔了收起来，退回去又有', { at: 8 }, async p => {
  const path = await p.ev('DW.solve().path');
  const ahead = 'DW.ahead().length';
  must(!(await p.ev(ahead)), '还没演示就泄了底');
  await p.ev("window.most=0;new MutationObserver(()=>most=Math.max(most,parseInt(document.getElementById('p-count').textContent))).observe(document.getElementById('p-count'),{childList:true});1");
  await p.key('h');
  await p.until(shown('hint'), 1500);
  for (const b of ['再说明白点', '告诉我下一步', '整段走给我看']) await hintButton(p, b);
  await p.until('DW.G.demo', 1500);
  must(!(await p.ev(ahead)), '演示的时候谱上不该有两份');
  await p.until(`!DW.G.demo&&!DW.G.busy&&${shown('hint')}`);
  must((await p.ev('most')) === path.length, `演示时步数只数到 ${await p.ev('most')}`);
  must(parseInt(await p.ev(textOf('p-count'))) === 0, '看完演示，步数没有回到原处');
  must((await p.ev(ahead)) === path.length, '看完演示，谱上没留下走法');
  await play(p, [path[0]]);
  must((await p.ev(ahead)) === path.length - 1, '照着走了一步，剩下的没跟着往前');
  await play(p, [(path[1] + 1) % 4]);
  must(!(await p.ev(ahead)), '走岔了，原来的走法还写着');
  await p.key('z');
  await p.until('DW.S.t===1', 2000);
  must((await p.ev(ahead)) === path.length - 1, '退回去，走法没有回来');
  await p.key('r');
  await p.until('DW.S.t===0', 2000);
  must((await p.ev(ahead)) === path.length, '从头来，走法没有回来');
});
test('hint', '提示框开着按 Esc，先收提示框，再按一次才是菜单', { at: 2 }, async p => {
  await p.key('h');
  await p.until(shown('hint'), 1500);
  await p.key('Escape');
  await p.sleep(200);
  must(!(await p.ev(shown('hint'))), '提示框没收起来');
  must(!(await p.ev(shown('menu'))), '菜单跟着出来了');
  await p.key('Escape');
  await p.until(shown('menu'), 1500);
});
test('hint', '演示的时候底下那句话先收起来，看完再摆回去', { at: 3 }, async p => {
  await play(p, [0, 1]);
  await p.until(`${textOf('p-note')}.includes('踩着别走')`, 5000);
  await p.key('h');
  await p.until(shown('hint'), 1500);
  await p.ev(
    "window.said=[];new MutationObserver(()=>DW.G.demo&&said.push(document.getElementById('p-note').textContent)).observe(document.getElementById('p-note'),{childList:true});1",
  );
  for (let i = 0; i < 3 && !(await p.ev('DW.G.demo')); i++)
    await p.ev(
      "[...document.querySelectorAll('#hint button')].find(b=>/再说|下一步|整段/.test(b.textContent)&&!/走这一步/.test(b.textContent)).click()",
    );
  await p.until('DW.G.demo', 1500);
  await p.sleep(300);
  must((await p.ev(textOf('p-note'))) === '', '演示的时候，底下还说着演示之前的话');
  await p.until(`!DW.G.demo&&!DW.G.busy&&${shown('hint')}`);
  must(!(await p.ev('said.join("")')), `演示中途冒出来一句「${await p.ev('said.join(" ")')}」`);
  await hintButton(p, '知道了');
  await right(p, 'p-note', '踩着别走');
});

// ---------- 修过的毛病 ----------
test('fixed', '按重来时提示一并收起', { at: 2 }, async p => {
  await play(p, [(await p.ev('DW.solve().path'))[0]]);
  await p.key('h');
  await p.until(shown('hint'), 1500);
  await p.key('r');
  await p.until('DW.S.t===0', 2000);
  must(!(await p.ev(shown('hint'))), '重来以后提示还没收起');
});
test('fixed', '演示中途进海报墙再开一关还能走', { at: 2 }, async p => {
  await p.key('h');
  await p.until(shown('hint'), 1500);
  for (const b of ['再说明白点', '告诉我下一步', '整段走给我看']) await hintButton(p, b);
  await p.until('DW.G.demo', 1500);
  await p.key('Escape');
  await p.until(shown('menu'), 2000);
  await p.ev(tapOn('m-wall'));
  await p.until(ready('wall'));
  await p.ev('DW.open(DW.LEVELS[2],{card:false});1');
  await p.until(ready('play'));
  await p.key('ArrowUp');
  await p.until('DW.S.t===1', 1000);
});
for (const id of ['i3', 'i5', 'i6', 'r6', 'f1'])
  test('fixed', `${id} 第二层提示不说两格、圈不画在原地`, { at: id }, async p => {
    await p.key('h');
    await p.until(shown('hint'), 1500);
    await hintButton(p, '再说明白点');
    const text = await p.ev(textOf('hint-text'));
    must(!text.includes('两格'), `提示里还写着两格：${text}`);
    const same = await p.ev('DW.G.scene.ghost!==null&&DW.G.scene.ghost.every((g,i)=>g===DW.S.pos[i])');
    must(!same, '提示画的圈全在原地');
  });
test('fixed', '走到死路退回七步才脱困', { at: 'c6' }, async p => {
  await play(p, [2, 1, 1, 2, 0, 2, 3, 0, 2]);
  await p.until(shown('b-dead'), 4000);
  for (let i = 0; i < 6; i++) {
    await p.key('z');
    await p.sleep(1100);
    must(await p.ev(shown('b-dead')), `退第 ${i + 1} 步时死路提示就消失了`);
  }
  await p.key('z');
  await p.sleep(1100);
  must(!(await p.ev(shown('b-dead'))), '退第 7 步后死路提示还没消失');
});
test('fixed', '重来后退一步读屏说回到', { at: 3 }, async p => {
  await play(p, (await p.ev('DW.solve().path')).slice(0, 2));
  await p.key('r');
  await p.until('DW.S.t===0', 2000);
  await p.key('z');
  await p.until('DW.S.t===2', 2000);
  const live = await p.ev("document.getElementById('live').textContent");
  must(live.includes('回到'), `读屏写的是：${live}`);
});
const ONE_SAVE = '{"v":1,"solved":{"c1":{"n":3,"p":"RRL"}},"seen":{"title":1}}';
test('fixed', '清空存档点一次不真清', { before: `localStorage.setItem('duiwei.v1',${q(ONE_SAVE)})` }, async p => {
  await p.ev(tapOn('t-set'));
  await p.until(shown('menu'), 2000);
  await p.ev(tapOn('m-reset'));
  must((await p.ev('Object.keys(DW.store.data.solved).length')) === 1, '点一次就把存档清掉了');
  must((await p.ev(textOf('m-reset'))) === '再点一次清空', '按钮没提示再点一次');
});
test('fixed', '两个标签页不互相抹掉存档', { path: 'src/levels.js' }, async p => {
  await p.ev(
    `document.body.innerHTML='<iframe id=x src="../index.html"></iframe><iframe id=y src="../index.html"></iframe>'`,
  );
  await p.until(
    'frames[0]?.DW?.G.mode==="title"&&!frames[0].DW.G.busy&&frames[1]?.DW?.G.mode==="title"&&!frames[1].DW.G.busy',
  );
  await p.ev('frames[1].DW.store.solve("c1",[1,1,3]);frames[1].DW.store.solve("c2",[0,1,0,1,2]);1');
  await p.ev('frames[0].DW.store.keep("c1",[1]);1');
  const saved = await p.ev('Object.keys(JSON.parse(localStorage.getItem("duiwei.v1")).solved)');
  must(saved.includes('c1') && saved.includes('c2'), `存档少了关：${saved.join(',')}`);
  await p.ev('frames[1].DW.store.reset();1');
  await p.ev('frames[0].DW.store.keep("c1",[1]);1');
  const after = await p.ev('Object.keys(JSON.parse(localStorage.getItem("duiwei.v1")).solved)');
  must(after.length === 0, `清空后又被写回来了：${after.join(',')}`);
});
test('fixed', '整首曲子能点停止回海报墙', {}, async p => {
  await pretend(p, ['c1', 'c2']);
  await p.ev('DW.suite();1');
  await p.until(ready('suite'));
  must((await p.ev("document.getElementById('s-stop').offsetWidth")) > 0, '停止按钮看不见');
  await p.click('#s-stop');
  await p.until(ready('wall'));
});
test('fixed', '手机上整首曲子能点停止回海报墙', PHONE, async p => {
  await pretend(p, ['c1', 'c2']);
  await p.ev('DW.suite();1');
  await p.until(ready('suite'));
  const [x, y] = await p.ev(
    "(r=>[r.x+r.width/2,r.y+r.height/2])(document.getElementById('s-stop').getBoundingClientRect())",
  );
  await finger(p, 'touchStart', [x, y]);
  await finger(p, 'touchEnd');
  await p.until(ready('wall'));
});
test('fixed', '整首曲子演奏时 Tab 不落进棋盘工具栏', {}, async p => {
  await pretend(p, ['c1', 'c2']);
  await p.ev('DW.suite();1');
  await p.until(ready('suite'));
  for (let i = 0; i < 6; i++) {
    await p.key('Tab');
    must(!(await p.ev("!!document.activeElement?.closest('#desk')")), `第 ${i + 1} 次 Tab 落进了 #desk`);
  }
});
test('fixed', '终曲之后听整首曲子，中途停下再「返回」，回标题而不是回终曲', {}, async p => {
  await pretend(
    p,
    LEVELS.map(l => l.id),
  );
  await p.ev('DW.open(DW.LEVELS[2],{card:false})'); // 先从某一关去过海报墙，留下「来的那一关」
  await p.until(ready('play'));
  await p.ev('DW.wall();1');
  await p.until(ready('wall'));
  await p.ev('DW.open(DW.LEVELS.find(l=>l.tape),{card:false})');
  await p.until(ready('play'));
  await win(p);
  await toPoster(p);
  await p.ev(tapOn('w-next')); // 连起来听
  await p.until(ready('suite'));
  await p.sleep(400);
  await p.ev(tapOn('s-stop'));
  await p.until(ready('wall'));
  await p.sleep(400);
  await p.ev(tapOn('l-back'));
  await p.until('!DW.G.busy&&DW.G.mode!=="wall"');
  must((await p.ev('DW.G.mode')) === 'title', `返回到了 ${await p.ev('DW.G.mode')}`);
});
test('fixed', '从关里去海报墙再返回步数还在', { at: 3 }, async p => {
  await play(p, (await p.ev('DW.solve().path')).slice(0, 2));
  await p.key('Escape');
  await p.until(shown('menu'), 2000);
  await p.ev(tapOn('m-wall'));
  await p.until(ready('wall'));
  await p.ev(tapOn('l-back'));
  await p.until(ready('play'));
  must(await p.ev('DW.G.L.id==="c3"&&DW.S.t===2'), '回来后不是原关原步数');
});
async function doubleClick(p, sel) {
  const [x, y] = await p.ev(
    `(r=>[r.x+r.width/2,r.y+r.height/2])(document.querySelector(${q(sel)}).getBoundingClientRect())`,
  );
  for (const count of [1, 2]) {
    for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased'])
      await p.S('Input.dispatchMouseEvent', {
        type,
        x,
        y,
        button: type === 'mouseMoved' ? 'none' : 'left',
        clickCount: count,
      });
    if (count === 1) await p.sleep(60);
  }
}
test(
  'fixed',
  '减弱动画时连点两下不会点穿菜单',
  { at: 1, media: [{ name: 'prefers-reduced-motion', value: 'reduce' }] },
  async p => {
    await win(p);
    await toPoster(p);
    await p.sleep(400); // 新画面头 300 毫秒不认鼠标
    await doubleClick(p, '#w-next');
    await moved(p, 'c1');
    must(!(await p.ev(shown('menu'))), '连点把菜单点出来了');
  },
);
test('fixed', '过关演奏时按 Esc 声音跟着停', { at: 'c7' }, async p => {
  await win(p);
  await settled(p);
  await p.until('DW.audio.playing', 3000);
  await p.key('Escape');
  await p.until(ready('win'));
  must(!(await p.ev('DW.audio.playing')), '进了海报页声音还没停');
});
test('fixed', '三指触摸不算退步', { at: 1, ...PHONE }, async p => {
  await play(p, [0]);
  await finger(p, 'touchStart', [100, 300]);
  await finger(p, 'touchStart', [100, 300], [200, 300]);
  await finger(p, 'touchStart', [100, 300], [200, 300], [300, 300]);
  await finger(p, 'touchCancel');
  await p.sleep(300);
  must((await p.ev('DW.S.t')) === 1, '三指触摸把步数退掉了');
});
test('fixed', '章名卡印完后认任意字母键', {}, async p => {
  await p.ev('DW.open(DW.LEVELS[1]);1');
  await p.until(ready('card'));
  await p.key('ArrowUp'); // 上一关没收住的手
  await p.sleep(300);
  must((await p.ev('DW.G.mode')) === 'card', '一翻开就按的方向键不该算');
  await p.key('j');
  await p.until(ready('play'));
});
test('fixed', '章名卡印完后认鼠标点画面', {}, async p => {
  await p.ev('DW.open(DW.LEVELS[1]);1');
  await p.until(ready('card'));
  await p.sleep(1000);
  await p.click(640, 700);
  await p.until(ready('play'));
});
test('fixed', '键盘存音频后焦点还在按钮上', { at: 1 }, async p => {
  await pretend(p, EARLY);
  await win(p);
  await toPoster(p);
  await p.ev("document.getElementById('w-wav').focus();1");
  await p.key('Enter');
  await p.until(`${textOf('w-wav')}==='正在录…'`, 3000);
  await p.until(`${textOf('w-wav')}==='存成音频'`, 10000);
  must((await p.ev('document.activeElement.id')) === 'w-wav', '存完音频焦点跑了');
});
for (const [w, h] of [
  [667, 325],
  [683, 325],
  [800, 304],
  [844, 340],
])
  for (const id of ['r5', 'f6', 'f7'])
    test('fixed', `${w}×${h} ${id} 规则条不压住棋子`, { at: id, w, h, dpr: 2, mobile: true }, async p => {
      const hit = await p.ev(`(()=>{
        const s=document.querySelector('.slug').getBoundingClientRect();
        for(const i of DW.S.pos){
          const {x,y}=DW.C.cells[i];
          const pts=[[-0.45,-0.45],[0.45,-0.45],[-0.45,0.45],[0.45,0.45]].map(([dx,dy])=>DW.G.cam.project(x+dx,y+dy));
          const l=Math.min(...pts.map(p=>p[0])),r=Math.max(...pts.map(p=>p[0]));
          const t=Math.min(...pts.map(p=>p[1])),b=Math.max(...pts.map(p=>p[1]));
          if(Math.min(r,s.right)>Math.max(l,s.left)&&Math.min(b,s.bottom)>Math.max(t,s.top))return true;
        }
        return false;
      })()`);
      must(!hit, '规则条压住了棋子');
    });
for (const [w, h] of [
  [375, 553],
  [390, 664],
  [667, 325],
])
  for (const id of ['r3', 'f1', 'c2'])
    test('fixed', `${w}×${h} ${id} 提示框不压住画圈的格子`, { at: id, w, h, dpr: 2, mobile: true }, async p => {
      await p.key('h');
      await p.until(shown('hint'), 1500);
      await hintButton(p, '再说明白点');
      await p.sleep(500);
      const hit = await p.ev(`(()=>{
        const g=DW.G.scene.ghost;
        if(!g)return false;
        const h=document.getElementById('hint').getBoundingClientRect();
        return g.some(i=>{
          const {x,y}=DW.C.cells[i];
          const [X,Y]=DW.G.cam.project(x,y);
          return X>=h.left&&X<=h.right&&Y>=h.top&&Y<=h.bottom;
        });
      })()`);
      must(!hit, '提示框压住了画圈的格子');
    });

test('fixed', '连点两下「退几步」不多退', { at: 'c6' }, async p => {
  await play(p, [2, 1, 1, 2, 0, 2, 3, 0, 2]);
  await p.until(shown('b-dead'), 4000);
  const to = 9 - (await p.ev(textOf('b-dead'))).match(/\d+/)[0];
  await doubleClick(p, '#b-dead');
  await p.until(`DW.S.t<=${to}`, 4000);
  await p.sleep(500);
  must((await p.ev('DW.S.t')) === to, `该停在第 ${to} 步`);
});
test('fixed', '提示按钮连点两下只算一下', { at: 2 }, async p => {
  await p.key('h');
  await p.until(shown('hint'), 1500);
  await p.sleep(450);
  await doubleClick(p, '#hint-row button');
  await p.sleep(200);
  const now = await p.ev("document.querySelector('#hint-row button').textContent");
  must(now === '告诉我下一步', `点过了头，按钮已经是「${now}」`);
  await p.sleep(450);
  await hintButton(p, '告诉我下一步');
  await p.sleep(450);
  await doubleClick(p, '#hint-row button:nth-child(2)');
  await p.until('DW.G.demo', 1500);
  await p.sleep(900);
  must(await p.ev('DW.G.demo'), '第二下把演示按停了');
});
test('fixed', '再听一遍，谱上的线走完就收', { at: 1 }, async p => {
  await win(p);
  await toPoster(p);
  await p.ev(`(()=>{const e=document.getElementById('w-head');let was=0;window.back=0;
    (function look(){const x=e.hidden?null:parseFloat(e.style.left);if(x!==null){if(x<was-1)window.back++;was=x}requestAnimationFrame(look)})()})()`);
  await p.ev(tapOn('w-play'));
  await p.until(`DW.audio.playing&&${shown('w-head')}`, 4000);
  await p.until('!DW.audio.playing', 30000);
  const back = await p.ev('window.back');
  must(back === 2, `一共三遍，该从头走两回，实际 ${back} 回`);
});
test('fixed', '上一张海报的线不带到下一张', { at: 1 }, async p => {
  await win(p);
  await toPoster(p);
  await p.ev(tapOn('w-play'));
  await p.until(`DW.audio.playing&&${shown('w-head')}`, 4000);
  await p.key('Enter');
  await moved(p, 'c1');
  await win(p);
  await p.until('DW.G.mode==="win"', 40000); // 让它演完，最后一个音还没收
  for (let i = 0; i < 12; i++) {
    must(!(await p.ev(shown('w-head'))), '没点「再听一遍」，线却在走');
    await p.sleep(80);
  }
});
test('fixed', '按住回车不放，不会一路按下去', { at: 1 }, async p => {
  await win(p);
  await settled(p);
  const hold = autoRepeat =>
    p.S('Input.dispatchKeyEvent', {
      type: 'keyDown',
      key: 'Enter',
      code: 'Enter',
      windowsVirtualKeyCode: 13,
      text: '\r',
      autoRepeat,
    });
  await hold(false);
  await p.until(ready('win'));
  for (let i = 0; i < 12; i++) {
    await hold(true);
    await p.sleep(60);
  }
  must(await p.ev(ready('win')), '海报还没看清就被按去了下一关');
});
test('fixed', '连按两下 Esc 只退一层', { at: 3 }, async p => {
  await pretend(p, ['c1', 'c2']);
  const twice = async () => {
    await p.key('Escape');
    await p.sleep(60);
    await p.key('Escape');
  };
  await p.key('Escape');
  await p.until(shown('menu'), 2000);
  await p.ev(tapOn('m-wall'));
  await p.until(ready('wall'));
  await p.ev(PLAYALL);
  await p.until(ready('suite'));
  await twice();
  await p.until(ready('wall'));
  await p.sleep(400);
  must((await p.ev('DW.G.mode')) === 'wall', '从整首曲子一口气退过了海报墙');
  await twice();
  await p.until(ready('play'));
  await p.sleep(200);
  must(!(await p.ev(shown('menu'))), '回到关里又把菜单按出来了');
});
test('fixed', '整首曲子刚开就走，不会在别处响起来', {}, async p => {
  await pretend(p, ['c1', 'c2']);
  await p.ev(tapOn('t-wall'));
  await p.until(ready('wall'));
  await p.ev(PLAYALL);
  await p.until(ready('suite'));
  await p.sleep(420); // 纸印完了，还差一口气就开演
  const began = await p.ev('!!DW.U.clock'); // 机器忙的时候，这口气可能已经过去了
  await p.key('Escape');
  await p.until(ready('wall'));
  await p.sleep(1500);
  must(!(await p.ev('DW.audio.playing')), '人已经走了，曲子还在放');
  must(began || !(await p.ev('!!DW.U.clock')), '人已经走了，曲子才开演');
});
for (const [w, h] of [
  [320, 568],
  [667, 325],
  [1280, 800],
])
  test('fixed', `${w}×${h} 谢幕那一栏不盖海报，回来的地方也对`, { w, h, dpr: 1, mobile: w < 700 }, async p => {
    await pretend(
      p,
      LEVELS.slice(0, 12).map(l => l.id),
    );
    for (const [go, back, to] of [
      [PLAYALL, '回海报墙', 'wall'],
      ['DW.suite();1', '回标题', 'title'],
    ]) {
      if (to === 'wall') {
        await p.ev(tapOn('t-wall'));
        await p.until(ready('wall'));
      } else {
        await p.ev('DW.title();1');
        await p.until(ready('title'));
      }
      await p.ev(go);
      await p.until(`${ready('suite')}&&DW.U.clock`);
      await p.key('Enter');
      await p.until(shown('s-coda'), 3000);
      await p.sleep(300);
      const gap = await p.ev(
        `document.getElementById('s-coda').getBoundingClientRect().top-Math.max(...[...document.querySelectorAll('#s-hang i')].map(e=>e.getBoundingClientRect().bottom))`,
      );
      must(gap >= 0, `海报被盖住 ${-gap} 像素`);
      must((await p.ev(textOf('s-title'))) === back, `按钮该写「${back}」`);
      must((await p.ev(shown('s-next'))) === (to === 'title'), '从海报墙来听的，不该催着往下玩；听完终曲的，要能接着玩');
      await p.ev(tapOn('s-title'));
      await p.until(ready(to));
    }
  });
test('fixed', '整卷听完，直接接着玩没解开的那一关', {}, async p => {
  await pretend(
    p,
    LEVELS.slice(0, 12).map(l => l.id),
  );
  await p.ev('DW.suite();1');
  await p.until(`${ready('suite')}&&DW.U.clock`);
  await p.key('Enter');
  await p.until(shown('s-coda'), 3000);
  must((await p.ev(textOf('s-next'))) === '接着玩「倒影」', `按钮写的是「${await p.ev(textOf('s-next'))}」`);
  await p.until("document.activeElement?.id==='s-next'", 2000);
  await p.key('Enter');
  await p.until(`${ready('play')}&&DW.G.L.id==='i6'`);
});
test('fixed', '两根手指捏合不算退一步', { at: 1, ...PHONE }, async p => {
  await play(p, [0]);
  await finger(p, 'touchStart', [150, 300], [250, 300]);
  await finger(p, 'touchMove', [105, 300], [295, 300]);
  await finger(p, 'touchEnd');
  await p.sleep(300);
  must((await p.ev('DW.S.t')) === 1, '捏一下就退了一步');
});
test('fixed', '拇指搁在屏幕上也滑得动', { at: 1, ...PHONE }, async p => {
  await finger(p, 'touchStart', [14, 480]);
  await p.sleep(650);
  await finger(p, 'touchStart', [14, 480], [180, 300]);
  await finger(p, 'touchMove', [14, 480], [215, 300]);
  await finger(p, 'touchMove', [14, 480], [250, 300]);
  await p.until('DW.S.t===1', 2000);
  await finger(p, 'touchEnd');
  await p.sleep(300);
  must((await p.ev('DW.S.hist.join()')) === '1', '该往右走一步，而且抬手不算退');
});
test('fixed', '从谱带上起手也能滑', { at: 1, ...PHONE }, async p => {
  await p.swipe(195, 700, 70, 0);
  await p.until('DW.S.t===1', 2000);
});
test('fixed', '没开的关，点了说清楚先做什么', {}, async p => {
  await pretend(p, ['c1']);
  await p.ev(tapOn('t-wall'));
  await p.until(ready('wall'));
  await p.sleep(350);
  for (const [where, want] of [
    ['.vol:nth-child(1) .ch:nth-of-type(2) button', '先在「卡农」里再解开 3 关'],
    ['.vol:nth-child(1) .ch:nth-of-type(4) button', '先在「卡农」里再解开 3 关'],
    ['.vol:nth-child(2) .ch button', '先在「卡农」里再解开 3 关'],
    ['.last', '这一卷各章的「音叉」和「送行」都解开才开'],
  ]) {
    await p.ev(`document.querySelector('#l-grid ${where}').click()`);
    const said = await p.ev(textOf('toast'));
    must((await p.ev(shown('toast'))) && said === want, `点 ${where} 说的是「${said}」`);
  }
  await p.sleep(300);
  must(await p.ev(ready('wall')), '没开的关也进去了');
});
for (const [w, h] of [
  [568, 320],
  [640, 300],
  [667, 325],
  [844, 390],
])
  for (const [id, least] of [
    ['c3', 54], // 头三关给字条多留了一行，格子小一点
    ['c7', 36],
    ['i7', 60],
    ['f3', 36],
    ['f7', 36],
  ])
    test(
      'fixed',
      `${w}×${h} ${id} 横着拿手机，棋盘够大，话不盖棋盘`,
      { at: id, w, h, dpr: 2, mobile: true },
      async p => {
        const look = async what => {
          await p.sleep(400);
          const [cell, over] = await p.ev(`(()=>{
          const c=DW.G.cam,Q=DW.C.cells.map(({x,y})=>[...c.project(x-.45,y-.45,.4),...c.project(x+.45,y+.45,0)]);
          return [c.project(1,0,0)[0]-c.project(0,0,0)[0],['slug','p-note','b-dead'].filter(id=>{
            const e=document.getElementById(id);if(!e.offsetWidth)return false;
            const r=e.getBoundingClientRect();return Q.some(q=>q[2]>r.left&&q[0]<r.right&&q[3]>r.top&&q[1]<r.bottom)})]})()`);
          must(cell >= least, `${what}：一格只有 ${cell.toFixed(1)} 像素`);
          must(!over.length, `${what}：${over} 压住了棋盘`);
        };
        await look('平时');
        await p.ev(`(()=>{const e=document.getElementById('p-note');e.textContent=DW.G.L.id==='c3'?'桥通了。踩着别走，照方框里的箭头滑，它就从桥上过来。':'桥等大家走完这一拍才变，下一拍就能过。';e.classList.add('now');
        const b=document.getElementById('b-dead');b.textContent='这里走不通了，退 12 步';b.hidden=false;dispatchEvent(new Event('resize'))})()`);
        await look('两句话都在');
      },
    );
// 每一关在最挤的几种屏幕上：格子够大，关名、规则、字条、「退几步」都不盖棋盘，棋盘不出画面、不压谱带
const CROWD = `(()=>{
  const c=DW.G.cam,Q=DW.C.cells.map(({x,y})=>[...c.project(x-.45,y-.45,.4),...c.project(x+.45,y+.45,0)]);
  const cell=c.project(1,0,0)[0]-c.project(0,0,0)[0],band=document.getElementById('band').getBoundingClientRect(),bad=[];
  for(const id of ['slug','p-note','b-dead']){const e=document.getElementById(id);if(!e.offsetWidth)continue;const r=e.getBoundingClientRect();
    if(r.left<0||r.right>innerWidth||r.top<0)bad.push(id+' 出了画面');
    if(Q.some(q=>q[2]>r.left&&q[0]<r.right&&q[3]>r.top&&q[1]<r.bottom))bad.push(id+' 压着棋盘')}
  if(Q.some(q=>q[0]<0||q[2]>innerWidth||q[1]<0))bad.push('棋盘出了画面');
  if(band.width>innerWidth*.9&&Q.some(q=>q[3]>band.top+1))bad.push('棋盘压着谱带');
  return [cell,bad]})()`;
for (const [w, h, least] of [
  [568, 320, 34],
  [667, 325, 34],
  [844, 390, 40],
  [320, 568, 34],
  [375, 553, 34],
  [390, 844, 44],
])
  for (let i = 0; i < LEVELS.length; i += 18)
    test('crowd', `${w}×${h} 第 ${i + 1} 到 ${i + 18} 关都摆得开`, { at: 1, w, h, dpr: 2, mobile: true }, async p => {
      const wrong = [];
      for (const { id } of LEVELS.slice(i, i + 18)) {
        await p.ev(`DW.G.mode='x';DW.show(${q(id)});1`);
        await p.until(`${ready('play')}&&DW.G.L.id===${q(id)}`);
        const look = async what => {
          await p.sleep(60);
          const [cell, bad] = await p.ev(CROWD);
          if (cell < least) wrong.push(`${id} ${what}一格只有 ${cell.toFixed(1)} 像素`);
          for (const t of bad) wrong.push(`${id} ${what}${t}`);
        };
        await look('');
        await p.ev(`(()=>{const e=document.getElementById('p-note');if(!e.offsetWidth){e.textContent='桥等大家走完这一拍才变，下一拍就能过。';e.classList.add('now')}
          const b=document.getElementById('b-dead');b.textContent='这里走不通了，退 12 步';b.hidden=false;dispatchEvent(new Event('resize'))})()`);
        await look('两句话都在的时候');
        await p.ev("document.getElementById('b-dead').hidden=true;1");
      }
      must(!wrong.length, `${wrong.length} 处：${wrong.slice(0, 6).join('；')}`);
    });
test('fixed', '海报墙：点卷名翻到那一卷，每一卷都能单独连起来听', { w: 900, h: 700 }, async p => {
  await pretend(p, VOLUMES.flatMap((_, i) => inVolume(i).slice(0, 2).map(l => l.id)));
  await p.ev(tapOn('t-wall'));
  await p.until(ready('wall'));
  must((await p.ev(textOf('l-sum'))) === `6 / ${LEVELS.length}`, `上头写的是 ${await p.ev(textOf('l-sum'))}`);
  for (const i of [2, 1, 0]) {
    await p.ev(`document.querySelectorAll('#l-vols button')[${i}].click()`);
    await p.sleep(700);
    const at = await p.ev("[...document.querySelectorAll('#l-vols button')].findIndex(b=>b.getAttribute('aria-current')==='true')");
    must(at === i, `点第 ${i + 1} 卷，亮着的是第 ${at + 1} 卷`);
    const top = await p.ev(`document.querySelectorAll('#l-grid .vol')[${i}].getBoundingClientRect().top`);
    must(top > 0 && top < 300, `第 ${i + 1} 卷没翻到眼前：${top}`);
  }
  for (const i of [0, 1, 2]) {
    await p.sleep(350);
    await p.ev(`document.querySelectorAll('#l-grid .vol')[${i}].querySelector('.all').click()`);
    await p.until(ready('suite'));
    const n = await p.ev("document.querySelectorAll('#s-hang i').length");
    must(n === 2, `第 ${i + 1} 卷解了两关，挂出来 ${n} 张`);
    await p.key('Escape');
    await p.until(ready('wall'));
  }
  await p.sleep(400);
  await p.click('#l-vols button:nth-child(2)');
  await p.click('#l-back');
  await p.until(ready('title'), 3000); // 点完卷名马上点「返回」，也得算
});
test('fixed', '海报墙：听完一卷回来，焦点在刚按的「连起来听」上；在卷名上连按两下回车，不会打开第一关', { w: 1280, h: 800 }, async p => {
  await pretend(p, VOLUMES.flatMap((_, i) => inVolume(i).slice(0, 2).map(l => l.id)));
  await p.ev(tapOn('t-wall'));
  await p.until(ready('wall'));
  const seen = "(()=>{const e=document.activeElement,r=e.getBoundingClientRect();return [e.textContent,r.top>=0&&r.bottom<=innerHeight]})()";
  await p.sleep(400);
  await p.ev("document.querySelector('#l-grid li button').click()"); // 先看过第 1 关的海报
  await p.until(ready('win'));
  await p.key('Escape');
  await p.until(ready('wall'));
  await p.sleep(400);
  await p.ev("document.querySelectorAll('#l-vols button')[2].focus();1");
  await p.key('Enter');
  await p.sleep(120);
  await p.key('Enter');
  await p.sleep(900);
  must((await p.ev('DW.G.mode')) === 'wall', '连按两下回车，第一关被打开了');
  await p.ev("document.querySelectorAll('#l-grid .all')[2].focus();1");
  await p.key('Enter');
  await p.until(ready('suite'));
  await p.sleep(500);
  await p.key('Escape');
  await p.until(ready('wall'));
  await p.sleep(200);
  must(String(await p.ev(seen)) === '连起来听,true', `焦点在「${await p.ev(seen)}」`);
});
test('fixed', '只用键盘：上下键翻得动长纸，Tab 从刚跳到的那一卷接着走，看完海报焦点还在原处', { w: 1280, h: 800 }, async p => {
  await pretend(p, LEVELS.filter(l => !l.tape).slice(0, 70).map(l => l.id));
  await p.ev(tapOn('t-wall'));
  await p.until(ready('wall'));
  const top = "document.getElementById('wall').scrollTop";
  await p.ev(`document.getElementById('wall').scrollTop=0;1`);
  for (let i = 0; i < 3; i++) await p.key('ArrowDown');
  const down = await p.ev(top);
  must(down >= 300, `墙上按三下「下」，只翻了 ${down}`);
  await p.key('ArrowUp');
  must((await p.ev(top)) < down, '按「上」没翻回来');
  // 跳到第二卷，再按 Tab，不能弹回最上面
  await p.ev("document.querySelectorAll('#l-vols button')[1].focus();1");
  await p.key('Enter');
  await p.sleep(800);
  const at = await p.ev(top);
  await p.key('Tab');
  await p.sleep(300);
  must(at > 500 && Math.abs((await p.ev(top)) - at) < 400, `跳到第二卷是 ${at}，按 Tab 以后 ${await p.ev(top)}`);
  const id = await p.ev("document.activeElement.closest('.vol')===document.querySelectorAll('#l-grid .vol')[1]");
  must(id, '焦点没跟到第二卷');
  // 点开一张海报再回来，焦点还在那一张上
  const name = await p.ev("document.activeElement.getAttribute('aria-label')");
  await p.key('Enter');
  await p.until(ready('win'));
  await p.key('Escape');
  await p.until(ready('wall'));
  must((await p.ev("document.activeElement.getAttribute('aria-label')")) === name, `回来以后焦点在「${await p.ev("document.activeElement.getAttribute('aria-label')||document.activeElement.textContent")}」`);
  // 「怎么玩」
  await p.key('Escape');
  await p.until(ready('title'));
  await p.sleep(400);
  await p.size(900, 460);
  await p.ev(tapOn('t-help'));
  await p.until(shown('help'), 2000);
  await p.sleep(450);
  for (let i = 0; i < 2; i++) await p.key('ArrowDown');
  must((await p.ev("document.querySelector('#help .book').scrollTop")) >= 200, '「怎么玩」按「下」翻不动');
});
test('fixed', '头一次来就勾上「打开全部关卡」，标题上当场有海报墙，刷新还在', { fresh: true }, async p => {
  must(!(await p.ev(shown('t-wall'))), '头一次来，标题上不该有海报墙');
  await p.ev(tapOn('t-set'));
  await p.until(shown('menu'), 2000);
  await p.ev(tapOn('o-all'));
  must(await p.ev(shown('t-wall')), '勾上了，标题上还是没有海报墙');
  await p.ev(tapOn('o-all'));
  must(!(await p.ev(shown('t-wall'))), '勾掉以后海报墙还摆着');
  await p.ev(tapOn('o-all'));
  await p.S('Page.reload');
  await p.sleep(200);
  await p.until(ready('title'));
  must(await p.ev(shown('t-wall')), '刷新以后海报墙没了');
});
test('fixed', '一个标签页改了设置，另一页走一步不会盖回去', { path: 'src/levels.js' }, async p => {
  await p.ev(`document.body.innerHTML='<iframe id=x src="../index.html?level=c5"></iframe><iframe id=y src="../index.html"></iframe>'`);
  await p.until('frames[0]?.DW?.G.mode==="play"&&!frames[0].DW.G.busy&&frames[1]?.DW?.G.mode==="title"&&!frames[1].DW.G.busy');
  await p.ev(`(()=>{const d=frames[1].document,m=d.getElementById('o-music'),a=d.getElementById('o-all');m.value=0;m.dispatchEvent(new Event('input',{bubbles:true}));a.click()})()`);
  const saved = async () => (await p.ev('JSON.parse(localStorage.getItem("duiwei.v1")).opts')) ?? {};
  must((await saved()).music === 0 && (await saved()).all === true, `没存下来：${q(await saved())}`);
  await p.ev('frames[0].DW.store.keep("c5",[0]);1');
  must((await saved()).music === 0 && (await saved()).all === true, `被另一页盖回去了：${q(await saved())}`);
});
// 底下那条谱带画了什么：每重画一遍，数一数虚线圈有几个、写了哪些字
const INKED = `(()=>{const P=CanvasRenderingContext2D.prototype,d=P.setLineDash,c=P.clearRect,t=P.fillText;window.inked=[];
  P.clearRect=function(...a){if(this.canvas.id==='strip')window.inked.push({dash:0,text:[]});return c.apply(this,a)};
  P.setLineDash=function(l){if(this.canvas.id==='strip'&&l.length&&window.inked.length)window.inked.at(-1).dash++;return d.call(this,l)};
  P.fillText=function(...a){if(this.canvas.id==='strip'&&window.inked.length)window.inked.at(-1).text.push(a[0]);return t.apply(this,a)}})();`;
test('fixed', '站在休止格上：谱带不给回声留空位；撞墙也不说「回声照样会学」', { at: 'p1', before: INKED }, async p => {
  await play(p, [2]);
  await p.sleep(700);
  const n = await p.ev('window.inked.at(-1).dash');
  must(n === 1, `虚线空位该只有你自己那一个，画了 ${n} 个`);
  await play(p, [3]);
  await p.sleep(500);
  must(!/照样会学/.test(await p.ev(textOf('p-note'))), `说的是「${await p.ev(textOf('p-note'))}」`);
});
test('fixed', '听得见的那一下撞墙，照常说「回声照样会学」', { at: 'c5', before: INKED }, async p => {
  await play(p, [0, 0]);
  await p.sleep(500);
  must(/照样会学/.test(await p.ev(textOf('p-note'))), `说的是「${await p.ev(textOf('p-note'))}」`);
  must((await p.ev('window.inked.at(-1).dash')) === 2, '两边都该有一个虚线空位');
});
test('fixed', '横屏手机上的终曲，「下一拍」没地方写就不写', { at: 'end', w: 844, h: 390, dpr: 2, mobile: true, before: INKED }, async p => {
  await p.sleep(500);
  must(!(await p.ev("window.inked.some(q=>q.text.includes('下一拍'))")), '字压在圆圈上了');
  await p.size(390, 844);
  await p.sleep(700);
  must(await p.ev("window.inked.at(-1).text.includes('下一拍')"), '竖过来有地方，又不写了');
});
test('fixed', '连播时点一下画面先问一句，再点一下就直接印完；双击不算', { w: 390, h: 844, mobile: true }, async p => {
  await pretend(p, inVolume(0).slice(0, 6).map(l => l.id));
  await p.ev('DW.suite();1');
  await p.until(`${ready('suite')}&&DW.U.clock`);
  const coda = "!document.getElementById('s-coda').hidden";
  const tap = async () => (await finger(p, 'touchStart', [195, 300]), await finger(p, 'touchEnd'), await p.sleep(80));
  await tap();
  must(/再点一下/.test(await p.ev(textOf('toast'))), `点了一下，说的是「${await p.ev(textOf('toast'))}」`);
  await tap();
  must(!(await p.ev(coda)), '手快点两下就把曲子按没了');
  await p.sleep(450);
  await tap();
  await p.until(coda, 3000);
  const cells = "[...document.querySelectorAll('#s-hang i')].filter(e=>e.children.length).length";
  await p.until(`${cells}===6`, 5000);
});
test('fixed', '窗口拉大，海报墙按新的大小重印', { w: 700, h: 560 }, async p => {
  await pretend(p, ['c1', 'c2']);
  await p.ev(tapOn('t-wall'));
  await p.until(ready('wall'));
  const wide = "document.querySelector('#l-grid li canvas')?.width??0";
  await p.until(wide, 5000);
  await p.sleep(500);
  const before = await p.ev(wide);
  await p.size(1900, 1000);
  await p.until(`${wide}>${before * 1.3}`, 5000);
});
test('fixed', '海报墙：窗口变窄变宽、看完海报再回来，都还停在原来那几张', { w: 1000, h: 760 }, async p => {
  await pretend(p, LEVELS.filter(l => !l.tape).map(l => l.id));
  await p.ev(tapOn('t-wall'));
  await p.until(ready('wall'));
  // 屏幕上三分之一处那一张是谁、上头标着第几卷
  const see = () =>
    p.ev(`(()=>{const d=document,mid=b=>{const r=b.getBoundingClientRect();return Math.abs((r.top+r.bottom)/2-innerHeight*0.35)};
      const b=[...d.querySelectorAll('#l-grid .ch li button')].reduce((a,b)=>mid(b)<mid(a)-1?b:a);
      return{t:b.textContent.trim(),vol:[...d.querySelectorAll('#l-vols button')].findIndex(b=>b.getAttribute('aria-current')==='true')}})()`);
  const where = t => p.ev(`(()=>{const r=[...document.querySelectorAll('#l-grid .ch li button')].find(b=>b.textContent.trim()===${q(t)}).getBoundingClientRect();return[r.top,r.bottom,innerHeight]})()`);
  for (const vol of [1, 2]) {
    await p.ev(`document.querySelectorAll('#l-vols button')[${vol}].click()`);
    await p.sleep(900);
    const a = await see();
    for (const [w, h] of [[420, 760], [1000, 760]]) {
      await p.size(w, h);
      await p.sleep(400);
      const [top, bottom, H] = await where(a.t);
      must(top > 0 && bottom < H, `第 ${vol + 1} 卷翻到「${a.t}」，窗口变成 ${w} 宽以后它在 ${Math.round(top)}～${Math.round(bottom)}，看不全了`);
      must((await see()).vol === vol, `窗口变成 ${w} 宽，卷名标成了第 ${(await see()).vol + 1} 卷`);
    }
    // 窗口没变，光是重排一次，正翻着的不能被拽回去
    const pulled = await p.ev(`(async()=>{const w=document.getElementById('wall'),d=Object.getOwnPropertyDescriptor(Element.prototype,'scrollTop');let n=0;
      Object.defineProperty(w,'scrollTop',{configurable:true,get:()=>d.get.call(w),set(v){n++;d.set.call(w,v)}});
      dispatchEvent(new Event('resize'));await new Promise(r=>setTimeout(r,300));delete w.scrollTop;return n})()`);
    must(!pulled, '窗口没变，重排的时候也去动了翻到哪儿');
    // 点开屏幕最底下的一张，看的时候窗口变窄，再回墙上
    const b = { t: await p.ev("[...document.querySelectorAll('#l-grid .ch li button')].filter(b=>b.getBoundingClientRect().bottom<innerHeight).at(-1).textContent.trim()") };
    await p.ev(`[...document.querySelectorAll('#l-grid .ch li button')].find(b=>b.textContent.trim()===${q(b.t)}).click()`);
    await p.until(ready('win'));
    await p.size(420, 760);
    await p.sleep(300);
    await p.ev(tapOn('w-wall'));
    await p.until(ready('wall'));
    await p.sleep(300);
    const [top, bottom, H] = await where(b.t);
    must(bottom > 0 && top < H, `看完「${b.t}」回来，它在 ${Math.round(top)}，看不见了`);
    await p.size(1000, 760);
    await p.sleep(300);
  }
});
test('fixed', '显卡重置以后海报也重印', { at: 1 }, async p => {
  const lose = async what => {
    const list = `[...document.querySelectorAll('${what} canvas')]`;
    await p.until(`${list}.length`, 5000);
    await p.sleep(900);
    await p.ev(`${list}.forEach(c=>c.old=1);(()=>{const x=document.getElementById('gl').getContext('webgl2').getExtension('WEBGL_lose_context');
      x.loseContext();setTimeout(()=>x.restoreContext(),200)})()`);
    await p.until(`${list}.length&&!${list}.some(c=>c.old)`, 5000);
  };
  await win(p);
  await toPoster(p);
  await lose('#w-sheet');
  await p.ev('DW.wall();1');
  await p.until(ready('wall'));
  await lose('#l-grid');
});
test('fixed', '重来、退回来，踏板的持续音跟着变', { at: 'c5' }, async p => {
  await p.ev('(()=>{const f=DW.audio.pedal;DW.audio.pedal=(...a)=>{window.hum=a[0];return f(...a)}})()');
  for (const u of await p.ev('DW.solve().path')) {
    await play(p, [u]);
    if (await p.ev('window.hum')) break;
  }
  must(await p.ev('window.hum'), '这一关没踩到踏板，换一关来测');
  await p.key('r');
  await p.until('DW.S.t===0', 2000);
  must(!(await p.ev('window.hum')), '从头来了，音还在响');
  await p.key('z');
  await p.until('DW.S.t>0', 2000);
  must(await p.ev('window.hum'), '退回到踏板上，音没回来');
});

// ---------- 乱按乱点 ----------
async function clicks(p, sel, n, gap = 120) {
  const [x, y] = await p.ev(
    `(r=>[r.x+r.width/2,r.y+r.height/2])(document.querySelector(${q(sel)}).getBoundingClientRect())`,
  );
  for (let i = 1; i <= n; i++) {
    for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased'])
      await p.S('Input.dispatchMouseEvent', {
        type,
        x,
        y,
        button: type === 'mouseMoved' ? 'none' : 'left',
        clickCount: i,
      });
    if (i < n) await p.sleep(gap);
  }
}
async function taps(p, sel, n, gap = 120) {
  const [x, y] = await p.ev(
    `(r=>[r.x+r.width/2,r.y+r.height/2])(document.querySelector(${q(sel)}).getBoundingClientRect())`,
  );
  for (let i = 1; i <= n; i++) {
    await finger(p, 'touchStart', [x, y]);
    await p.sleep(30);
    await finger(p, 'touchEnd');
    if (i < n) await p.sleep(gap);
  }
}
for (const [n, gap] of [
  [3, 120],
  [9, 160],
  [6, 430],
])
  test(
    'taps',
    `标题上隔 ${gap} 毫秒连点 ${n} 下「设置」，存档还在`,
    { w: 1366, h: 768, before: `localStorage.setItem('duiwei.v1',${q(ONE_SAVE)})` },
    async p => {
      await p.sleep(400);
      await clicks(p, '#t-set', n, gap);
      await p.sleep(300);
      must((await p.ev('Object.keys(DW.store.data.solved).length')) === 1, `点了 ${n} 下，存档没了`);
      must(gap > 400 || (await p.ev(shown('menu'))), '菜单没开着'); // 点得慢，会点在灰底上，开开合合都正常
    },
  );
test('taps', '点弹窗外面的灰底就收起来，点纸上不收', {}, async p => {
  for (const [open, id] of [
    ['t-set', 'menu'],
    ['t-help', 'help'],
  ]) {
    await p.ev(tapOn(open));
    await p.until(shown(id), 2000);
    await p.sleep(450);
    const [x, y] = await p.ev(`(r=>[r.left+8,r.top+8])(document.querySelector('#${id}>*').getBoundingClientRect())`);
    await p.click(x, y);
    await p.sleep(100);
    must(await p.ev(shown(id)), `点在 ${id} 的纸上，也收起来了`);
    await p.click(8, 8);
    await p.until(`!(${shown(id)})`, 2000);
  }
});
test(
  'taps',
  '双击「清空存档」不真清，看清楚再点才清',
  { before: `localStorage.setItem('duiwei.v1',${q(ONE_SAVE)})` },
  async p => {
    await p.ev(tapOn('t-set'));
    await p.until(shown('menu'), 2000);
    await p.sleep(500);
    await doubleClick(p, '#m-reset');
    await p.sleep(200);
    must((await p.ev('Object.keys(DW.store.data.solved).length')) === 1, '双击就把存档清掉了');
    await p.sleep(900);
    await p.click('#m-reset');
    await p.until('Object.keys(DW.store.data.solved).length===0', 2000);
  },
);
test(
  'taps',
  '手机上连点两下「设置」，选项没被改动',
  { ...PHONE, before: `localStorage.setItem('duiwei.v1',${q(ONE_SAVE)})` },
  async p => {
    await p.sleep(400);
    const opts = await p.ev('JSON.stringify(DW.store.data.opts)');
    await taps(p, '#t-set', 2);
    await p.sleep(500);
    must(await p.ev(shown('menu')), '菜单没开着');
    must((await p.ev('JSON.stringify(DW.store.data.opts)')) === opts, '选项被改动了');
    must((await p.ev('Object.keys(DW.store.data.solved).length')) === 1, '存档没了');
  },
);
test('taps', '连点两下「知道了」，不会点到底下的按钮', { at: 2, w: 844, h: 390, dpr: 2, mobile: true }, async p => {
  await play(p, [0]);
  await p.key('h');
  await p.until(shown('hint'), 1500);
  await p.sleep(500);
  await p.ev("[...document.querySelectorAll('#hint button')].find(b=>b.textContent.trim()==='知道了').id='ok-x'");
  await taps(p, '#ok-x', 2);
  await p.sleep(400);
  must((await p.ev('DW.S.t')) === 1, '步数变了，点到底下的按钮了');
  must(!(await p.ev(shown('menu'))), '菜单被点开了');
  must(!(await p.ev(shown('hint'))), '提示框没收起来');
});
// 你旁边那一格（或者那堵墙）在屏幕上的位置
const beside = (p, dx, dy) =>
  p.ev(`(()=>{const m=DW.C.cells[DW.S.pos[0]];return DW.G.cam.project(m.x+${dx},m.y+${dy})})()`);
test('taps', '一格一格点着走：过关后手没收住多点一下，演奏还在', { at: 1 }, async p => {
  for (const dx of [1, 1, -1]) {
    await p.click(...(await beside(p, dx, 0)));
    await p.sleep(300);
  }
  await p.until('DW.G.won', 2000);
  await p.until('performance.now()-DW.G.wonAt>750');
  await p.click(...(await beside(p, -1, 0)));
  await p.until('performance.now()-DW.G.wonAt>2700');
  must(await p.ev('DW.G.mode==="play"&&DW.G.won&&!DW.G.busy'), '多点一下，演奏就没了');
  await p.click(...(await beside(p, -1, 0)));
  await p.until('DW.G.mode==="win"', 5000); // 看清楚了再点，还是能跳过
});
test('taps', '双击「继续」：第二下落在棋盘上，不算走步', { at: 1 }, async p => {
  await p.key('Escape');
  await p.until(shown('menu'), 2000);
  await p.sleep(450);
  const at = await beside(p, 1, 0);
  await p.click('#m-close');
  await p.click(...at);
  await p.sleep(300);
  must(!(await p.ev(shown('menu'))), '菜单没关');
  must((await p.ev('DW.S.t')) === 0, '第二下替人走了一步');
  await p.sleep(200);
  await p.click(...at);
  await p.until('DW.S.t===1', 1500);
});
test('taps', '用笔点旁边的格子也能走', { at: 1 }, async p => {
  const [x, y] = await beside(p, 1, 0);
  const pen = { x, y, button: 'left', clickCount: 1, pointerType: 'pen' };
  await p.S('Input.dispatchMouseEvent', { type: 'mousePressed', buttons: 1, ...pen });
  await p.S('Input.dispatchMouseEvent', { type: 'mouseReleased', ...pen });
  await p.until('DW.S.hist.join("")==="1"', 1500);
});
test('taps', '演示的时候点「退一步」，演示就停，局面不变', { at: 6 }, async p => {
  await p.key('h');
  await p.until(shown('hint'), 1500);
  for (const b of ['再说明白点', '告诉我下一步', '整段走给我看']) await hintButton(p, b);
  await p.until('DW.G.demo', 1500);
  await p.sleep(700);
  await p.click('#b-undo');
  await p.until('!DW.G.demo', 400); // 马上就停，不是自己放完的
  await p.until('!DW.G.busy', 3000);
  must((await p.ev('DW.S.t')) === 0, '停下演示后局面变了');
  must((await p.ev('document.activeElement.id')) !== 'b-undo', '焦点留在「退一步」上，回车又会按到它');
});
test('taps', '章名卡上手指停久一点再抬起来，也算点了', PHONE, async p => {
  await p.ev("DW.open(DW.LEVELS.find(l=>l.id==='i1'));1");
  await p.until(ready('card'));
  await p.sleep(400);
  await finger(p, 'touchStart', [195, 700]);
  await p.sleep(600);
  await finger(p, 'touchEnd');
  await p.until('DW.G.mode==="play"', 4000);
});
test(
  'taps',
  '存档里的设置坏了也照常用',
  {
    before: `localStorage.setItem('duiwei.v1',${q('{"v":1,"solved":{"c1":{"n":3,"p":"RRL","a":5,"l":{"tried":"x","pause":"y"}}},"seen":7,"now":{"id":3},"opts":{"music":"x","fx":5,"all":"yes","move":"zz"}}')})`,
  },
  async p => {
    const opts = await p.ev('DW.store.data.opts');
    must(opts.music === 0.8 && opts.fx === 0.8, '音量没回到默认 0.8');
    must(opts.all === false, 'all 没回到 false');
    must(opts.move === 'auto', 'move 没回到 auto');
    await p.ev(tapOn('t-wall'));
    await p.until(ready('wall'));
    await p.ev("document.querySelector('#l-grid .ch button:not([aria-disabled])').click()");
    await p.until(ready('win'));
  },
);
test('taps', '画面上的字选不中', { at: 1 }, async p => {
  must((await p.ev('getComputedStyle(document.body).userSelect')) === 'none', '画面上的字能被选中');
});
test(
  'taps',
  '系统关了动画，玩家自己打开了就听玩家的',
  { media: [{ name: 'prefers-reduced-motion', value: 'reduce' }] },
  async p => {
    await p.sleep(400);
    await p.ev(tapOn('t-set'));
    await p.until(shown('menu'), 2000);
    await p.sleep(500);
    must(await p.ev("document.getElementById('o-calm').checked"), '系统关动画时减弱动画没勾上');
    const moves = () =>
      p.ev(
        "(e=>(e.className='keycap',document.getElementById('x-do').append(e),getComputedStyle(e).animationName))(document.createElement('kbd'))",
      );
    await p.sleep(100);
    must((await moves()) === 'none', '说好少点动画，键帽还在跳');
    await p.ev(tapOn('o-calm'));
    await p.sleep(100);
    must((await moves()) === 'press', '打开了动画，键帽还是不跳');
    must((await p.ev('DW.store.data.opts.move')) === 'full', '关掉减弱动画后 move 不是 full');
    await p.S('Page.reload');
    await p.sleep(200);
    await p.until(ready('title'));
    await p.sleep(400);
    await p.ev(tapOn('t-set'));
    await p.until(shown('menu'), 2000);
    must(!(await p.ev("document.getElementById('o-calm').checked")), '刷新后又被系统覆盖回减弱动画了');
  },
);

// ---------- 版面 ----------
// 按钮不出界、不重叠、点得中；字不出界
const LAYOUT = tall => {
  if (document.documentElement.scrollWidth > innerWidth) return `横着能滚：${document.documentElement.scrollWidth}`;
  const open = document.querySelector('.modal:not([hidden])');
  const seen = el => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return (
      !el.closest('[hidden], [inert]') && s.visibility !== 'hidden' && +s.opacity > 0 && r.width > 1 && r.height > 1
    );
  };
  const list = [...(open ?? document).querySelectorAll('button')].filter(b => !b.disabled && seen(b)); // 点不动的、正在退场的不算
  const name = b => b.id || b.textContent.trim().slice(0, 12);
  const box = b => b.getBoundingClientRect();
  for (const b of list) {
    const r = box(b);
    if (r.left < -1 || r.right > innerWidth + 1) return `按钮左右出界：${name(b)}`;
    if (r.top < -1 || r.bottom > innerHeight + 1) {
      if (!tall) return `按钮上下出界：${name(b)}`;
      let a = b.parentElement;
      while (a && !/auto|scroll/.test(getComputedStyle(a).overflowY)) a = a.parentElement;
      if (!a) return `按钮上下出界：${name(b)}`;
      const ar = a.getBoundingClientRect();
      const top = r.top - ar.top + a.scrollTop;
      const bottom = r.bottom - ar.top + a.scrollTop;
      if (top < 0 || bottom > a.scrollHeight) return `按钮上下出界：${name(b)}`;
    }
    if (r.height < 40) return `按钮只有 ${r.height.toFixed(1)} 高：${name(b)}`;
  }
  for (const [i, a] of list.entries())
    for (const b of list.slice(i + 1)) {
      const [p, q] = [box(a), box(b)];
      const w = Math.min(p.right, q.right) - Math.max(p.left, q.left);
      const h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
      if (w > 0 && h > 0 && w * h > 4) return `按钮重叠：${name(a)} 和 ${name(b)}`;
    }
  for (const el of document.querySelectorAll('.slug, .note, #w-stat, #s-text'))
    if (seen(el) && (box(el).left < 0 || box(el).right > innerWidth)) return `字出界：${el.className || el.id}`;
  const sheet = document.querySelector('.sheet');
  if (sheet && seen(sheet) && box(sheet).top < 0) return '海报顶上被切掉';
  return '';
};
async function look(p, where, tall = false) {
  await p.sleep(150);
  const bad = await p.ev(`(${LAYOUT})(${tall})`);
  must(!bad, `${where}：${bad}`);
}
const LONGEST = LEVELS.reduce((a, l) => (ruleOf(l).length > ruleOf(a).length ? l : a)).id;
for (const [w, h, mobile] of [
  [1280, 800],
  [1920, 1080],
  [1024, 600],
  [768, 1024, true],
  [390, 844, true],
  [844, 390, true],
  [320, 568, true],
  [720, 560],
  [720, 900],
  [600, 600],
  [800, 300, true],
  [667, 325, true],
  [375, 553, true],
]) {
  const size = { w, h, dpr: mobile ? 2 : 1, mobile };
  test('layout', `${w}×${h} 标题、海报墙、章名`, size, async p => {
    await look(p, '标题');
    await p.ev(tapOn('t-wall'));
    await p.until(ready('wall'));
    await look(p, '海报墙', true);
    await p.ev('DW.open(DW.LEVELS[1]);1');
    await p.until(ready('card'));
    await look(p, '章名');
    for (const id of ['p1', 'l1', 'z1']) {
      await p.ev(`DW.open(DW.LEVELS.find(l=>l.id===${q(id)}),{card:true,first:[]});1`);
      await p.until(`${ready('card')}&&document.querySelector('#c-tile canvas')`);
      await look(p, `${id} 的章名和小图`);
      const r = await p.ev("(()=>{const a=document.querySelector('#c-tile canvas').getBoundingClientRect(),b=document.getElementById('c-line').getBoundingClientRect(),c=document.getElementById('c-foot').getBoundingClientRect();const hit=(p,q)=>p.left<q.right&&q.left<p.right&&p.top<q.bottom&&q.top<p.bottom;return [a.width>20&&a.left>=0&&a.top>=0&&a.right<=innerWidth&&a.bottom<=innerHeight,hit(a,b),hit(a,c)].join()})()");
      must(r === 'true,false,false', `${id} 的章名卡上，小图露全了、压着字、压着「点一下」：${r}`);
    }
  });
  test('layout', `${w}×${h} 关卡、设置、过关`, { at: 1, ...size }, async p => {
    await look(p, '关卡');
    await p.key('Escape');
    await p.until(shown('menu'), 2000);
    await look(p, '设置', true);
    await p.key('Escape');
    await win(p);
    await look(p, '刚过关');
    await toPoster(p);
    await p.sleep(1200);
    await look(p, '过关页', true);
  });
  test('layout', `${w}×${h} 规则最长的一关、提示、整首曲子`, { at: LONGEST, ...size }, async p => {
    await look(p, '关卡');
    await p.key('h');
    await p.until(shown('hint'), 1500);
    await hintButton(p, '再说明白点');
    await look(p, '提示');
    await pretend(p, ['c1', 'c2']);
    await p.ev('DW.suite();1');
    await p.until('DW.G.mode==="suite"');
    await look(p, '整首曲子');
  });
}

// 练习：说的话、键帽、按钮都在底下那条纸里，互相不压；名牌不出画面，也不压到别的棋子
const TALK = () => {
  const box = e => e.getBoundingClientRect();
  const seen = e => e.offsetWidth > 0 && !e.closest('[hidden]');
  const hit = (p, q, gap = 1) =>
    Math.min(p.right, q.right) - Math.max(p.left, q.left) > gap &&
    Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > gap;
  const band = box(document.getElementById('band'));
  const list = [...document.querySelectorAll('#x-text, #x-do, #x-next, #desk button')].filter(seen);
  const name = e => e.id || e.textContent.trim();
  for (const [i, e] of list.entries()) {
    const r = box(e);
    if (r.left < 0 || r.right > innerWidth || r.top < band.top - 1 || r.bottom > band.bottom + 1)
      return `${name(e)} 伸出去了：${[r.left, r.top, r.right, r.bottom].map(Math.round)}，纸从 ${Math.round(band.top)} 起`;
    for (const f of list.slice(i + 1)) if (hit(r, box(f))) return `${name(e)} 和 ${name(f)} 叠在一起`;
  }
  const c = DW.G.cam;
  const [w] = c.project(1, 0, 0).map((x, i) => x - c.project(0, 0, 0)[i]);
  const tags = [...document.querySelectorAll('#tags span:not([hidden])')];
  for (const [i, e] of tags.entries()) {
    const r = box(e);
    for (const f of tags.slice(i + 1))
      if (hit(r, box(f), 3)) return `名牌「${e.textContent}」和「${f.textContent}」叠在一起`;
    if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > band.top)
      return `名牌「${e.textContent}」出了画面`;
    for (const [v, i] of DW.S.pos.entries()) {
      const { x, y } = DW.C.cells[i];
      const [X, Y] = c.project(x, y, 0.15);
      const body = { left: X - w * 0.22, right: X + w * 0.22, top: Y - w * 0.18, bottom: Y + w * 0.18 };
      if (hit(r, body, 3)) return `名牌「${e.textContent}」压住了第 ${v} 颗棋子`;
    }
  }
  return '';
};
for (const [w, h, mobile] of [
  [1280, 800],
  [1920, 1080],
  [1024, 600],
  [768, 1024, true],
  [390, 844, true],
  [844, 390, true],
  [320, 568, true],
  [667, 325, true],
  [568, 320, true],
  [375, 553, true],
])
  for (const [what, some] of [
    ['头两张练习和「怎么玩」', LESSONS.slice(0, 2)],
    ...[2, 5, 8, 11, 14].map(i => [`第 ${i + 1} 到 ${Math.min(i + 3, LESSONS.length)} 张练习`, LESSONS.slice(i, i + 3)]),
  ])
    test('layout', `${w}×${h} ${what}`, { at: 1, w, h, dpr: mobile ? 2 : 1, mobile }, async p => {
      for (const l of some) {
        await p.ev(`DW.G.mode='x';DW.show(${q(l.id)});1`);
        await p.until(inLesson(l.id));
        const talk = async where => {
          await p.sleep(250); // 等棋子走完
          const bad = await p.ev(`(${TALK})()`);
          must(!bad, `${l.id} ${where}：${bad}`);
        };
        await talk('开头');
        for (const at of Object.keys(l.say).sort((a, b) => a.length - b.length)) {
          await play(p, [l.say[at][1]]);
          await talk(`走到第 ${at.length + 1} 步`);
        }
        await p.ev(`DW.G.mode='x';DW.show(${q(l.id)});1`);
        await p.until(inLesson(l.id));
        await play(p, [(l.say[''][1] + 2) % 4]);
        if (await p.ev('DW.G.won')) continue;
        await talk('走岔了');
        for (const text of Object.values(l.astray ?? {})) {
          await p.ev(`document.getElementById('x-text').textContent=${q(text)}`);
          await talk(`说「${text}」`);
        }
      }
      if (some[0] !== LESSONS[0]) return;
      await p.key('Escape');
      await p.until(shown('menu'), 2000);
      await p.sleep(450);
      await p.click('#m-help');
      await p.until(shown('help'), 2000);
      await look(p, '怎么玩', true);
    });

// 头三关走一步换一句：每一句在各种屏幕上都放得下，不盖棋盘、牌子和关名
const linesOf = id => {
  const C = compile(LEVELS.find(l => l.id === id));
  const said = new Set();
  const seen = new Set();
  const walk = (S, before) => {
    const k = `${key(C, S)}|${before && key(C, before)}`;
    if (won(C, S) || seen.has(k)) return;
    seen.add(k);
    said.add(guide(id, C, S, before));
    for (let u = 0; u < 4; u++) walk(step(C, S, u).S, S);
  };
  walk(initial(C), null);
  return [...said]
    .filter(Boolean)
    .map(t => (id === 'c1' && t.startsWith('让') ? '照方框里的箭头按方向键，回声下一拍照着走。' : '') + t);
};
const COVER = text => {
  const e = document.getElementById('p-note');
  const [words, lead] = text.split('|'); // 竖线后面是键帽前头的话
  const then = document.createElement('span');
  const cap = document.createElement('kbd');
  then.className = 'then';
  cap.className = 'keycap';
  if (words.includes('退一步')) {
    cap.className = 'keycap word';
    cap.textContent = '退一步';
  }
  then.append(lead ?? '', cap);
  e.replaceChildren(words, ...(lead || /方框里|退一步/.test(words) ? [then] : []));
  e.classList.add('now');
  const r = e.getBoundingClientRect();
  const hit = q => r.right > q.left + 1 && r.left < q.right - 1 && r.bottom > q.top + 1 && r.top < q.bottom - 1;
  if (r.left < 0 || r.right > innerWidth || r.top < 0) return '出了画面';
  if (hit(document.getElementById('band').getBoundingClientRect())) return '压着谱带';
  for (const f of document.querySelectorAll('#slug, #tags span:not([hidden])'))
    if (hit(f.getBoundingClientRect())) return `压着「${f.textContent}」`;
  for (const { x, y } of DW.C.cells) {
    const [left, top] = DW.G.cam.project(x - 0.45, y - 0.45, 0);
    const [right, bottom] = DW.G.cam.project(x + 0.45, y + 0.45, 0);
    if (hit({ left, top, right, bottom })) return `压着第 ${y + 1} 行第 ${x + 1} 格`;
  }
  return '';
};
for (const [w, h, mobile] of [
  [1280, 720],
  [900, 600],
  [390, 844, true],
  [375, 553, true],
  [320, 568, true],
  [844, 390, true],
  [667, 325, true],
  [568, 320, true],
])
  test('layout', `${w}×${h} 头三关的每一句话`, { at: 1, w, h, dpr: mobile ? 2 : 1, mobile }, async p => {
    for (const id of GUIDED) {
      await p.ev(`DW.G.mode='x';DW.show(${q(id)});1`);
      await p.until(inLesson(id));
      await p.sleep(500); // 等牌子挂出来
      const start = linesOf(id).filter(t => id === 'c1' && t.startsWith('照方框里的箭头按方向键'));
      for (const text of [...linesOf(id), ...start.map(t => `${t}|试试按`), ...Object.values(TIPS).map(t => `${t}|接着按`)]) {
        const bad = await p.ev(`(${COVER})(${q(text)})`);
        must(!bad, `${id}「${text}」${bad}`);
      }
    }
  });

test('first', '纸还没印好，名牌不会先飘出来', { w: 1280, h: 720, fresh: true }, async p => {
  await p.ev(`window.loose=[];(function f(){
    const G=window.DW?.G;
    if(G&&Math.min(...G.reveal)<0.9)for(const e of document.querySelectorAll('.tags span'))if(e.offsetWidth)loose.push(e.textContent);
    requestAnimationFrame(f)})();1`);
  await p.until('DW.G.title.solvedTitle()', 9000);
  must(
    (await p.ev("[...document.querySelectorAll('#t-who span')].filter(e=>e.offsetWidth).length")) === 2,
    '标题上没有名牌',
  );
  await p.key('Enter');
  await p.until(ready('play'));
  await p.sleep(200);
  must(
    (await p.ev("[...document.querySelectorAll('#tags span')].filter(e=>e.offsetWidth).length")) >= 2,
    '练习里没有名牌',
  );
  const loose = await p.ev('loose.join(" ")');
  must(!loose, `空白的纸上飘着名牌：${loose}`);
});

const HUSH = [{ name: 'prefers-reduced-motion', value: 'reduce' }];
const MOVES = `(async()=>{const G=DW.G;let seen=false;for(let i=0;i<60&&!seen;i++){await new Promise(requestAnimationFrame);seen=G.feed>0&&G.feed<1||Math.min(...G.reveal)<1}return seen})()`;
test('first', '系统关了动画：标题底下点一下就全放出来，也记得住', { fresh: true, media: HUSH }, async p => {
  must(await p.ev(shown('t-still')), '没说动画被关了');
  await p.sleep(350); // 画面刚摆出来那一下点击不算
  await p.click('#t-lively');
  must(await p.ev(MOVES), '点了还是没有动画');
  await p.until(ready('title'));
  must(!(await p.ev(shown('t-still'))), '打开以后那句话还在');
  await p.until('DW.G.title.solvedTitle()', 9000);
  await p.S('Page.reload');
  await p.sleep(200);
  await p.until(ready('title'));
  must(!(await p.ev(shown('t-still'))), '刷新以后又忘了');
  must((await p.ev('DW.store.data.opts.move')) === 'full', '没存下来');
});
test(
  'first',
  '网址带 ?full：这一次动画全放，设置不动；再勾上「少点动画」照样听话',
  { fresh: true, media: HUSH, path: 'index.html?new&full' },
  async p => {
    await p.until(ready('title'));
    must(!(await p.ev(shown('t-still'))), '动画都放着，还说关了');
    await p.key('Enter');
    must(await p.ev(MOVES), '没有动画');
    await p.until(ready('play'));
    must((await p.ev('DW.store.data.opts.move')) === 'auto', '把设置改了');
    await p.key('Escape');
    await p.until(shown('menu'), 2000);
    must(!(await p.ev("document.getElementById('o-calm').checked")), '设置里显示成「少点动画」');
    await p.sleep(450);
    await p.click('#o-calm');
    must((await p.ev('DW.store.data.opts.move')) === 'less', '勾了没用');
    await p.click('#m-title');
    must(!(await p.ev(MOVES)), '勾了「少点动画」，画面还在动');
  },
);

// ---------- 开跑 ----------
const list = cases.filter(c => !only || only.includes(c.group)).filter((_, i) => i % parts === part - 1);
const s = await serve();
const b = await launch({ w: 1280, h: 800, dpr: 1 });
let bad = 0;
async function one({ name, at, noisy, page: { path = 'index.html', wait, ...opt }, body }) {
  let p;
  try {
    p = await b.page(s.url + path + (at ? `?level=${at}` : ''), opt);
    if (path === 'index.html') await p.until(wait ?? ready(at ? 'play' : 'title'));
    await body(p);
    must(noisy || !p.logs.length, `控制台有话：${p.logs.slice(0, 3).join(' | ')}`);
    console.log(`✓ ${name}`);
  } catch (e) {
    bad++;
    console.log(`✗ ${name}：${e.message}`);
  } finally {
    await p?.close().catch(() => {});
  }
}
try {
  const queue = [...list];
  await Promise.all(
    Array.from({ length: +flag('jobs', 4) }, async () => {
      while (queue.length) await one(queue.shift());
    }),
  );
} finally {
  await b.close().catch(() => {});
  s.close();
}
console.log(`通过 ${list.length - bad} 项，失败 ${bad} 项`);
process.exit(bad ? 1 : 0);
