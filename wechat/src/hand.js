// 手指。落在按钮上是点，落在长纸上是翻，落在滑块上是拖；别的都交给 input.js，算走步。
import { fire, listenTouch, now } from './plat.js';
import { document, press, gliding } from './dom.js';
import { hit } from './box.js';

const SLOP = 12; // 挪过这么远就不算「点一下」
const SWIPE = 24; // 从按钮上滑出去这么远，算走步
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const on = new Map(); // 按在界面上的手指 → 按着谁、从哪开始
export const deaf = { now: false }; // 体检自己在走的时候，碰屏幕不算

const climb = (n, f) => {
  for (let q = n; q; q = q.up) if (f(q)) return q;
  return null;
};
const button = n => climb(n, q => q.tag === 'button' || q.tag === 'label' || q.tag === 'input' || !!q.onclick);
const long = n => climb(n, q => q.s?.sc && q.full > q.h + 0.5);
const sink = (q, down) => {
  if (!q.b || q.b.down === down) return;
  q.b.down = down;
  q.b.stain();
};
const turn = (n, y) => {
  const to = clamp(y, 0, Math.max(0, n.full - n.h));
  if (to === n.sc) return false;
  n.sc = to;
  n.emit('scroll');
  return true;
};
// 滑块：手指在哪，值就到哪
function pull(n, x) {
  const { left, width } = n.getBoundingClientRect();
  const [lo, hi, step] = ['min', 'max', 'step'].map(k => +n.attr[k]);
  const v = clamp(lo + ((x - left - 10) / (width - 20)) * (hi - lo), lo, hi);
  const to = String(+(Math.round(v / step) * step).toFixed(2));
  if (to === String(n.value)) return;
  n.value = to;
  n.oninput?.({ target: n });
}
const board = (type, t) => fire('board ' + type, { pointerId: t.id, pointerType: 'touch', clientX: t.x, clientY: t.y, button: 0 });

function down(t) {
  if (deaf.now) return;
  fire('pointerdown', { pointerType: 'touch' });
  const n = hit(t.x, t.y);
  if (!n || n.id === 'board') return void board('pointerdown', t);
  if (n.poke) return void n.poke(t.x, t.y); // 体检那一页自己管自己的按钮
  const q = { n, b: button(n), host: long(n), x: t.x, y: t.y, far: false, stop: false, past: [] };
  on.set(t.id, q);
  if (q.host && gliding.has(q.host)) {
    q.stop = Math.abs(q.host.slide?.v ?? 1) > 0.05; // 正滚着的时候按住：是要它停下，不是要点它
    q.host.slide = null;
    gliding.delete(q.host);
  }
  if (q.b?.tag === 'input' && q.b.type === 'range') {
    q.slider = q.b;
    pull(q.slider, t.x);
  } else if (!q.stop) sink(q, true);
}
function move(t) {
  const q = on.get(t.id);
  if (!q) return void (deaf.now || board('pointermove', t));
  if (q.slider) return void pull(q.slider, t.x);
  const far = Math.hypot(t.x - q.x, t.y - q.y);
  if (!q.far && far > SLOP) {
    q.far = true;
    sink(q, false);
    if (q.host) q.from = { y: t.y, sc: q.host.sc };
  }
  if (!q.far) return;
  if (q.host) {
    turn(q.host, q.from.sc + q.from.y - t.y);
    q.past.push([t.at, t.y]);
  } else if (far > SWIPE && !document.getElementById('board').still && !document.getElementById('play').hidden) {
    // 从底下的按钮上起手一滑，也是要走步
    on.delete(t.id);
    board('pointerdown', { id: t.id, x: q.x, y: q.y });
    board('pointermove', t);
  }
}
// 松手那一刻手指有多快，看最后十分之一秒。past 是一路上的 [时刻, 高度]，最后一个是松手。两种算法，各有怕的：
// 从这十分之一秒里的头一下算起：手机一卡，中间几下并成一下，就少算了
// 把十分之一秒以前的位置按比例补出来：拖一段、停一停再甩，停着的那会儿也算进去了
// 所以取大的。只有自己的钟可看时（real 是假的），攒着的几下会挤在同一毫秒里，前一种会算得飞起来，只用后一种
function pace(past, real) {
  const [t1, y1] = past[past.length - 1];
  const since = t1 - 100;
  const i = past.findIndex(([at]) => at >= since);
  const [tb, yb] = past[i];
  const near = (yb - y1) / Math.max(16, t1 - tb);
  if (!i) return near;
  const [ta, ya] = past[i - 1];
  const even = (ya + ((yb - ya) * (since - ta)) / (tb - ta) - y1) / 100;
  return real && Math.abs(near) > Math.abs(even) ? near : even;
}
function up(t, lost) {
  const q = on.get(t.id);
  if (!q) deaf.now || board(lost ? 'pointercancel' : 'pointerup', t);
  else {
    on.delete(t.id);
    sink(q, false);
    if (q.far && q.host && !lost) {
      const v = clamp(pace([...q.past, [t.at, t.y]], t.real), -4, 4);
      if (Math.abs(v) > 0.1) {
        q.host.slide = { v, at: now() };
        gliding.add(q.host);
      }
    }
    // 按着的那个还在原处才算点到：别的手指可能已经把这一页换走了
    const there = hit(q.x, q.y);
    if (!lost && !q.far && !q.slider && !q.stop && (q.b ? button(there) === q.b : there === q.n)) press(q.n, 1);
  }
  fire('pointerup', { pointerType: 'touch' });
}
export function letAllGo() {
  for (const q of on.values()) sink(q, false);
  on.clear();
}
// 松手以后接着滚一段，慢慢停；点卷名是滑过去
export function coast() {
  const t = now();
  for (const n of gliding) {
    const q = n.slide;
    if (!q) {
      gliding.delete(n);
      continue;
    }
    if (q.ms) {
      const k = Math.min(1, (t - q.at) / q.ms);
      turn(n, q.from + (q.to - q.from) * (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2));
      if (k >= 1) (n.slide = null), gliding.delete(n);
      continue;
    }
    const dt = Math.min(64, t - q.at);
    if (dt < 1) continue; // 松手和这一帧挤在同一毫秒
    q.at = t;
    const go = q.v * dt;
    q.v *= Math.exp(-dt / 325);
    if (!turn(n, n.sc + go) || Math.abs(q.v) < 0.02) (n.slide = null), gliding.delete(n);
  }
}
export const listen = guard => listenTouch({ down: guard(down), move: guard(move), up: guard(up) });
