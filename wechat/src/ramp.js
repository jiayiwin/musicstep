// 音量渐变。官方文档没写音量有渐变方法，有就用它自己的；没有就自己算好每一刻该多响，隔 10 毫秒改一次。
// 游戏只用到四种写法。音头音尾都已经算进波形里，这里管的只是收尾和淡出，隔 10 毫秒足够。
import { ears } from './plat.js';
export function curve(first) {
  let list = [];
  const add = e => {
    list.push(e);
    list.sort((a, b) => a.t - b.t);
  };
  const last = () => list[list.length - 1];
  const at = now => {
    let v = first;
    let t0 = 0;
    let pull = null;
    const here = t => (pull ? pull.v + (v - pull.v) * Math.exp(-(t - t0) / pull.tau) : v);
    for (const e of list) {
      if (e.k === 'ramp') {
        const a = here(t0);
        if (now < e.t) return now <= t0 ? a : a * (e.v / a) ** ((now - t0) / (e.t - t0));
        [v, t0, pull] = [e.v, e.t, null];
      } else {
        if (now < e.t) break;
        v = e.k === 'set' ? e.v : here(e.t);
        [t0, pull] = [e.t, e.k === 'pull' ? e : null];
      }
    }
    return here(Math.max(now, t0));
  };
  return {
    at,
    done: now => !list.length || (now > last().t && (last().k !== 'pull' || now > last().t + last().tau * 9)),
    setValueAtTime: (v, t) => add({ k: 'set', v, t }),
    exponentialRampToValueAtTime: (v, t) => add({ k: 'ramp', v, t }),
    setTargetAtTime: (v, t, tau) => add({ k: 'pull', v, t, tau }),
    cancelScheduledValues: t => (list = list.filter(e => e.t < t)),
  };
}
const HOW = ['setValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime', 'cancelScheduledValues'];
let trust = true;
export const distrust = () => (trust = false); // 方法都在、却不起作用：体检量出来了，以后自己算
export const given = p => HOW.every(k => typeof p[k] === 'function'); // 手机自带这几个方法
export const native = p => trust && given(p);
const busy = new Map(); // 正在走的：参数 → 它的曲线
const hands = new Map();
let timer = 0;
const tick = () => {
  const t = ears().currentTime;
  for (const [p, c] of busy) {
    p.value = c.at(t);
    if (c.done(t)) {
      busy.delete(p);
      hands.delete(p);
    }
  }
  if (!busy.size) {
    clearInterval(timer);
    timer = 0;
  }
};
export function param(p) {
  if (native(p)) return p;
  let h = hands.get(p);
  if (!h) {
    const c = curve(p.value);
    h = {};
    for (const k of HOW)
      h[k] = (...a) => {
        c[k](...a);
        p.value = c.at(ears().currentTime); // 马上生效，等下一跳的话，持续音会先满音量响 10 毫秒
        busy.set(p, c);
        if (!timer) timer = setInterval(tick, 10);
      };
    hands.set(p, h);
  }
  return h;
}
