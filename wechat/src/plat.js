// 转接层：只有这个文件认识 wx。原来的模块照旧写 document、localStorage、AudioContext，打包时换成这里给的。
// 两条规矩：官方没写明的本事先试一下再用，试不通就换条路；从不往微信给的对象上加东西，它们未必让加。

// 头一块画布就是屏幕。官方说最先建它、取上下文，启动画面才会消失，所以放在最前面
export const cv = wx.createCanvas();
export const screen = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });

export const born = Date.now(); // 从这里到首页画出来，就是玩家等的时间
console.log(`对位 ${BUILD}：代码跑起来了，WebGL ${screen ? '拿到了' : '没拿到'}`); // 黑屏又没弹窗时，靠 vConsole 里这几句看卡在哪一步

// ---------- 出了事要看得见 ----------
export const remarks = []; // 退了一步但还能玩的，体检时列出来
export const troubles = []; // 真的坏了，弹窗请玩家截图
// 原因总放在最前面：iPhone 的 stack 里只有位置，没有原因
const words = e => {
  const r = e?.reason ?? e;
  const why = String(r instanceof Error ? r : (r?.message ?? r?.errMsg ?? r));
  const at = String(r?.stack ?? '');
  return at.includes(why) ? at : `${why}\n${at}`.trim();
};
export const tell = (title, content) => wx.showModal({ title, content, showCancel: false, success() {}, fail() {} });
export function remark(where, e) {
  const t = e === undefined ? where : `${where}：${words(e).split('\n')[0]}`;
  if (!remarks.includes(t)) (remarks.push(t), console.warn(t));
}
export function trouble(where, e) {
  const t = `${where}：${words(e)}`.slice(0, 700);
  if (troubles.includes(t)) return;
  troubles.push(t);
  console.error(t);
  if (troubles.length === 1) trial ? tell('出错了，请截图发回来', t) : tell('出了点问题', '把微信从手机后台划掉，再打开试试。进度都还在'); // 只点右上角的圆圈是退到后台，回来还是老样子
}
export const attempt = (where, f, other) => {
  try {
    return f();
  } catch (e) {
    remark(where, e);
    return other;
  }
};
// 微信自己的代码出了错也可能送到这里，那不归我们管，记一笔就行：堆栈里提到了别的文件、没提到 game.js 的，就是它的
const theirs = t => /SDKScriptError/.test(t) || (/\.js\b/.test(t) && !/\bgame\.js/.test(t));
const caught = where => e => (theirs(words(e)) ? remark('微信自己报的错', e) : trouble(where, e));
// 给自己人试的包，还是给玩家的：正式版里不出现「真机体检」，也不叫人把截图发回来。
// 光看版本不够，微信审核员打开的是开发版，所以送审的包打包时要带 --release，TRIAL 就是假的
export const trial = TRIAL && attempt('看是不是正式版', () => wx.getAccountInfoSync().miniProgram.envVersion) !== 'release';
attempt('监听报错', () => wx.onError(caught('报错')));
attempt('监听报错', () => wx.onUnhandledRejection(caught('没接住的错')));

// ---------- 手机 ----------
export const size = () => attempt('读窗口', () => wx.getWindowInfo()) ?? wx.getSystemInfoSync();
function measure() {
  const info = size();
  const menu = attempt('读胶囊', () => wx.getMenuButtonBoundingClientRect()) ?? {};
  const bar = info.statusBarHeight || 20;
  const cap = menu.bottom > 20 && menu.bottom < 200 ? menu : { top: bar + 6, bottom: bar + 38, left: info.windowWidth - 94 }; // 个别安卓刚启动时读到的是 0
  const low = info.safeArea?.bottom;
  return {
    W: info.windowWidth,
    H: info.windowHeight,
    ratio: info.pixelRatio || 2,
    top: cap.top, // 右上角的胶囊，不能压着
    under: cap.bottom + 8,
    right: cap.left - 10,
    foot: low > info.windowHeight / 2 ? Math.min(44, Math.max(0, info.windowHeight - low)) : 0, // 底下的横条
  };
}
export const P = measure();
P.dpr = Math.min(3, P.ratio); // 画多细，开场量过显卡以后再定
// 折叠屏展开、安卓小窗、电脑上拖大窗口：玩到一半，窗口会变。变了就重新量一遍，返回真的变了没有
export function remeasure() {
  const { W, H, right } = P;
  Object.assign(P, measure());
  return P.W !== W || P.H !== H || P.right !== right;
}
export const onResize = f => typeof wx.onWindowResize === 'function' && attempt('监听窗口', () => wx.onWindowResize(f));

