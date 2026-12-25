// 一个极小的「网页」：节点、类名、选择器、点击，只有网页版那些画面模块真正用到的几样。
// 流程、教学、提示、过关、组曲都是网页版的原代码，就跑在它上面。怎么排、怎么画在 box.js，长什么样在 dress.js。
import { makeCanvas, now } from './plat.js';

export const vars = {}; // 网页里写在 :root 上的 --xx：颜色和尺寸
export const stir = { flow: true, lift: 0 }; // flow = 有东西变了，下一帧重新排版；lift = 换纸时整页往上走了多少
const change = () => (stir.flow = true);
// box.js 填进来：flush 立刻排一遍版，all 是第几次排版，risen 是一个节点因为滚动往上挪了多少
export const live = { flush() {}, all: 0, risen: () => 0 };
export const gliding = new Set(); // 正在自己滚的几块，hand.js 每一帧推一下

// ---------- 选择器 ----------
// 认得：标签 #名字 .类 [属性] [属性=值] :not(…) :first-child，用空格和 > 连起来
const parsed = new Map();
const ONE = /([\w-]+)|#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:=['"]?([^\]'"]*)['"]?)?\]|:not\(([^)]+)\)|(:first-child)/g;
const one = s => {
  const q = { tag: '', id: '', cls: [], attr: [], not: [], first: false };
  for (const [, tag, id, cls, k, v, not, first] of s.matchAll(ONE)) {
    if (tag) q.tag = tag;
    if (id) q.id = id;
    if (cls) q.cls.push(cls);
    if (k) q.attr.push([k, v]);
    if (not) q.not.push(one(not));
    if (first) q.first = true;
  }
  return q;
};
export function parse(s) {
  if (!parsed.has(s))
    parsed.set(
      s,
      s.split(',').map(t => {
        const out = [];
        let near = false;
        for (const p of t.trim().split(/\s+/)) p === '>' ? (near = true) : (out.push({ ...one(p), near }), (near = false));
        return out;
      }),
    );
  return parsed.get(s);
}
const has = (n, [k, v]) => (k === 'hidden' ? n.hidden : n.attr[k] !== undefined && (v === undefined || n.attr[k] === v));
const fits = (n, q) =>
  (!q.tag || n.tag === q.tag) &&
  (!q.id || n.id === q.id) &&
  q.cls.every(c => n.cls.has(c)) &&
  q.attr.every(a => has(n, a)) &&
  !q.not.some(p => fits(n, p)) &&
  (!q.first || (!!n.up && n.up.children[0] === n));
function climbs(n, chain, i) {
  if (!fits(n, chain[i])) return false;
  if (!i) return true;
  if (chain[i].near) return !!n.up && climbs(n.up, chain, i - 1);
  for (let q = n.up; q; q = q.up) if (climbs(q, chain, i - 1)) return true;
  return false;
}
export const matches = (n, chain) => climbs(n, chain, chain.length - 1);

