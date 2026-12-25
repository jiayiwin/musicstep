// 每章的纸和墨。inks = [你, 回声, 第三声部]；黑纸那一章的第三块版是白底墨。
// 色值在模拟色盲和对比度下算过：两种彩墨对纸都在 3:1 以上，小字用的深色都在 4.5:1 以上。
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
const over = (a, b) =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round((parseInt(a.slice(i, i + 2), 16) * parseInt(b.slice(i, i + 2), 16)) / 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
// 网页上的字和按钮用的颜色，要和印出来的一样：墨乘上纸色，彩纸上差得很远。黑纸是往亮里印的，不乘。
// 深色不是单独的墨，是两块版叠印出来的；黑纸上没有这种深色，字用白墨
const printed = ({ paper, a, b, c, night }) => {
  const on = q => (night ? q : over(q, paper));
  return { paper, a: on(a), b: on(b), c: on(c), ink: night ? c : on(over(a, b)) };
};
const look = o => ({
  dot: 5.2,
  ...o,
  css: printed(o),
  paper: hex(o.paper),
  inks: [hex(o.a), hex(o.b), hex(o.c)],
});
export const LOOKS = {
  canon: look({
    paper: '#f4f7f9',
    a: '#ff4655',
    b: '#1b45d6',
    c: '#ffd21f',
    cast: [0, 0.46, 0],
    castTop: [0, 0.52, 0],
  }),
  inv: look({ paper: '#e9e4ff', a: '#ff5b1a', b: '#00666b', c: '#ffd21f', cast: [0, 0.46, 0], castTop: [0, 0.52, 0] }),
  crab: look({
    paper: '#14121c',
    a: '#ff4f78',
    b: '#12a0b4',
    c: '#eceef2',
    night: true,
    cast: [0, 0, 0],
    castTop: [0.18, 0.5, 0],
  }),
  fugue: look({
    paper: '#ffffff',
    a: '#ff2d80',
    b: '#0c4cf0',
    c: '#ffe000',
    three: true, // 三块彩墨都用上
    cast: [0.1, 0.46, 0],
    castTop: [0.05, 0.5, 0],
  }),
};
// 后面两卷的十一章：都是一张纸、两块彩墨，投影用第二块版的网点
const day = (paper, a, b, c = '#ffd21f') => look({ paper, a, b, c, cast: [0, 0.46, 0], castTop: [0, 0.52, 0] });
const night = (paper, a, b, c) => look({ paper, a, b, c, night: true, cast: [0, 0, 0], castTop: [0.18, 0.5, 0] });
Object.assign(LOOKS, {
  contra: day('#dff3e6', '#d9480f', '#23308c'),
  turn: day('#fff1cf', '#ee4a12', '#4a2aa8'),
  slow: day('#dfeaf2', '#e64a2e', '#1c4378'),
  quick: day('#ffe1e8', '#ef2a2f', '#0a4fa3'),
  ground: night('#11211d', '#ff7a45', '#2aa893', '#f1ede2'),
  rest: day('#eae8e1', '#e8481f', '#2f4680'),
  beat: day('#fde6c8', '#d1005a', '#00627a'),
  glide: day('#d9f3f7', '#ef3a7d', '#37309f'),
  bow: day('#f4ead6', '#d63c12', '#1f4a80'),
  segno: night('#1b1230', '#ff6b92', '#4f9dff', '#efeaff'),
  double: day('#ffe04a', '#df0f4c', '#0b3bc4', '#ffffff'),
});
// 三首终曲：头一首回到第一章的纸，第二首用快板的，最后一首还是第一章的纸，三种墨都到齐
LOOKS.coda = LOOKS.canon;
LOOKS.coda2 = LOOKS.quick;
LOOKS.coda3 = { ...LOOKS.canon, three: true };