// ---------- 画布 ----------
export const makeCanvas = () => wx.createCanvas();
// 官方类型定义写着手机上的二维画布不支持 lighter 这种混合，用了不报错、颜色不对。三块色版叠印全靠它，所以先画两笔看看哪种能用
export const blends = attempt(
  '试混合',
  () => {
    const c = makeCanvas();
    c.width = c.height = 4;
    const x = c.getContext('2d');
    const dab = (mode, color) => {
      x.globalCompositeOperation = mode;
      x.fillStyle = color;
      x.fillRect(0, 0, 4, 4);
    };
    return ['lighter', 'screen', 'lighten'].filter(m => {
      dab('source-over', 'rgb(0,0,0)');
      dab(m, 'rgb(255,0,0)');
      dab(m, 'rgb(0,255,0)');
      const [r, g, b] = x.getImageData(1, 1, 1, 1).data;
      return r > 250 && g > 250 && b < 5;
    });
  },
  [],
);
export const ADD = blends[0] ?? 'source-over';
// 圆角框：手机上没有 roundRect
export function round(x, X, Y, w, h, r) {
  x.moveTo(X + r, Y);
  x.arcTo(X + w, Y, X + w, Y + h, r);
  x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r);
  x.arcTo(X, Y, X + w, Y, r);
  x.closePath();
}
export const dash = (x, list) => typeof x.setLineDash === 'function' && x.setLineDash(list); // 没有就画实线
export const blank = (x, w, h) =>
  typeof x.createImageData === 'function' ? x.createImageData(w, h) : typeof wx.createImageData === 'function' ? wx.createImageData(w, h) : x.getImageData(0, 0, w, h);
// 能反复用的路径：不用 Path2D，把笔画记下来，用的时候在画布上重描一遍
export function Path() {
  const did = [];
  for (const k of ['moveTo', 'lineTo', 'arc', 'rect', 'closePath']) this[k] = (...a) => did.push([k, a]);
  this.on = x => {
    x.beginPath();
    for (const [k, a] of did) x[k](...a);
    return x;
  };
}

// ---------- 存档、时间 ----------
export const now = () => Date.now();
export const disk = {
  getItem: k => attempt('读存档', () => wx.getStorageSync(k)) || null,
  setItem: (k, v) => attempt('写存档', () => wx.setStorageSync(k, v)),
  removeItem: k => attempt('删存档', () => wx.removeStorageSync(k)),
};

// ---------- 声音 ----------
let sound = null;
export const ears = () => sound;
export function openSound() {
  sound = wx.createWebAudioContext();
  clock = 0;
  moved = -1e9;
  return sound;
}
export const calm = f => {
  try {
    f()?.catch?.(() => {});
  } catch {}
};
// 声卡醒着没有：state 写着 running 就是醒着；没写、写得不对，就看它的时钟最近走没走
let clock = 0;
let moved = -1e9;
export function awake(ctx) {
  if (!ctx) return false;
  if (ctx.state === 'running') return true;
  const t = ctx.currentTime;
  if (t > clock) moved = Date.now();
  clock = t;
  return Date.now() - moved < 300;
}
// 怕把整个小游戏带崩的事：做之前先记一笔，平安了就划掉。下次打开发现这一笔还在，就是上次崩在这里，返回 false，别再试（换一个包重新算）。
// 平安 = 声卡带着它真的走过半秒。声卡一时不走的，等满三秒先划掉，免得别处的闪退算到它头上；要叫醒声卡的时候再记上，见 rouse
const tries = {}; // 这次打开以后试过的：键 → { from 当时声卡走到哪, till 记到几点（0 = 没记着）, safe }
const brace = k => (disk.setItem(k, BUILD), (tries[k].till = now() + 3000));
const erase = k => (disk.removeItem(k), (tries[k].till = 0));
let watch = 0;
export function risky(what) {
  const k = 'duiwei.' + what;
  if (!tries[k] && disk.getItem(k) === BUILD) return false;
  tries[k] = { from: sound.currentTime, till: 0, safe: false };
  brace(k);
  watch =
    watch ||
    setInterval(() => {
      for (const [k, q] of Object.entries(tries)) {
        if (!q.till) continue;
        q.safe = sound.currentTime > q.from + 0.5;
        if (q.safe || now() > q.till) erase(k);
      }
    }, 100);
  return true;
}
// 叫醒声卡。有的手机要碰了屏幕声卡才肯走，怕崩的那件事到这时才真的开始
export function rouse(ctx) {
  for (const k in tries) if (!tries[k].safe) brace(k);
  calm(() => ctx.resume());
}

