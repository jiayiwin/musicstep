// 查一个模块里有没有「没声明过、也没引入」的名字。漏写一条 import，打包照样成功，要跑到那一行才报错，光靠眼睛看不住。
// 不是完整的语法分析：一个名字只要在这个文件里哪儿声明过就放行，所以会漏，但不会冤枉。
const BROWSER = `window document location history navigator localStorage screen matchMedia getComputedStyle addEventListener
  requestAnimationFrame cancelAnimationFrame devicePixelRatio innerWidth innerHeight visualViewport
  AudioContext OfflineAudioContext AudioBuffer Worker Image Path2D ResizeObserver HTMLElement Element PointerEvent
  MouseEvent KeyboardEvent self top parent`;
const WORDS = `break case catch class const continue debugger default delete do else export extends finally for function if
  import in instanceof let new return static super switch this throw try typeof var void while with yield async await of
  null true false undefined NaN Infinity arguments get set from as`;
const known = new Set([...Object.getOwnPropertyNames(globalThis), ...`${BROWSER} ${WORDS}`.split(/\s+/)]);
const NAME = /[A-Za-z_$][\w$]*/g;

// 只留代码：注释、字符串、正则去掉，模板串里只留 ${} 中间的
function bare(t) {
  let out = '';
  let i = 0;
  const nest = []; // 正在第几层模板串的 ${} 里，那一层又开着几个花括号
  const text = () => {
    for (; t[i] !== '`'; i++) {
      if (t[i] === '\\') i++;
      else if (t[i] === '$' && t[i + 1] === '{') {
        i += 2;
        nest.push(0);
        return;
      }
    }
    i++;
  };
  while (i < t.length) {
    const c = t[i];
    if (c === '/' && t[i + 1] === '/') while (i < t.length && t[i] !== '\n') i++;
    else if (c === '/' && t[i + 1] === '*') i = t.indexOf('*/', i) + 2;
    else if (c === "'" || c === '"') {
      for (i++; t[i] !== c; i++) if (t[i] === '\\') i++;
      i++;
      out += '0';
    } else if (c === '`') {
      i++;
      out += '0 ';
      text();
    } else if (c === '/' && /(^|[(,=:[!&|?{};+\n]|=>|\breturn)\s*$/.test(out.slice(-20))) {
      for (let set = false; i++, t[i] !== '/' || set;) {
        if (t[i] === '\\') i++;
        else if (t[i] === '[') set = true;
        else if (t[i] === ']') set = false;
      }
      for (i++; /[a-z]/.test(t[i] ?? '');) i++;
      out += '0';
    } else {
      i++;
      if (nest.length && c === '{') nest[nest.length - 1]++;
      if (nest.length && c === '}' && nest[nest.length - 1]-- === 0) {
        nest.pop();
        out += ' ';
        text();
      } else out += c;
    }
  }
  return out;
}

export function strangers(source) {
  const t = bare(source);
  const own = new Set();
  const add = s => {
    for (const [n] of s.matchAll(NAME)) own.add(n);
  };
  const shut = i => {
    // 从左括号走到配对的右括号；从右括号往回走到配对的左括号
    const step = '([{'.includes(t[i]) ? 1 : -1;
    let deep = 0;
    do {
      if ('([{'.includes(t[i])) deep += step;
      if (')]}'.includes(t[i])) deep -= step;
      i += step;
    } while (deep && t[i]);
    return i - step;
  };
  for (const m of t.matchAll(/\bimport\b([^0]*?)\bfrom\b/g)) add(m[1]);
  for (const m of t.matchAll(/\b(?:const|let|var|class|function\s*\*?)\s+([\w$]+)/g)) add(m[1]);
  for (const m of t.matchAll(/\b(?:const|let|var)\s*(?=[[{])/g)) add(t.slice(m.index, shut(m.index + m[0].length) + 1));
  // let a = 1, b = 2 这样连着声明的；函数和方法的参数；箭头函数的参数
  for (const m of t.matchAll(/\blet\s[^;]*/g))
    for (const [, n] of m[0].matchAll(/,\s*([\w$]+)\s*(?==[^=>]|,|$)/g)) add(n);
  for (const m of t.matchAll(/[\w$]\s*\((?=[^()]*(?:\([^()]*\)[^()]*)*\)\s*\{)/g)) {
    const at = m.index + m[0].length - 1;
    if (!/\b(?:if|for|while|switch|return)\s*\($/.test(t.slice(Math.max(0, at - 8), at + 1)))
      add(t.slice(at, shut(at)));
  }
  for (const m of t.matchAll(/([\w$]+|\))\s*=>/g)) {
    const at = m.index;
    add(m[1] === ')' ? t.slice(shut(at), at) : m[1]);
  }
  const lost = new Set();
  for (const m of t.matchAll(NAME)) {
    const [n] = m;
    if (own.has(n) || known.has(n) || /\d/.test(t[m.index - 1] ?? '')) continue;
    const before = t.slice(0, m.index).trimEnd();
    const after = t.slice(m.index + n.length).trimStart();
    if (before.endsWith('.') && !before.endsWith('...')) continue; // 取的是属性
    if (after[0] === ':' && /[{,]$/.test(before)) continue; // 对象里的键
    if (after[0] === '(' && /[{,}]$|\b(?:get|set|async)$/.test(before)) {
      if (/^\)\s*\{/.test(t.slice(shut(t.indexOf('(', m.index))))) continue; // 对象里的方法
    }
    lost.add(n);
  }
  return [...lost];
}
