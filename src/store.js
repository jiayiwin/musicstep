// 存档。浏览器禁止本地存储时（隐私模式、嵌入页面）退回内存，游戏照常能玩。
const KEY = 'duiwei.v1';
const fresh = () => ({
  v: 1,
  era: 0, // 清空过几次
  solved: {},
  seen: {},
  last: null,
  now: null,
  opts: { music: 0.8, fx: 0.8, arrows: true, clear: false, move: 'auto', all: false, buzz: true }, // move：动画 auto 跟着系统，less 少点，full 全放
});
const pack = path => path.map(u => 'URDL'[u]).join('');
const unpack = s => [...s].map(c => 'URDL'.indexOf(c)).filter(u => u >= 0);
// 存档坏了一角就只丢那一角，不能让整个游戏打不开
const plain = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const text = x => (typeof x === 'string' ? x : null);
function mend(d) {
  const f = fresh();
  f.era = Number.isInteger(d.era) ? d.era : 0;
  for (const [id, r] of Object.entries(plain(d.solved))) {
    const p = text(r?.p);
    if (!p || unpack(p).length !== p.length) continue;
    const tape = r.l?.tape;
    const think = r.l?.pause ?? null;
    const whole =
      Array.isArray(r.l?.tried) &&
      r.l.tried.every(e => Number.isInteger(e) && e >= 0) &&
      (!think || (Array.isArray(think) && think.length === 2 && think.every(q => Number.isInteger(q) && q >= 0))) &&
      (!tape || (Array.isArray(tape) && tape.every(u => [0, 1, 2, 3].includes(u))));
    f.solved[id] = { n: p.length, p, a: text(r.a) ?? p, l: whole ? r.l : null };
  }
  for (const k in f.opts)
    if (typeof d.opts?.[k] === typeof f.opts[k] && d.opts[k] >= 0 && d.opts[k] <= 1) f.opts[k] = d.opts[k];
  if (['less', 'full'].includes(d.opts?.move)) f.opts.move = d.opts.move;
  else if (d.opts?.calm === true) f.opts.move = 'less'; // 旧存档里叫 calm
  f.seen = plain(d.seen);
  f.last = text(d.last);
  if (text(d.now?.id) && text(d.now?.p)) f.now = { id: d.now.id, p: d.now.p };
  return f;
}
const read = () => {
  const d = JSON.parse(localStorage.getItem(KEY));
  return d?.v === 1 ? mend(d) : null;
};
// 同时开着两个标签页时，写之前先把另一页解开的关并进来，步数少的留下；那边清空过，就跟着清空
function merge() {
  let d = null;
  try {
    d = read();
  } catch {}
  if (!d || d.era < store.data.era) return;
  if (d.era > store.data.era) {
    store.data = d;
    return;
  }
  for (const [id, r] of Object.entries(d.solved)) if (!(store.data.solved[id]?.n <= r.n)) store.data.solved[id] = r;
  store.data.seen = { ...d.seen, ...store.data.seen };
  if (!ok) return; // 上一次没存进去：手上的设置比存着的新，别拿旧的盖掉
  const was = JSON.stringify(store.data.opts);
  store.data.opts = d.opts; // 设置以存着的为准：要改的走 store.set
  if (JSON.stringify(d.opts) !== was) store.heed();
}
let ok = true;
export const store = {
  data: fresh(),
  get persistent() {
    return ok;
  },
  heed() {}, // 另一页改了设置，这一页跟着变：音量、画面。app.js 来填
  load() {
    try {
      store.data = read() ?? store.data;
    } catch (e) {
      ok = e instanceof SyntaxError; // 内容坏了还能重新存；读都不让读，才是真的存不了
    }
    return store.data;
  },
  save(over = false) {
    if (!over) merge();
    try {
      localStorage.setItem(KEY, JSON.stringify(store.data));
      ok = true;
    } catch {
      ok = false; // 存不下来就只留在内存里，这一次照常玩
    }
  },
  // 改一项设置。先跟上另一页改过的，再写自己这一项
  set(k, v) {
    merge();
    store.data.opts[k] = v;
    store.save(true);
  },
  // 留两条解：p = 最短的一条（步数相同留最新的），a = 第一次解出来的那条，终曲要用。l = p 那一局的痕迹，印在海报上
  solve(id, path, log = null) {
    merge();
    const old = store.data.solved[id];
    const p = pack(path);
    store.data.solved[id] = old && old.n < p.length ? old : { n: p.length, p, a: old?.a ?? p, l: log };
    store.data.now = null;
    store.save();
  },
  // 走到一半也存着，关掉网页再回来还在原地
  keep(id, path) {
    store.data.now = path.length ? { id, p: pack(path) } : null;
    store.save();
  },
  half: id => (store.data.now?.id === id ? unpack(store.data.now.p) : []),
  log: id => store.data.solved[id]?.l ?? null,
  path: id => (store.data.solved[id] ? unpack(store.data.solved[id].p) : null),
  firstPath: id => (store.data.solved[id] ? unpack(store.data.solved[id].a ?? store.data.solved[id].p) : null),
  reset() {
    merge(); // 先跟上另一页清空过的次数，不然两页的次数一样，那边会把旧进度写回来
    const { opts, era } = store.data;
    store.data = { ...fresh(), opts, era: era + 1 };
    store.save(true);
  },
};