// ---------- 手指、振动、文件 ----------
const listeners = {};
export const fire = (type, e) => (listeners[type] ?? []).forEach(f => f({ preventDefault() {}, ...e }));
export const hear = (type, f) => {
  listeners[type] = [...(listeners[type] ?? []), f];
};
export const letGo = () => fire('blur'); // 切到后台、窗口变了：按着的手指全当松开，免得没收到「抬起」，回来还在自己走
export const comeBack = () => fire('focus');
hear('hide', () => Object.keys(tries).forEach(k => tries[k].till && erase(k))); // 玩家自己退出去的，不算崩
export const pads = () => (typeof wx.getGamepads === 'function' ? attempt('手柄', () => wx.getGamepads()) : null) ?? [];
// 输入模块 input.js 要的是画布上的 pointer 事件：hand.js 判断过「这一下算走步」以后，用 fire('board pointerdown', …) 转给它
export const finger = { addEventListener: (t, f) => hear('board ' + t, f), setPointerCapture() {} };
export function listenTouch({ down, move, up }) {
  // at = 手指真动的时刻，不是轮到我们处理的时刻。文档没写它的单位，隔一阵对一次表：走得和我们的钟不一样快，就用我们的
  let last = null;
  let fair = true;
  const tune = e => {
    const t = now();
    if (last && t - last[1] < 1000) return;
    fair = !last || Math.abs((e.timeStamp - last[0]) / (t - last[1]) - 1) < 0.5;
    last = [e.timeStamp, t];
  };
  const each = (f, more) => e => {
    const real = fair && !!e.timeStamp;
    const at = real ? e.timeStamp : now();
    for (const t of [...e.changedTouches]) f({ id: t.identifier, x: t.clientX, y: t.clientY, at, real }, more);
  };
  const begin = each(down);
  wx.onTouchStart(e => (tune(e), begin(e)));
  wx.onTouchMove(each(move));
  wx.onTouchEnd(each(up));
  wx.onTouchCancel(each(up, true));
  if (typeof wx.onKeyDown === 'function') attempt('键盘', () => (wx.onKeyDown(e => fire('keydown', e)), wx.onKeyUp(e => fire('keyup', e)))); // 电脑版微信才有
}
export const buzz = type => attempt('振动', () => wx.vibrateShort({ type, success() {}, fail: e => remark('振动', e) }));
export const load = path =>
  new Promise((ok, no) => wx.getFileSystemManager().readFile({ filePath: path, success: r => ok(r.data), fail: no }));
export const stay = on => attempt('常亮', () => wx.setKeepScreenOn({ keepScreenOn: on, success() {}, fail() {} }));
// 一块画布存成图，弹出微信自带的「发给朋友、朋友圈、收藏、下载」。图存好以后叫一声 after。还没发布，图上不带小游戏入口
export const share = (c, after = () => {}) =>
  c.toTempFilePath({
    success: r => {
      after();
      const no = e => /cancel/.test(e?.errMsg ?? '') || (remark('分享菜单', e), trial ? tell('分享菜单没打开', '直接截图发回来就行') : tell('没存成', '可以直接截屏留着'));
      wx.showShareImageMenu({ path: r.tempFilePath, needShowEntrance: false, success() {}, fail: no });
    },
    fail: e => (after(), trial ? trouble('存成图片', e) : (remark('存成图片', e), tell('没存成', '可以直接截屏留着'))),
  });
