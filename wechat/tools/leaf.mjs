// 把网页版的 page.html 变成一棵树，微信里照着它种节点（src/dom.js 的 plant）。
// 键盘才用得上的说明、网页独有的几块，手机上不要。
const VOID = new Set(['input', 'br']);
const DROP = q =>
  q[0] === 'kbd' || q[1]['data-by'] === 'keys' || ['gl', 'no-gl'].includes(q[1].id);
const GONE = new Set(['w-wav', 's-wav']); // 手机上导不出音频
export function tree(html) {
  const body = html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>')).replace(/<!--[^]*?-->/g, '');
  const root = ['body', {}];
  const stack = [root];
  for (const [, close, tag, attrs, text] of body.matchAll(/<(\/)?([a-z][\w-]*)([^>]*)>|([^<]+)/g)) {
    const top = stack[stack.length - 1];
    if (text !== undefined) {
      const t = text.replace(/\s+/g, ' ');
      if (t.trim()) top.push(t.trim() === t ? t : t.replace(/^ | $/g, ''));
      continue;
    }
    if (close) {
      if (top[0] !== tag) throw Error(`page.html 里 <${top[0]}> 没有收尾就遇到了 </${tag}>`);
      stack.pop();
      continue;
    }
    const attr = {};
    for (const [, k, v = ''] of attrs.matchAll(/([\w-]+)(?:="([^"]*)")?/g)) attr[k] = v;
    if (GONE.has(attr.id)) attr.hidden = '';
    const q = [tag, attr];
    if (!DROP(q)) top.push(q);
    if (!VOID.has(tag)) stack.push(q);
  }
  if (stack.length !== 1) throw Error('page.html 没有收尾：' + stack.map(q => q[0]).join(' > '));
  return root.slice(2);
}
