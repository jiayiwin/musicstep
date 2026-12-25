// 打包：共用的模块取自 ../src（按 patches.mjs 换掉几处），小游戏自己的取自 src/，拼成一个 game/game.js。
// 用法：ESBUILD=<esbuild 的路径> node tools/pack.mjs [--release]　　新语法由 esbuild 降到老手机也认的写法；开发者工具里的「ES6 转 ES5」不用开。
// --release 是送审、上线用的：没有「真机体检」，出错时说给玩家听的话。平时打的是试玩包
// --print 只把打好的代码印出来，不写进 game/（测试用）
import { readFileSync, writeFileSync, writeSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, normalize } from 'node:path';
import { patch, PATCHES, WEB2 } from './patches.mjs';
import { strangers } from '../../tools/names.mjs';
import { tree } from './leaf.mjs';
const here = join(import.meta.dirname, '..');
const trial = !process.argv.includes('--release');
const web2 = process.argv.includes('--web2'); // 测试用的一份，见 patches.mjs 里的 WEB2
// 原来的模块里写的这些浏览器名字，换成转接层给的
const SHIM = {
  document: '$d.document',
  localStorage: '$p.disk',
  performance: '{now:$p.now}',
  addEventListener: '$p.hear',
  navigator: '{getGamepads:$p.pads}',
  Path2D: '$p.Path',
};
const OWN = new Set(['wx', 'GameGlobal', 'BUILD', 'TRIAL']);
const order = [];
const state = new Map();
const given = new Map();
const used = {};
const texts = {};
const MADE = { 'leaf.js': () => `export const TREE = ${JSON.stringify(tree(readFileSync(join(here, '../src/page.html'), 'utf8')))};\n` }; // 打包时现做的
function visit(f) {
  if (state.get(f) === 'done') return;
  if (state.get(f) === 'open') throw Error('循环引用 ' + f);
  state.set(f, 'open');
  const own = f in MADE || existsSync(join(here, 'src', f));
  const raw = MADE[f]?.() ?? readFileSync(join(here, own ? 'src' : '../src', f), 'utf8').replaceAll('\r\n', '\n');
  let t = web2 && WEB2[f] ? patch(f, raw, WEB2[f]) : own ? raw : patch(f, raw);
  texts[f] = t;
  const heads = [];
  const names = [];
  const code = t.replace(/\/\/.*$/gm, '').replace(/'(?:\\.|[^'\\\n])*'/g, "''");
  if (!own)
    for (const k in SHIM)
      if (new RegExp(`(^|[^.\\w$])${k}\\b(?!:)`, 'm').test(code)) {
        visit(k === 'document' ? 'dom.js' : 'plat.js');
        heads.push(`const ${k}=${SHIM[k].replaceAll('$p', '$m["plat.js"]').replaceAll('$d', '$m["dom.js"]')};`);
        (used[k] ??= []).push(f);
      }
  const lost = strangers(t).filter(k => !OWN.has(k));
  if (lost.length) throw Error(`${f} 用了 ${lost.join('、')}，没声明也没导入`);
  const brought = [...t.matchAll(/^import\s+\{([^}]*)\}/gm)].flatMap(m => m[1].split(',').map(s => s.trim().split(/\s+as\s+/).pop()));
  if (own && f !== 'dom.js') for (const k in SHIM) if (!brought.includes(k) && !new RegExp(`(const|let|function) ${k}\\b`).test(code) && new RegExp(`(^|[^.\\w$'])${k}\\b(?!:)`, 'm').test(code)) throw Error(`${f} 直接用了浏览器的 ${k}，小游戏里没有`);
  t = t.replace(/^import\s+(?:(\{[^}]*\}|\*\s+as\s+[\w$]+)\s+from\s+)?'(\.[^']+)';?[^\S\n]*$/gm, (_, list, p) => {
    const g = normalize(join(dirname(f), p));
    visit(g);
    if (!list) return ''; // 只要它跑一遍
    if (list[0] === '*') {
      heads.push(`const ${list.split(/\s+/).pop()}=$m[${JSON.stringify(g)}];`);
      return '';
    }
    for (const q of list.slice(1, -1).split(',').map(s => s.trim()).filter(Boolean)) {
      const n = q.split(/\s+as\s+/)[0];
      if (!given.get(g).includes(n)) throw Error(`${f} 要从 ${g} 导入 ${n}，但它没有导出这个名字`);
    }
    heads.push(`const ${list.replace(/\s+as\s+/g, ':')}=$m[${JSON.stringify(g)}];`);
    return '';
  });
  t = t.replace(/^export\s+(const|let|function|async function|class)\s+([\w$]+)/gm, (_, k, n) => (names.push(n), `${k} ${n}`));
  t = t.replace(/^export\s+\{([^}]*)\};?[^\S\n]*$/gm, (_, l) => (names.push(...l.split(',').map(s => s.trim()).filter(Boolean)), ''));
  const left = t.match(/^\s*(import|export)\s.*/m);
  if (left) throw Error(`${f} 里有没处理的导入导出：${left[0]}`);
  given.set(f, names);
  order.push(`$m[${JSON.stringify(f)}]=(()=>{${heads.join('')}\n${t}\nreturn{${names.join(',')}}})();`);
  state.set(f, 'done');
}
visit('plat.js');
visit('main.js');
for (const f in PATCHES) if (!state.has(f)) throw Error('没用上的改动：' + f);

