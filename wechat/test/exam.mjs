// 做完整套体检：等机器量完，再照着问题一个个答，最后把结果打出来。用法：node test/exam.mjs [编号……]　1 到 3 做完整套，4 是翻看断掉的那次再重做，5 往后只量不答，最后一个是量到一半切出去
import { stand } from './drive.mjs';
const Q = 'GameGlobal.probe';
const enter = async p => (await p.tap('设置'), await p.tap('真机体检')); // 菜单里进去
// 每个问题怎么答：[问题里有这几个字, 依次的答案]。最后一个答案一直用
const SAY = [
  ['画面看着怎么样', ['顺']],
  ['刚才放了三下琴声', ['听到了']],
  ['声音正常吗', ['正常']],
  ['点我', ['点我', '点我', '马上就响']],
  ['回到手机桌面', ['回来了']],
  ['还听得到吗', ['听到了']],
  ['调成静音', ['好了']],
  ['静音开着', ['没有']],
  ['换了个设置', ['再放一遍', '没有']],
];
const FIRST_NO = [['刚才放了三下琴声', ['没有']], ['先关掉静音', ['再放一遍', '听到了']]]; // 头一回说没听见，会教他关静音、再放一遍
const PHONES = [
  { name: '普通的，头一回没听见', q: '', size: { w: 390, h: 844, dpr: 3 }, say: FIRST_NO, asks: 14 },
  { name: '最难伺候的，每题都手快点两下', q: 'hard&pad=1105&saving', size: { w: 360, h: 780, dpr: 3 }, twice: true, asks: 12 },
  { name: '没有声卡', q: 'mute', size: { w: 375, h: 667, dpr: 2 }, say: [['刚才放了三下琴声', ['没有']], ['先关掉静音', ['没有']]], red: ['声音', '琴声'], asks: 4 }, // red：这几行本来就该标红
];
// 只看机器自己量的：red 是该标红的几行，see 是哪一行里该有什么话
const SAVED = { v: 1, solved: { c1: { n: 3, p: 'RRL' }, c2: { n: 5, p: 'URURD' }, c3: { n: 6, p: 'URDRLD' } } };
const LEFT = { build: '@build', at: '快慢', out: true, bad: '', rows: [['手机', 'iPhone', 0]] };
const had = o => 'disk=' + encodeURIComponent(JSON.stringify(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]))));
const QUICK = [
  { name: '探头只会读字节', q: 'bytes', see: [['渐变', /都管用/], ['混响', /读的字节.*正常/]] },
  { name: '只会读字节，静音还读成 127', q: 'bytes&rest127&rate=44100', see: [['渐变', /都管用/], ['混响', /正常$/]] },
  { name: '造不出探头', q: 'noear', red: ['渐变'], see: [['声卡', /running/], ['音色', /解不开 0 个/], ['渐变', /createAnalyser/], ['混响', /读不出数/]] },
  { name: '有一种渐变不起作用', q: 'softramp', twice: true, red: ['渐变'], see: [['渐变', /但 setTargetAtTime 不管用/], ['混响', /正常$/]] },
  { name: '有一幅画不出来', q: 'noput', red: ['画面和电脑比'], see: [['画面和电脑比', /第三关 平均差 0.*海报 平均差 [1-9]/]] },
  { name: '探头读出来全是零，每秒 30 帧', q: 'zero&half', see: [['声卡', /走了 0\.5\d* 秒/], ['渐变', /没验成/], ['混响', /读不出数/]] },
  { name: '探头给的是上一回的数，开着调试', q: 'lag&debug', see: [['混响', /正常$/], ['手机', /开着调试$/]] },
  { name: '三关都过了再重新打开，上次体检是自己走开的', q: had({ 'duiwei.v1': SAVED, 'duiwei.exam': LEFT }), see: [['存档', /过了 3 关，存档读得回来/], ['上次体检', /到「快慢」时切到后台/]] },
  { name: '上次是黑了屏才关掉的', q: had({ 'duiwei.exam': { ...LEFT, at: '看着', bad: '画面：显卡把画面收走了' } }), red: ['上次体检'], see: [['上次体检', /到「看着」时切到后台，没再回来；当时报过：画面/]] },
  { name: '上次体检断在半路，接混响也闪退过', q: 'halfway&crashed', red: ['上次体检', '混响'], see: [['上次体检', /到「声音」就断了/], ['混响', /刚接上混响就闪退/]] },
];
const pick = process.argv.slice(2).map(Number);
const s = await stand();
const hz = await s.hz();
const dim = hz < 50; // 屏幕自己就跑不快，那两行数帧数的标红是对的
if (dim) console.log(`这块屏幕每秒只有 ${hz} 帧，「连着走三秒」「翻海报墙」标红不算错`);
let bad = 0;
const exam = async ({ name, q, size, say = [], red = [], twice, asks }) => {
  const p = await s.phone(q, size);
  const done = `${Q}.where('发给自己')`;
  const wrong = [];
  await enter(p);
  // 它自己走三秒的时候乱碰：点第三关的「菜单」、滑棋盘，都不算
  await p.until(`${Q}.deaf.now&&${Q}.G.mode==='play'&&!${Q}.G.busy`, 20000);
  await p.nap(500);
  await p.tapAt(...(await p.where('b-menu')));
  await p.swipe(size.w * 0.5, size.h * 0.42, 60, 0);
  if (!(await p.ev(`${Q}.$('menu').hidden&&${Q}.G.mode==='play'`))) wrong.push('自己走的时候被点走了');
  const count = {};
  const asked = [];
  for (;;) {
    await p.until(`${Q}.E.asking||${done}`, 30000);
    const ask = await p.ev(`${Q}.E.asking`);
    if (!ask) break;
    asked.push(ask);
    const [key, list] = [...say, ...SAY].find(([k]) => ask.includes(k)) ?? [];
    if (!key) throw Error('没教过怎么答：' + ask);
    const n = (count[key] = (count[key] ?? 0) + 1);
    const a = list[Math.min(n, list.length) - 1];
    if (a === '回来了') {
      const out = () => p.ev("JSON.parse(wxDisk()['duiwei.exam']).out");
      await p.ev('on.hide(),0');
      if ((await out()) !== true) wrong.push('切出去时没记下来');
      await p.nap(500);
      await p.ev('on.show({}),0');
      if ((await out()) !== false) wrong.push('回来时没记下来');
    }
    await p.until(`GameGlobal.probe.where('${a}')`, 5000);
    await p.nap(500);
    const at = await p.ev(`GameGlobal.probe.where('${a}')`);
    await p.ev(`${Q}.E.asking='',0`);
    await p.tapAt(...at);
    if (twice && a !== '点我') for (let i = 0; i < (n + asked.length) % 4; i++) await p.tapAt(at[0], at[1] + 10); // 手快，又多点了几下，最多连点四下
    if (a === '点我') await p.until(`${Q}.E.asking`, 5000);
  }
  await p.until(done, 9000);
  const rows = await p.ev(`${Q}.E.rows`);
  const err = await p.errors();
  const reds = rows.filter(r => r[2] < 0 && !(dim && /连着走三秒|翻海报墙/.test(r[0]))).map(r => r[0]);
  if (err.length) wrong.push(...err.slice(0, 4));
  if (String(reds) !== String(red)) wrong.push(`标红的是 ${reds}，应该是 ${red}`);
  if (asked.length !== asks) wrong.push(`问了 ${asked.length} 次，应该是 ${asks} 次：${asked.join('｜')}`);
  if ((await p.ev('log.blank')) > 0) wrong.push(`有 ${await p.ev('log.blank')} 帧没画屏幕`);
  await p.tap('发给自己');
  await p.until('log.saved.length', 5000);
  await p.tap('回标题');
  await p.tap('设置');
  await p.tap('看上次的体检结果'); // 误点了回标题，结果还在
  await p.until(done, 5000);
  await p.tap('看第三关');
  await p.nap(300);
  await p.at('play');
  if (Object.keys((await p.ev(`${Q}.DW.store.data`)).solved).length) wrong.push('体检自己走的那几步，记进玩家的存档里了');
  if ((await p.state()).id !== 'c3') wrong.push('「看第三关」没打开第三关');
  if (wrong.length) bad++;
  console.log(`${wrong.length ? '✗' : '✓'} ${name}${wrong.map(t => '\n   ✗ ' + t).join('')}\n` + rows.map(([a, b, c]) => `   ${c > 0 ? '●' : c < 0 ? '■' : ' '} ${a}：${b}`).join('\n'));
};
// 等机器量完，看存下来的结果
const measured = async p => {
  await p.until(`${Q}.E.asking`, 40000);
  return JSON.parse(await p.ev("wxDisk()['duiwei.exam']")).rows;
};
const row = (rows, k) => rows.find(r => r[0] === k)?.[1] ?? '';
const redo = async p => {
  await p.ev(`delete wxDisk()['duiwei.exam'],${Q}.E.asking='',${Q}.E.leave(),0`); // 省得答题，当上一遍做完了
  await p.nap(300);
  await p.at('title');
  await enter(p);
  return measured(p);
};
const tell = async (p, name, wrong) => {
  wrong.push(...(await p.errors()).slice(0, 4));
  if (wrong.length) bad++;
  console.log(`${wrong.length ? '✗' : '✓'} ${name}${wrong.map(t => '\n   ✗ ' + t).join('')}`);
};
const quick = async ({ name, q, red = [], see, twice }) => {
  const p = await s.phone(q);
  await enter(p);
  const wrong = [];
  const check = (rows, when = '') => {
    // 快慢要看这台电脑忙不忙，这里不管
    const reds = rows.filter(r => r[2] < 0 && !/启动|画一帧|连着走|翻海报墙/.test(r[0])).map(r => r[0]);
    if (String(reds) !== String(red)) wrong.push(`${when}标红的是 ${reds}，应该是 ${red}`);
    for (const [k, re] of see) if (!re.test(row(rows, k))) wrong.push(`${when}「${k}」写的是：${row(rows, k)}`);
  };
  check(await measured(p));
  if (twice) check(await redo(p), '第二遍');
  await tell(p, name, wrong);
};
// 上次体检做到一半被带崩了：重新打开，菜单里能翻出来，在那一页就能重做，重做的结果里写着上次断在哪
const halfway = async () => {
  const p = await s.phone('halfway');
  await p.tap('设置');
  await p.tap('看上次的体检结果');
  await p.until(`${Q}.where('发给自己')`, 5000);
  const wrong = [];
  if (await p.ev(`!!GameGlobal.probe.where('看第三关')`)) wrong.push('没做完，不该急着叫人截第三关');
  await p.tap('重做一遍');
  const rows = await measured(p);
  if (!/到「声音」就断了$/.test(row(rows, '上次体检'))) wrong.push(`重做以后写的是：${row(rows, '上次体检')}`);
  await tell(p, '上次做到一半断了，菜单里翻得出来，点得了重做', wrong);
};
// 量声音的时候切出去一会儿，中间还内存告急：要写明哪几步不算；好好再做一遍，就不该还留着这句话
const away = async () => {
  const p = await s.phone('');
  await enter(p);
  const mid = await p.ev(`(async()=>{
    const got=()=>JSON.parse(wxDisk()['duiwei.exam']||'{}'), nap=ms=>new Promise(r=>setTimeout(r,ms));
    while(got().at!=='声音')await nap(5);
    on.memory({level:15});const a=got();
    on.hide();await nap(1500);const b=got();on.show({});
    return {bad:a.bad,out:b.out,at:b.at};
  })()`);
  const wrong = [];
  if (!/内存告急 15/.test(mid.bad)) wrong.push('内存告急没有马上存下来：' + mid.bad);
  if (mid.out !== true) wrong.push(`切出去以后又量了几条，「人不在」这件事被盖掉了：${JSON.stringify(mid)}`);
  const one = await measured(p);
  if (!/^正在量「声音」.*要再做一遍$/.test(row(one, '中途切出去过'))) wrong.push(`第一遍写的是：${row(one, '中途切出去过')}`);
  for (const [ask, a] of [['画面看着', '顺'], ['刚才放了三下', '没有'], ['先关掉静音', '没有'], ['回到手机桌面', '不试了']]) {
    await p.until(`${Q}.E.asking.includes('${ask}')`, 9000);
    await p.tap(a);
  }
  await p.until(`GameGlobal.probe.where('发给自己')`, 9000);
  if (await p.ev(`!!GameGlobal.probe.where('看第三关')`)) wrong.push('数不算，最后一页却还当成做完了');
  await p.tap('重做一遍');
  await p.nap(300);
  const two = await measured(p);
  if (row(two, '中途切出去过') || row(two, '上次体检')) wrong.push(`第二遍好好做的，却还写着：${row(two, '中途切出去过')}${row(two, '上次体检')}`);
  await tell(p, '量到一半切出去过', wrong);
};
// 做到一半不想测了：点得到、回标题，这次的结果不留，之后还能重新做
const quits = async () => {
  const p = await s.phone('');
  await enter(p);
  const wrong = [];
  await p.until(`${Q}.where('不测了')`, 5000);
  await measured(p);
  await p.tap('不测了');
  await p.nap(400);
  await p.at('title');
  if (await p.ev("!!wxDisk()['duiwei.exam']")) wrong.push('不测了，却还留着半份结果');
  await p.tap('设置');
  if (await p.ev(`!!${Q}.where('看上次的体检结果')`)) wrong.push('菜单里还能翻出半份结果');
  await p.tap('真机体检');
  await measured(p);
  await tell(p, '做到一半不想测了', wrong);
};
// 答着题折叠屏展开了：整页按新窗口重画，点哪个记哪个；人没走开过，就不该写着走开过
const unfold = async () => {
  const p = await s.phone('');
  await enter(p);
  const wrong = [];
  await p.until(`${Q}.E.rows.length>2`, 20000).catch(() => 0);
  await p.size(780, 844, 2, true); // 机器还在量，先展开一次
  await p.nap(400);
  await p.size(390, 844, 2, true);
  await measured(p);
  await p.nap(500);
  await p.size(780, 844, 2, true); // 正问着第一题，再展开
  await p.nap(700);
  const c = await p.ev(`(()=>{const c=${Q}.$('exam').pic;return[c.width/${Q}.P.dpr,c.height/${Q}.P.dpr].map(Math.round).join('×')})()`);
  if (c !== '780×844') wrong.push(`窗口是 780×844，那一页还是 ${c}`);
  await p.tap('顺');
  await p.nap(500);
  const d = JSON.parse(await p.ev("wxDisk()['duiwei.exam']"));
  if (row(d.rows, '看着') !== '顺') wrong.push(`点的是「顺」，记的是「${row(d.rows, '看着')}」`);
  if (d.out || row(d.rows, '中途切出去过')) wrong.push(`人一直在，却记成切出去过：${row(d.rows, '中途切出去过')}`);
  await tell(p, '量着、答着的时候折叠屏展开', wrong);
};
try {
  await Promise.all([...PHONES.filter((_, i) => !pick.length || pick.includes(i + 1)).map(exam), ...(!pick.length || pick.includes(4) ? [halfway()] : []), ...QUICK.filter((_, i) => !pick.length || pick.includes(i + 5)).map(quick), ...(!pick.length || pick.includes(QUICK.length + 5) ? [away()] : []), ...(!pick.length || pick.includes(QUICK.length + 6) ? [quits()] : []), ...(!pick.length || pick.includes(QUICK.length + 7) ? [unfold()] : [])]);
} finally {
  await s.close();
}
process.exitCode = bad ? 1 : 0;