// ---------- 节点 ----------
const px = v => parseFloat(v) || 0;
class Css {
  constructor(n) {
    this.n = n;
  }
  setProperty(k, v) {
    const { n } = this;
    if (k === '--feed') return void (stir.lift = px(v));
    const box = n === html ? vars : (n.vars ??= {});
    const key = k.slice(2);
    const val = String(v);
    if (box[key] === val) return;
    box[key] = val;
    change();
  }
  set cssText(s) {
    for (const [, k, v] of s.matchAll(/(--[\w-]+):([^;]+)/g)) this.setProperty(k, v);
  }
  // 只挪地方的，不用重新排版
  set transform(s) {
    const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(s);
    [this.n.tx, this.n.ty] = m ? [+m[1], +m[2]] : [0, 0];
  }
  set transformOrigin(s) {
    this.n.org = s.split(/\s+/).map(v => px(v) / 100);
  }
  set left(s) {
    this.n.along = px(s) / 100; // 占上一层宽度的几分之几
  }
  set opacity(v) {
    if (this.n.dim === +v) return;
    this.n.dim = +v;
    this.n.stain();
  }
  set bottom(s) {
    if (this.n.low === px(s)) return;
    this.n.low = px(s);
    change();
  }
}
const kebab = v => String(v ?? '');
export class Node {
  constructor(tag) {
    Object.assign(this, { tag, kids: [], up: null, cls: new Set(), attr: {}, heard: [], vars: null, tx: 0, ty: 0, org: null, along: 0, dim: 1, low: 0 });
    Object.assign(this, { x: 0, y: 0, w: 0, h: 0, seen: 0, s: null, pic: null, layer: null, roll: null, full: 0, sc: 0 });
    Object.assign(this, { off: false, still: false, dead: false, _value: '', _checked: false, onclick: null, oninput: null, onchange: null, tabIndex: 0, title: '', type: '' });
    this.style = new Css(this);
    const names = this.cls;
    const put = (c, on) => {
      if (names.has(c) === on) return;
      on ? names.add(c) : names.delete(c);
      change();
    };
    this.classList = {
      add: (...l) => l.forEach(c => put(c, true)),
      remove: (...l) => l.forEach(c => put(c, false)),
      toggle: (c, on = !names.has(c)) => (put(c, !!on), !!on),
      replace: (a, b) => names.has(a) && (put(a, false), put(b, true), true),
      contains: c => names.has(c),
    };
  }
  // 它画在哪一张图层上，那一张要重画
  stain() {
    for (let q = this; q; q = q.up) if (q.layer) return void (q.layer.stale = true);
  }
  get id() {
    return this.attr.id ?? '';
  }
  set id(v) {
    this.attr.id = v;
    ids.set(v, this);
    change();
  }
  get className() {
    return [...this.cls].join(' ');
  }
  set className(v) {
    const next = kebab(v).split(/\s+/).filter(Boolean);
    if (next.length === this.cls.size && next.every(c => this.cls.has(c))) return;
    this.cls.clear();
    next.forEach(c => this.cls.add(c));
    change();
  }
  get hidden() {
    return this.off;
  }
  set hidden(v) {
    if (this.off === !!v) return;
    this.off = !!v;
    change();
  }
  get inert() {
    return this.still;
  }
  set inert(v) {
    this.still = !!v;
  }
  get disabled() {
    return this.dead;
  }
  set disabled(v) {
    if (this.dead === !!v) return;
    this.dead = !!v;
    change();
  }
  get value() {
    return this._value;
  }
  set value(v) {
    this._value = v;
    change();
  }
  get checked() {
    return this._checked;
  }
  set checked(v) {
    this._checked = !!v;
    change();
  }
  get dataset() {
    return { by: this.attr['data-by'] };
  }
  setAttribute(k, v) {
    if (this.attr[k] === kebab(v)) return;
    k === 'id' ? (this.id = v) : k === 'class' ? (this.className = v) : (this.attr[k] = kebab(v));
    change();
  }
  getAttribute(k) {
    return this.attr[k] ?? null;
  }

  // ---------- 一家子 ----------
  get children() {
    return this.kids.filter(k => k instanceof Node);
  }
  get firstChild() {
    return this.kids[0] ?? null;
  }
  get lastChild() {
    return this.kids[this.kids.length - 1] ?? null;
  }
  get firstElementChild() {
    return this.children[0] ?? null;
  }
  get textContent() {
    return this.kids.map(k => (k instanceof Node ? k.textContent : k)).join('');
  }
  set textContent(v) {
    const t = kebab(v);
    if (this.kids.length === (t ? 1 : 0) && (!t || this.kids[0] === t)) return;
    this.replaceChildren(...(t ? [t] : []));
  }
  adopt(list) {
    return list
      .filter(k => k !== '')
      .map(k => {
        if (typeof k !== 'object') return String(k);
        if (!(k instanceof Node)) k = leaf(k);
        k.remove();
        k.up = this;
        return k;
      });
  }
  append(...list) {
    this.kids.push(...this.adopt(list));
    change();
  }
  prepend(...list) {
    this.kids.unshift(...this.adopt(list));
    change();
  }
  replaceChildren(...list) {
    const old = this.kids;
    this.kids = [];
    for (const k of old) if (k instanceof Node) k.up = null;
    this.append(...list);
  }
  replaceWith(n) {
    const { up } = this;
    if (!up) return;
    const i = up.kids.indexOf(this);
    this.remove();
    const [k] = up.adopt([n]);
    up.kids.splice(i, 0, k);
    change();
  }
  remove() {
    if (!this.up) return;
    const { kids } = this.up;
    kids.splice(kids.indexOf(this), 1);
    this.up = null;
    change();
  }
  querySelectorAll(s) {
    const list = parse(s);
    const out = [];
    const walk = n => {
      for (const k of n.children) {
        if (list.some(chain => matches(k, chain))) out.push(k);
        walk(k);
      }
    };
    walk(this);
    return out;
  }
  querySelector(s) {
    return this.querySelectorAll(s)[0] ?? null;
  }

