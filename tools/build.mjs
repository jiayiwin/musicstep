// 把模块、样式、页面拼成一个 HTML。没有依赖：按导入顺序内联每个模块，用闭包隔开。
// 写法上的约定（不合就报错，不会悄悄打出坏包）：一条 export 只声明一个名字；不许循环引用；导入的名字必须真的导出过；
// 用到的名字必须声明过或者导入过。
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { strangers } from './names.mjs';

const src = join(import.meta.dirname, '../src');
const read = f => readFileSync(join(src, f), 'utf8').replaceAll('\r\n', '\n');
const order = [];
const state = new Map();
const given = new Map();

function visit(f) {
  if (state.get(f) === 'done') return;
  if (state.get(f) === 'open') throw Error('循环引用 ' + f);
  state.set(f, 'open');
  const heads = [];
  const names = [];
  let t = read(f);
  const lost = strangers(t);
  if (lost.length) throw Error(`${f} 用了 ${lost.join('、')}，却没声明也没导入。浏览器自带的，就加进 names.mjs 的名单`);
  t = t.replace(/^import\s+(?:(\{[^}]*\})|\*\s+as\s+([\w$]+))\s+from\s+'(\.[^']+)';?[^\S\n]*$/gm, (_, list, all, p) => {
    const g = normalize(join(dirname(f), p));
    const key = `$m[${JSON.stringify(g)}]`;
    visit(g);
    if (all) {
      heads.push(`const ${all}=${key};`);
      return '';
    }
    for (const q of list
      .slice(1, -1)
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)) {
      const n = q.split(/\s+as\s+/)[0];
      if (!given.get(g).includes(n)) throw Error(`${f} 要从 ${g} 导入 ${n}，但它没有导出这个名字`);
    }
    heads.push(`const ${list.replace(/\s+as\s+/g, ':')}=${key};`);
    return '';
  });
  t = t.replace(/^export\s+(const|let|function|async function|class)\s+([\w$]+)(\s*[,;])?/gm, (_, k, n, more) => {
    if (more) throw Error(`${f} 里 export ${k} ${n} 后面还跟着别的名字，或者没有赋值；一条只声明一个`);
    names.push(n);
    return `${k} ${n}`;
  });
  t = t.replace(/^export\s+\{([^}]*)\};?[^\S\n]*$/gm, (_, list) => {
    names.push(
      ...list
        .split(',')
        .map(s => s.trim())
        .filter(Boolean),
    );
    return '';
  });
  const left = t.match(/^\s*(import|export)\s.*/m);
  if (left) throw Error(`${f} 里有没处理的导入导出：${left[0]}`);
  given.set(f, names);
  order.push(`$m[${JSON.stringify(f)}]=(()=>{${heads.join('')}\n${t}\nreturn{${names.join(',')}}})();`);
  state.set(f, 'done');
}
visit('app.js');

const js = `(()=>{'use strict';const $m={};\n${order.join('\n')}\n})();`.replaceAll('</script', '<\\/script');
const html = read('page.html')
  .replace('<!--STYLE-->', () => `<style>\n${read('style.css')}</style>`)
  .replace('<!--SCRIPT-->', () => `<script>\n${js}\n</script>`);
const [to] = process.argv.slice(2);
if (to?.startsWith('-')) throw Error('用法：node tools/build.mjs [输出文件]');
const out = to ?? join(import.meta.dirname, '../index.html');
writeFileSync(out, html);
console.log(`${out}  ${(html.length / 1024).toFixed(0)} KB，${order.length} 个模块`);
