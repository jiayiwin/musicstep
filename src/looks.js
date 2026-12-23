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
const look = o => ({
  dot: 5.2,
  ...o,
  // 深色不是单独的墨，是两块版叠印出来的；黑纸上没有这种深色，字用白墨
  css: { paper: o.paper, a: o.a, b: o.b, c: o.c, ink: o.night ? o.c : over(o.a, o.b) },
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
    cast: [0.1, 0.46, 0],
    castTop: [0.05, 0.5, 0],
  }),
};
LOOKS.coda = LOOKS.canon; // 终曲回到第一章的纸
