// 纯文字版：给盲玩测试用。只告诉你看得见的东西，不告诉你解。
//   node tools/play.mjs                      列出全部关卡
//   node tools/play.mjs <编号>               看开局
//   node tools/play.mjs <编号> URDL          从头按这串键走，逐拍播报（每次都从头开始）
//   node tools/play.mjs <编号> --hint        看这一关的提示
// 加 --log=文件 会把每次尝试记下来，事后统计试了几次、走了多少步。
import { appendFileSync, readFileSync } from 'node:fs';
import { compile, initial, step, won, pressed, open, heard, readIndex } from '../src/core.js';

const args = process.argv.slice(2);
const flag = k => args.find(a => a.startsWith(`--${k}`))?.split('=')[1] ?? args.includes(`--${k}`);
const [id, text = ''] = args.filter(a => !a.startsWith('--'));
const list = flag('from') ? JSON.parse(readFileSync(flag('from'), 'utf8')) : await levels();
const L = list.find(l => l.id === id);
if (!L) {
  console.log(list.map(l => `${l.id}  ${l.name}`).join('\n'));
  process.exit(id ? 1 : 0);
}

// 游戏里的关卡，连同玩家看得到的规则说明；终曲放备用的那卷录音
async function levels() {
  const { LEVELS, deal, ruleOf } = await import('../src/course.js');
  return LEVELS.map(l => ({ ...deal(l).L, rule: ruleOf(l) }));
}

const C = compile(L);
const NAME = L.ch === 'coda' ? ['你', '从前的你'] : L.echo.length > 1 ? ['你', '蓝环', '黄环'] : ['你', '回声'];
const BIG = ['Y', 'E', 'F'];
const SMALL = ['y', 'e', 'f'];
const WAY = '上右下左';
// 这一关用到的记号，用玩家看得到的话说清楚
const SIGNS = [
  [/[oepqr]/, '桥会自己通、自己断'],
  [/_/, '[z] 休止格：站在上面按的键，回声听不见'],
  [/~/, '[~] 滑音格：停不住，一直滑出去'],
  [/[\^>v<]/, '[^>v<] 弓法格：逆着箭头的那一步走不通'],
  [/@/, '[@] 记号格：踩上一个，就到另一个那里'],
  [/x/, '[x] 换位格：踩上去，两人当场对调'],
];
const EXTRA = SIGNS.filter(([r]) => r.test(L.grid.join(''))).map(q => '  ' + q[1]).join('');
const keys = [...text.toUpperCase()].map(c => 'URDL'.indexOf(c)).filter(k => k >= 0);
const note = data => {
  if (flag('log')) appendFileSync(flag('log'), JSON.stringify({ id, ...data }) + '\n');
};

function board(S) {
  const press = pressed(C, S.pos);
  const cell = (x, y) => {
    const i = C.id[y * C.w + x];
    if (i < 0) return '      ';
    const c = C.cells[i].c;
    const kind = C.pedal[i] ? '_' : C.bridge[i] || C.gate[i] ? (open(C, i, S) ? '=' : '#') : c === '_' ? 'z' : c;
    const who = BIG.filter((_, v) => S.pos[v] === i).join('') + SMALL.filter((_, v) => C.mark[v] === i).join('');
    return `[${kind}${who.padEnd(3)}]`;
  };
  return Array.from({ length: C.h }, (_, y) => Array.from({ length: C.w }, (_, x) => cell(x, y)).join('')).join('\n');
}
// 谱带上看得见的将来：回声已经读到、还没走的步子
const ahead = S =>
  C.voices
    .map((f, k) => {
      const until = f.kind === 'tape' ? f.keys.length : S.t + f.delay;
      const steps = [];
      for (let t = S.t; t < until; t++) {
        const d = heard(f, t, S.ear);
        steps.push(d >= 0 ? WAY[d] : readIndex(f, t) < 0 ? '停' : '？'); // ？= 要看你接下来怎么按
      }
      return `${NAME[k + 1]}接下来 ${steps.join('、') || '停'}`;
    })
    .join('；');

if (flag('hint')) {
  note({ hint: true });
  console.log(L.hint ?? '这一关没有提示');
} else if (!keys.length) {
  const marks = NAME.map((n, v) => `${BIG[v]} = ${n}，要站到 ${SMALL[v]}`).join('；');
  console.log(
    `「${L.name}」 ${L.rule ?? ''}\n${marks}\n格子：[.] 空地  [_] 踏板  [=] 通着的桥  [#] 断着的桥${EXTRA}  没有方括号的地方不是地，走不过去\n${board(initial(C))}\n${ahead(initial(C))}`,
  );
  if ([...C.bridge].some(b => b >= 16)) console.log('这一关有双线框的桥：没人踩踏板时通，有人踩着就断。');
} else {
  let S = initial(C);
  let done = 0;
  for (const u of keys) {
    const r = step(C, S, u);
    S = r.S;
    console.log(
      `第 ${S.t} 拍 ${r.act.map((a, v) => NAME[v] + (a.d < 0 ? '停' : `往${WAY[a.d]}${a.bump ? '，撞了' : ''}`)).join('；')}\n${board(S)}`,
    );
    if (won(C, S)) {
      done = S.t;
      break;
    }
  }
  console.log(done ? `★ 过关，${done} 步` : `还没过关。${ahead(S)}`);
  note({ keys: text.toUpperCase(), done });
}
