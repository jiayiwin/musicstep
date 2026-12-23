// 关卡体检：node tools/check.mjs <关卡.json 或 src/levels.js> [--only=id] [--trace] [--brief] [--json]
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { draw, show } from './metrics.mjs';
import { report, arrows } from './lab.mjs';

const args = process.argv.slice(2);
const has = f => args.includes('--' + f);
const file = args.find(a => !a.startsWith('--'));
const only = args
  .find(a => a.startsWith('--only='))
  ?.slice(7)
  .split(',');
const levels = file.endsWith('.js')
  ? (await import(pathToFileURL(file))).LEVELS
  : JSON.parse(readFileSync(file, 'utf8'));
const pct = x => `${(x * 100).toFixed(0)}%`;
const len = n => (n < 0 ? '无解' : `${n} 步`);
const all = [];
let bad = 0;
for (const L of levels) {
  if ((only && !only.includes(L.id)) || L.tape) continue;
  const head = `${L.id ?? '?'} ${L.name ?? ''}`;
  let r;
  try {
    r = report(L);
  } catch (e) {
    r = { ok: false, why: e.message };
  }
  all.push({ id: L.id, ...r });
  if (has('json')) continue;
  if (!r.ok) {
    console.log(`\n✗ ${head} ${r.why ?? (r.over ? '搜索超限' : '无解')}`);
    bad++;
    continue;
  }
  const warn = [];
  const g = r.graph;
  const u = r.music;
  if (L.par !== undefined && L.par !== r.par) {
    warn.push(`写的最短是 ${L.par}`);
    bad++;
  }
  if (r.ways > 2) warn.push(`最短解有 ${r.ways} 种`);
  if (r.extra.length) warn.push(`删掉也不影响的格子 ${r.extra.map(p => `(${p})`).join('')}`);
  if (r.idle.length) warn.push(`元件 ${r.idle.join('')} 没起作用`);
  if (r.selfdoor) warn.push('踏板挨着自己的桥，一个人就能给自己开门');
  for (const o of r.old ?? [])
    if (o.fits) warn.push(`按「${o.as}」去想，也有一条走法能过`);
    else if (o.len > 0 && o.len <= r.par) warn.push(`换成「${o.as}」也不更长（${len(o.len)}）`);
  r.solo?.forEach((n, k) => {
    if (n === r.par) warn.push(`第 ${k + 1} 个回声是跟班，去掉也是 ${n} 步`);
  });
  if (r.shadow > 0 && r.shadow <= r.par + 2) warn.push(`普通影子也能过（${len(r.shadow)}）`);
  if (!u.lands) warn.push('终点两个音不协和');
  if (u.still > 1) warn.push(`有 ${u.still} 拍谁都没动`);
  if (u.long > 2) warn.push(`同一个音连着 ${u.long} 次`);
  if (g?.trap > 0.15) warn.push(`走死的局面里 ${pct(g.trap)} 是你正站在自己标记上`);
  console.log(
    `\n■ ${head}  ${r.par} 步${r.ways > 1 ? `（${r.ways} 种）` : ''}  ${r.cells} 格  瞎走蒙对 ${pct(r.luck)}  局面 ${g ? `${g.states}，走死 ${pct(g.dead)}${g.dead ? `，最快 ${g.soonest} 步` : ''}` : '太多'}`,
  );
  if (!has('brief')) console.log(draw(L));
  console.log(
    `  解 ${arrows(r.path)}\n  你撞墙 ${r.leadBump}，其中它走通 ${r.plant}（上桥 ${r.plantBridge}）；它撞墙而你走通 ${r.echoBump}；你撑桥 ${r.holdA}，它撑桥 ${r.holdB}；不许铺路 ${len(r.noPlant)}；普通影子 ${len(r.shadow)}${r.old ? '；' + r.old.map(o => `按${o.as} ${len(o.len)}`).join('，') : ''}${r.solo ? '；少一个回声 ' + r.solo.map(len).join('、') : ''}`,
  );
  if (warn.length) console.log('  注意：' + warn.join('；'));
  if (has('trace')) console.log(show(L, r.path));
}
if (has('json')) console.log(JSON.stringify(all));
else console.log(bad ? `\n${bad} 关有错` : '\n没有错误');
process.exit(bad ? 1 : 0);
