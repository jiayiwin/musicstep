// 输入：键盘、触屏滑动、手柄、鼠标点画面，统一成「动作」fire(种类, 方向, 是不是长按补出来的, 鼠标点在哪)。
// 种类：move undo restart hint menu ok mute board echo，加上 tap（点一下）any（没有用处的别的键）pad（手柄接上了）
// 键盘长按自己计时，不用系统的重复（各人系统设置不同，手感会不一样）。
const MOVE = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 };
const ACT = {
  KeyZ: 'undo',
  Backspace: 'undo',
  KeyU: 'undo',
  KeyR: 'restart',
  KeyH: 'hint',
  Escape: 'menu',
  Enter: 'ok',
  NumpadEnter: 'ok',
  Space: 'ok',
  KeyM: 'mute',
  KeyB: 'board',
  KeyN: 'echo',
};
const DULL =
  /^(Shift|Control|Alt|Meta|OS|Fn|Caps|Tab|F\d|Print|Scroll|Pause|NumLock|Context|Audio|Volume|Media|Launch|Browser)/; // 不算「任意键」
const FIRST = 260;
const NEXT = 150;
const undoGap = n => (n < 8 ? 110 : 45); // 按住撤销，退过 8 步后加快
export function createInput(target, fire) {
  const held = [];
  let timer = 0;
  let run = 0;
  const stop = () => {
    clearTimeout(timer);
    timer = 0;
    run = 0;
  };
  const repeat = (code, first) => {
    clearTimeout(timer);
    timer = setTimeout(
      () => {
        if (held.at(-1) !== code) return;
        run++;
        emit(code, true);
        repeat(code, false);
      },
      code in MOVE ? (first ? FIRST : NEXT) : first ? 320 : undoGap(run),
    );
  };
  const emit = (code, again) => (code in MOVE ? fire('move', MOVE[code], again) : fire(ACT[code], null, again));
  const typing = e => e.target?.closest?.('input,select,textarea');
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) {
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
        e.preventDefault();
        fire('undo');
      }
      return;
    }
    if (typing(e) && e.code !== 'Escape') return;
    if (!(e.code in MOVE) && !(e.code in ACT)) {
      if (!e.repeat && !DULL.test(e.code)) fire('any');
      return;
    }
    if (e.target?.closest?.('button,a,summary') && /Enter|Space/.test(e.code)) {
      if (e.repeat) e.preventDefault(); // 上一个画面按住没松的，不算按了这个按钮
      return; // 让按钮自己处理
    }
    e.preventDefault();
    if (e.repeat || held.includes(e.code)) return;
    held.push(e.code);
    stop();
    emit(e.code, false);
    if (e.code in MOVE || ACT[e.code] === 'undo') repeat(e.code, true);
  });
  addEventListener('keyup', e => {
    const i = held.indexOf(e.code);
    if (i >= 0) {
      held.splice(i, 1);
      stop();
      const top = held.at(-1);
      if (top && top in MOVE) repeat(top, true);
    }
  });
  addEventListener('blur', () => {
    held.length = 0;
    at.clear();
    stop();
    drop();
  });
  // 触屏：滑满 24 像素立刻走一步，一次滑动只走一步；手指停住 300 毫秒开始连走；中途拐弯，再滑 24 像素算新的一步。
  // 两根手指点一下是退一步，等手抬起来再算：三指截屏也是先落下两根
  let p = null;
  const at = new Map(); // 按着的每根手指，落下时在哪
  let most = 0; // 这一回最多同时按着几根；9 = 挪动过、被打断过，不算「点一下」
  let hold = 0;
  const drop = () => {
    clearTimeout(hold);
    p = null;
  };
  const linger = ms => {
    clearTimeout(hold);
    hold = setTimeout(() => {
      if (!p || p.dir < 0) return;
      fire('move', p.dir, true);
      linger(NEXT);
    }, ms);
  };
  target.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    const now = performance.now();
    for (const [id, o] of at) if (!o.far && now - o.t > 500) at.delete(id); // 早就搁在屏幕上没动的，是握着手机的拇指，不算数
    if (!at.size) most = 0;
    const clear = [...at.values()].every(o => o.far); // 别的手指都已经滑出去过了：接着跟新落下的这根，两个拇指轮流滑也不丢步
    at.set(e.pointerId, { x: e.clientX, y: e.clientY, t: now, far: false });
    most = Math.max(most, at.size);
    try {
      target.setPointerCapture(e.pointerId); // 笔不像手指那样自动锁在画布上，抬在按钮上就收不到了
    } catch {}
    drop();
    if (clear) p = { x: e.clientX, y: e.clientY, id: e.pointerId, t: now, dir: -1 };
  });
  target.addEventListener('pointermove', e => {
    const o = at.get(e.pointerId);
    if (o && Math.hypot(e.clientX - o.x, e.clientY - o.y) > 24) {
      o.far = true;
      most = 9; // 挪动过就不算「点一下」，哪怕另一根已经抬起来了
    }
    if (!p || e.pointerId !== p.id) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    const a = Math.abs(dx);
    const b = Math.abs(dy);
    const far = Math.max(a, b);
    const dir = a > b ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;
    if (dir === p.dir) {
      if (far > 6) {
        p.x = e.clientX;
        p.y = e.clientY;
        linger(300);
      }
      return;
    } // 顺着走：参考点跟着手指，不会多走
    if (far < 24 || far < Math.min(a, b) * 1.25) return;
    p.dir = dir;
    p.x = e.clientX;
    p.y = e.clientY;
    fire('move', dir, false);
    linger(300);
  });
  target.addEventListener('pointerup', e => {
    if (e.pointerType === 'mouse') {
      if (e.button === 0) fire('tap', null, false, [e.clientX, e.clientY]);
      return;
    }
    if (at.delete(e.pointerId) && !at.size && most === 2) fire('undo');
    if (p?.id !== e.pointerId) return;
    if (p.dir < 0 && performance.now() - p.t < 800)
      fire('tap', null, false, e.pointerType === 'pen' ? [e.clientX, e.clientY] : undefined); // 笔尖细，点哪格算哪格；手指只认滑
    drop();
  });
  // 系统把触摸收走了（截屏、来电、边缘手势）：当没发生过
  target.addEventListener('pointercancel', e => {
    if (e.pointerType === 'mouse') return;
    at.delete(e.pointerId);
    most = 9;
    drop();
  });
  target.addEventListener('contextmenu', e => e.preventDefault());
  // 手柄：摇杆推过 .6 算按下，回到 .35 才算松开；一次只认一个方向
  let gp = {};
  let raf = 0;
  let stick = -1;
  const poll = () => {
    const g = [...(navigator.getGamepads?.() ?? [])].find(Boolean);
    if (!g) {
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(poll);
    const [x = 0, y = 0] = g.axes;
    const B = i => g.buttons[i]?.pressed;
    const now = performance.now();
    const a = Math.abs(x);
    const b = Math.abs(y);
    if (Math.max(a, b) < 0.35) stick = -1;
    else if (Math.max(a, b) > 0.6 && Math.max(a, b) > Math.min(a, b) * 1.3)
      stick = a > b ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0;
    const st = {
      0: B(12) || stick === 0,
      1: B(15) || stick === 1,
      2: B(13) || stick === 2,
      3: B(14) || stick === 3,
      undo: B(1) || B(2),
      restart: B(3),
      ok: B(0),
      menu: B(9),
      hint: B(8),
    };
    for (const k in st) {
      const mv = k < 4;
      if (st[k] && !gp[k]) {
        gp[k] = now + (mv ? FIRST : 320);
        mv ? fire('move', +k, false) : fire(k);
      } else if (st[k] && now > gp[k] && (mv || k === 'undo')) {
        gp[k] = now + (mv ? NEXT : 110);
        mv ? fire('move', +k, true) : fire(k, null, true);
      } else if (!st[k]) gp[k] = 0;
    }
  };
  addEventListener('gamepadconnected', () => {
    if (!raf) raf = requestAnimationFrame(poll);
    fire('pad');
  });
  return {
    buzz(ms = 40, k = 0.35) {
      const g = [...(navigator.getGamepads?.() ?? [])].find(Boolean);
      g?.vibrationActuator
        ?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: k, weakMagnitude: k })
        .catch?.(() => {});
    },
  };
}