// 显卡接口：press、view、check 里用到的每个名字，gl1.js 的单子上都要有
const gl1 = texts['gl1.js'];
const list = k => new Set(gl1.match(new RegExp(`${k} =\\n?\\s*'([^']+)'`))[1].split(' '));
const has = new Set([...list('CALLS'), ...list('NAMES'), ...[...gl1.matchAll(/\bG\.(\w+) =/g)].map(m => m[1])]);
for (const f of web2 ? [] : ['press.js', 'view.js', 'glass.js', 'bench.js', 'check.js'])
  for (const [, k] of (texts[f] ?? '').matchAll(/\bgl\.(\w+)/g)) if (!has.has(k)) throw Error(`${f} 用了 gl.${k}，gl1.js 的单子上没有`);

// 老手机的引擎可能没有这几个方法，补上
const FILL = `for(const T of [Array,Float32Array,Uint8Array,String])if(!T.prototype.at)Object.defineProperty(T.prototype,'at',{configurable:true,writable:true,value:function(i){return this[i<0?this.length+i:i]}});
for(const [k,f] of [['findLast',function(f){for(let i=this.length;i--;)if(f(this[i],i,this))return this[i]}],['findLastIndex',function(f){for(let i=this.length;i--;)if(f(this[i],i,this))return i;return -1}],['flat',function(n=1){return n<1?[...this]:[].concat(...this.map(q=>Array.isArray(q)?q.flat(n-1):[q]))}]])if(!Array.prototype[k])Object.defineProperty(Array.prototype,k,{configurable:true,writable:true,value:f});
if(!Array.prototype.flatMap)Object.defineProperty(Array.prototype,'flatMap',{configurable:true,writable:true,value:function(f){return [].concat(...this.map(f))}});
if(!Object.fromEntries)Object.defineProperty(Object,'fromEntries',{configurable:true,writable:true,value:function(l){const o={};for(const [k,v] of l)o[k]=v;return o}});
if(!String.prototype.replaceAll)Object.defineProperty(String.prototype,'replaceAll',{configurable:true,writable:true,value:function(a,b){return this.split(a).join(b)}});`;
const when = new Date().toLocaleString('sv', { timeZone: 'Asia/Shanghai' }).slice(5, 16);
const raw = `// 由 tools/pack.mjs 生成，别手改\n'use strict';\nconst BUILD=${JSON.stringify(when)};\nconst TRIAL=${trial};\ntry{${FILL}\n(()=>{const $m={};\n${order.join('\n')}\n})();}catch(e){console.error(e);wx.showModal({title:TRIAL?'没启动起来，请截图发回来':'没启动起来',content:TRIAL?(e+'\\n'+String(e&&e.stack||'').replace(String(e),'')).slice(0,700):'把微信更新到最新版，再打开试试',showCancel:false,success(){},fail(){}});}`;
const exe = process.env.ESBUILD ?? (process.platform === 'win32' ? 'esbuild.exe' : 'esbuild');
const js = execFileSync(exe, ['--target=chrome64,ios12', '--supported:async-await=false', '--charset=utf8', '--log-level=warning'], { input: raw, encoding: 'utf8', maxBuffer: 1 << 26 });
const fresh = js.replace(/\/\/.*$/gm, '').match(/\?\?|\?\.(?!\d)|\|\|=|catch\s*\{|\basync (function|\()|\bawait /);
if (fresh) throw Error('还有没降下来的新语法：' + js.slice(fresh.index - 40, fresh.index + 40));
if (web2 || process.argv.includes('--print')) {
  writeSync(1, js);
  process.exit();
}
writeFileSync(join(here, 'game/game.js'), js);
writeFileSync(join(here, 'game/game.json'), JSON.stringify({ deviceOrientation: 'portrait', showStatusBar: false }, null, 2) + '\n');
console.log(`game.js ${(Buffer.byteLength(js) / 1024).toFixed(0)} KB，${order.length} 个模块，编号 ${when}${trial ? '' : '，送审用'}；转接：${Object.entries(used).map(([k, v]) => `${k}（${v.map(f => f.slice(0, -3)).join('、')}）`).join(' ')}`);