  // ---------- 事件 ----------
  addEventListener(type, f, o) {
    this.heard.push([type, f, o === true || !!o?.capture]);
  }
  emit(type, e = {}) {
    for (const [t, f] of [...this.heard]) if (t === type) f({ target: this, preventDefault() {}, ...e });
  }
  click() {
    press(this, 0);
  }
  focus() {
    document.activeElement = this;
  }
  setPointerCapture() {}

  // ---------- 量尺寸：先把版排好再答 ----------
  get on() {
    live.flush();
    return this.seen === live.all;
  }
  get offsetWidth() {
    return this.on ? this.w : 0;
  }
  get offsetHeight() {
    return this.on ? this.h : 0;
  }
  get clientWidth() {
    return this.offsetWidth;
  }
  get clientHeight() {
    return this.offsetHeight;
  }
  get scrollHeight() {
    return this.on ? Math.max(this.full, this.h) : 0;
  }
  get offsetTop() {
    if (!this.on) return 0;
    let q = this.up;
    while (q && !q.s?.sc) q = q.up;
    return this.y - (q?.y ?? 0);
  }
  getBoundingClientRect() {
    const none = { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
    if (!this.on) return none;
    const [x, y] = [this.x + this.tx, this.y + this.ty - live.risen(this)];
    return { left: x, top: y, right: x + this.w, bottom: y + this.h, width: this.w, height: this.h };
  }
  get scrollTop() {
    return this.sc;
  }
  set scrollTop(v) {
    if (stir.flow) live.flush();
    this.slide = null;
    const to = Math.min(Math.max(0, this.full - this.h), Math.max(0, v));
    if (to === this.sc) return;
    this.sc = to;
    Promise.resolve().then(() => this.emit('scroll')); // 网页里，程序翻的也会通知一声
  }
  scrollTo({ top, behavior }) {
    if (behavior !== 'smooth') return void (this.scrollTop = top);
    live.flush();
    this.slide = { from: this.sc, to: Math.min(Math.max(0, this.full - this.h), Math.max(0, top)), at: now(), ms: 340 };
    gliding.add(this);
  }
}

// 一块印好的画布，包成一个节点
export const leaf = c => Object.assign(new Node('canvas'), { pic: c });

// ---------- 整页 ----------
const ids = new Map();
const html = new Node('html');
export const document = {
  documentElement: html,
  body: new Node('body'),
  activeElement: null,
  hidden: false,
  title: '',
  createElement: tag => (tag === 'canvas' ? makeCanvas() : new Node(tag)),
  getElementById: id => ids.get(id) ?? null,
  querySelectorAll: s => document.body.querySelectorAll(s),
};
html.append(document.body);
// 打包时把 page.html 变成一棵树 [标签, 属性, ...孩子]，这里照着建节点
export function plant([tag, attr, ...kids]) {
  const n = new Node(tag);
  for (const [k, v] of Object.entries(attr)) {
    if (k === 'hidden') n.off = true;
    else n.setAttribute(k, v);
    if (k === 'type') n.type = v;
  }
  n.append(...kids.map(k => (typeof k === 'string' ? k : plant(k))));
  return n;
}
// 点一下：从最外层往里问一遍（谁都可以拦下），再从里往外响应。detail = 0 是代码自己点的
export function press(node, detail = 1) {
  const path = [];
  for (let q = node; q; q = q.up) path.push(q);
  if (path.some(q => q.dead)) return;
  let halt = false;
  let kept = false;
  const e = { type: 'click', target: node, detail, preventDefault: () => (kept = true), stopPropagation: () => (halt = true) };
  const run = (q, early) => {
    for (const [t, f, c] of [...q.heard]) if (t === 'click' && c === early) f(e);
  };
  for (let i = path.length; i--; ) {
    run(path[i], true);
    if (halt) return;
  }
  for (const q of path) {
    run(q, false);
    q.onclick?.(e);
    if (halt) return;
  }
  const tick = !kept && path.find(q => q.tag === 'label')?.querySelector('[type=checkbox]');
  if (tick) {
    tick.checked = !tick.checked;
    tick.onchange?.({ target: tick });
  }
}
