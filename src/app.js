// 入口：把按键、按钮和各个画面接起来。
import { compile, initial } from './core.js';
import { solve } from './solve.js';
import { createInput } from './input.js';
import { LOOKS } from './looks.js';
import { G, go, $, opts, say, toast, toBoard, early, motion, touch } from './state.js';
import { want, away, expose, pad, grab } from './host.js';
import { hosted, openVault } from './files.js';
import { store } from './store.js';
import { sayBoard, sayEcho } from './say.js';
import { LEVELS, deal, checkSave, solved } from './course.js';
import { audio, press, layout, dress, paintBack, startLoop, ahead, hooks } from './view.js';
import { open, sheet, act, undo, restart, queue, count, mayRun, toward } from './play.js';
import { INST } from './audio.js';
import { hint, rest, closeHint } from './coach.js';
import { win, skip, poster, redo, next, forward, again, encore, leave, replay, picture, wave } from './finish.js';
import { suite, current, rush, nudge, reprint, home, onto, wallPicture, wallWave } from './suite.js';
import { title, card, cardDone, wall, printWall, goBack, menu, resume, basics, wipe, enliven } from './screens.js';
import { LESSONS } from './lessons.js';
import { onward, tell } from './lesson.js';
import { help } from './help.js';
import { lay, lifted } from './modal.js';
import { forgetThumbs } from './piece.js';

Object.assign(go, {
  open,
  sheet,
  act,
  undo,
  queue,
  count,
  win,
  poster,
  title,
  card,
  wall,
  suite,
  sound: moves =>
    audio.step(
      moves
        .map((a, v) => ({
          voice: G.skin[v],
          mute: a.bump,
          d: a.d,
          midi: a.bump ? G.tune.ghost(v, a.from, a.d) : G.tune.at(v, a.to),
        }))
        .filter(a => a.d >= 0),
    ),
});
hooks.frame.push(now => {
  if (G.pending.length && now >= G.nextOk && !G.busy && act(G.pending.shift(), now)) input.buzz(36, 0.3);
});

