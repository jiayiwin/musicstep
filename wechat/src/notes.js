// 音色库。音都提前算好、压成 mp3 放在包里（tools/notes.mjs），用到哪个解哪个。
// 每个文件开头埋了一个脉冲，解开以后找到它，就知道音从哪一点开始：各家解码器在前面多塞的空白长短不一样。
import { SHELF } from './shelf.js';
import { VOICES, FX } from './synth.js';
import { ears, load, remark } from './plat.js';
const GAP = 0.06; // 音在脉冲后面多久
const LOOK = 0.095; // 脉冲一定在这之前
const bank = new Map(); // 键 → { b: 解开的波形, at: 从第几秒放 }
const asked = new Set();
const queue = [];
const packed = new Set(SHELF);
export const stat = { ms: [], lead: new Set(), slow: 0, bad: 0 };
let busy = 0;
export const has = k => bank.has(k);
export const note = (n, m) => bank.get(n + m);
const lately = new Set(); // 最近要过的音，新的排在后头
// 内存告急：只留音效和最近要过的几十个，别的扔掉，下回要用再解。解开的音一个不到 1 兆，一百来个就不是小数目
export function thin() {
  const keep = new Set([...Object.keys(FX), ...[...lately].slice(-60)]);
  for (const k of [...bank.keys()]) if (!keep.has(k)) (bank.delete(k), asked.delete(k));
  return bank.size;
}
export function ask(n, m = '') {
  lately.delete(n + m);
  lately.add(n + m);
  if (asked.has(n + m)) return;
  asked.add(n + m);
  queue.push([n, m]);
}
function find(b) {
  const x = b.getChannelData(0);
  let at = 0;
  let top = 0;
  for (let i = 0, n = Math.min(x.length, Math.round(LOOK * b.sampleRate)); i < n; i++) {
    const v = x[i] < 0 ? -x[i] : x[i];
    if (v > top) [at, top] = [i, v];
  }
  stat.lead.add(Math.round((at / b.sampleRate - 0.04) * 48000));
  return at / b.sampleRate + GAP;
}
const soon = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('等了 6 秒没回音')), 6000))]);
const decode = data =>
  new Promise((ok, no) => {
    const r = ears().decodeAudioData(data, ok, no);
    r?.then?.(ok, no);
  });
// 包里没有，或者解不开：当场算
function make(n, m) {
  const c = ears();
  const t = Date.now();
  const [L, R] = VOICES[n] ? VOICES[n](c.sampleRate, m) : FX[n](c.sampleRate);
  const b = c.createBuffer(2, L.length, c.sampleRate);
  [L, R].forEach((w, i) => (typeof b.copyToChannel === 'function' ? b.copyToChannel(w, i, 0) : b.getChannelData(i).set(w)));
  stat.slow += Date.now() - t;
  return { b, at: 0 };
}
// 每一帧叫一次：一次只开一个，免得画面卡
export function pump() {
  if (busy > 1 || !queue.length || !ears()) return;
  const [n, m] = queue.shift();
  const k = n + m;
  if (!packed.has(k)) {
    bank.set(k, make(n, m));
    return;
  }
  busy++;
  const t = Date.now();
  soon(load(`snd/${k}.mp3`).then(decode))
    .then(b => {
      bank.set(k, { b, at: find(b) });
      stat.ms.push(Date.now() - t);
    })
    .catch(e => {
      if (!stat.bad++) remark('解不开 ' + k, e); // 只记头一个，一共几个体检里有
      bank.set(k, make(n, m));
    })
    .then(() => busy--);
}
export const waiting = () => queue.length + busy;