const fire = (k, d, again, spot) => {
  audio.unlock();
  if (k === 'pad') {
    toast('手柄已连接');
    return;
  }
  if (k === 'mute') {
    G.mute = !G.mute;
    audio.volume(G.mute ? { music: 0, fx: 0 } : { music: opts().music, fx: opts().fx });
    toast(G.mute ? '静音' : opts().music || opts().fx ? '声音已打开' : '两个音量都是 0，去菜单里调');
    return;
  }
  if (G.shownAt === Infinity) return; // 旧的一张正往外走，连按的第二下不算
  if ((k === 'menu' || k === 'ok') && !motion() && performance.now() - G.shownAt < 300) return;
  const page = n => k === 'move' && !(d & 1) && (n.scrollTop += d ? 120 : -120); // 长纸：上下键翻
  if (lifted()) {
    if (k === 'menu') lay(lifted().id, false);
    else page(lifted().firstElementChild);
    return;
  }
  if (G.mode === 'title') {
    if (!again && !G.busy && (k === 'move' || k === 'ok')) resume();
    return;
  }
  if (G.mode === 'card') {
    // 任意键都能开始。但上一关的手可能还没收住，方向键和点击要等一小会儿才算
    const calm = { move: 900, undo: 900, tap: 300 }[k] ?? 0;
    if (again || G.busy || performance.now() - G.shownAt < calm) return;
    cardDone(k !== 'menu');
    if (k === 'menu') title();
    return;
  }
  if (G.mode === 'win') {
    if (G.busy || again) return;
    if (k === 'ok') next();
    else if (k === 'move' && d === 1 && performance.now() - G.shownAt > 900) forward();
    else if (k === 'menu') leave();
    return;
  }
  if (G.mode === 'wall') {
    if (k === 'menu') goBack();
    else page($('wall'));
    return;
  }
  if (G.mode === 'suite') {
    if (k === 'menu') wall();
    else if (k === 'ok') rush();
    else if (k === 'tap') nudge();
    return;
  }
  if (G.won) {
    // 刚过关还在连按方向键，不能把演奏按没了
    if (again || performance.now() - G.wonAt < (spot ? 1800 : 600)) return; // 一格一格点着走的人，收手更慢
    if (G.L.for) {
      if (k === 'menu') menu(true);
      else if (k !== 'move' || performance.now() - G.wonAt > 1800) onward(); // 手没收住的那几下不算，先让人看清凭什么过的
    } else if (k === 'ok' || k === 'tap' || k === 'menu') skip();
    return;
  }
  if (k === 'menu') {
    if ($('hint').hidden) menu(true);
    else closeHint();
    return;
  }
  if (G.demo) {
    if ((k === 'tap' || k === 'ok') && performance.now() - G.demoAt < 500) return; // 点按钮的第二下
    G.demo = false;
    return;
  }
  if (G.busy) return; // 换纸的时候按的键不算，免得一开局就替人走了一步
  if (k === 'move') {
    if (again ? !G.pending.length && mayRun(d) : G.pending.length < 3) G.pending.push(d);
  } else if (k === 'tap') {
    if (performance.now() - Math.max(G.swapAt, G.shownAt) < 400) return; // 双击按钮，第二下落在棋盘上
    const u = spot ? toward(spot) : -1; // 鼠标点旁边的格子，等于按那个方向
    if (u >= 0) fire('move', u);
    else if (!LEVELS.some(solved)) toast(touch() ? '手指滑一下：往哪滑，就往哪走' : '用方向键走，或者点旁边的格子');
  } else if (k === 'undo') undo();
  else if (k === 'restart') restart();
  else if (k === 'hint') hint();
  else if (k === 'board') say(sayBoard(G.C, G.S));
  else if (k === 'echo') say(sayEcho(G.C, G.S));
};
const input = createInput(pad, fire);
// 鼠标挪到能点着走的地方，换成小手
pad.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const on = G.mode === 'play' && !G.won && !G.busy && toward([e.clientX, e.clientY]) >= 0;
  pad.style.cursor = on ? 'pointer' : '';
});
go.press = d => fire('move', d);
go.again = () => fire('restart');
// 说「按」还是「滑」，看人真正用的是什么：带键盘的平板、带触屏的电脑，猜都猜不准
function by(finger) {
  document.documentElement.classList.toggle('touch', finger);
  if (G.touch === finger) return;
  G.touch = finger;
  if (G.mode === 'play' && !G.won) G.L.for ? tell() : rest();
}
by(G.touch);
addEventListener('pointerdown', e => by(e.pointerType === 'touch'), true);
addEventListener('keydown', () => by(false), true);
const click = (id, f) => {
  const b = $(id);
  b.addEventListener('click', e => {
    if (early(e)) return;
    audio.unlock();
    if (G.demo && id !== 'b-menu')
      G.demo = false; // 演示的时候按哪个按钮都是停
    else f(b);
    // 鼠标点完，焦点还给棋盘，不然接下来的回车又会按到它；用键盘按的就留在原处
    if (e.detail && G.mode === 'play' && document.activeElement === b) toBoard();
  });
};
click('b-undo', undo);
click('b-restart', restart);
click('b-hint', hint);
click('b-menu', () => menu(true));
click('b-skip', onward);
click('x-next', onward);
click('b-next', next);
click('t-go', resume);
click('t-wall', wall);
click('t-set', () => menu(true));
click('t-help', () => help(true));
click('t-lively', enliven);
click('w-next', next);
click('w-play', replay);
click('w-save', picture);
click('w-wav', wave);
click('w-again', again);
click('w-extra', encore);
click('w-wall', wall);
click('l-back', goBack);
click('s-stop', wall);
click('s-next', onto);
click('s-title', home);
click('s-again', () => suite(current().vol));
click('s-save', wallPicture);
click('s-wav', wallWave);
click('m-close', () => menu(false));
click('m-help', () => {
  menu(false);
  help(true);
});
click('h-ok', () => help(false));
click('h-try', () => {
  help(false);
  basics();
});
click('m-title', () => {
  menu(false);
  title();
});
click('m-wall', () => {
  menu(false);
  wall();
});
click('m-reset', wipe);
addEventListener('resize', layout);
// 手机上滑动不算「点过页面」，手指抬起来才算，声音要到这时才放得出来
addEventListener('pointerup', () => audio.unlock());
away(gone => {
  audio.suspend(gone);
  G.dirty = 2;
});

// 显卡重置过，贴图和底图都没了：就地重画，不刷新网页，走到哪一步还在哪一步
press.onrestore = () => {
  forgetThumbs();
  paintBack();
  G.dirty = 3;
  ({ wall: printWall, suite: reprint, win: redo })[G.mode]?.(); // 这三个画面上的海报也是显卡印的
};
if (hosted) {
  for (const id of ['w-save', 's-save', 'w-wav', 's-wav']) $(id).hidden = true;
  openVault(() => {
    $('w-save').hidden = $('s-save').hidden = false;
  });
}

store.load();
checkSave();
audio.open();
store.heed = () => {
  if (!G.mute) audio.volume({ music: opts().music, fx: opts().fx });
  layout();
};
store.heed();
dress(LOOKS.canon, 'blue');
document.title = '对位';
expose('DW', {
  G,
  LEVELS,
  store,
  audio,
  press,
  open,
  act,
  undo,
  title,
  wall,
  suite,
  ahead,
  INST,
  get S() {
    return G.S;
  },
  get C() {
    return G.C;
  },
  get U() {
    return current();
  },
  show: id => sheet([...LEVELS, ...LESSONS].find(l => l.id === id)), // 直接摆出一关或一张练习
  solve: () => solve(G.C, G.S),
  solveLevel: l => {
    const C = deal(l).C ?? compile(l);
    return solve(C, initial(C));
  },
});
startLoop();
grab();
const level = want('level');
if (level) open(LEVELS.find(l => l.id === level) ?? LEVELS[+level - 1], { card: false, first: [] });
else title();
