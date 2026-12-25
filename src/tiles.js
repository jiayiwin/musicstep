// 几种格子的小图，「怎么玩」里配在名字前头。形状照着印在棋盘上的画（press.js 的 FS_DECAL）。一格 = 1，原点在格子中心。
const square = (g, e) => g.fillRect(-e, -e, 2 * e, 2 * e);
const dot = (g, x, y, r) => {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
};
const line = (g, w, ...pts) => {
  g.lineWidth = w;
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};
// 踏板和桥配对的花纹：四角各一个三角
const corners = (g, e) => {
  for (const [i, j] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
    g.beginPath();
    g.moveTo(i * e, j * e);
    g.lineTo(i * (e - 0.25), j * e);
    g.lineTo(i * e, j * (e - 0.25));
    g.fill();
  }
};
// 断着的桥：一圈虚线
const hole = g => {
  for (let k = -2; k < 3; k++)
    for (const s of [-1, 1]) {
      const a = Math.max(-0.42, k * 0.19 - 0.055);
      const n = Math.min(0.42, k * 0.19 + 0.055) - a;
      g.fillRect(a, s * 0.4 - 0.025, n, 0.05);
      g.fillRect(s * 0.4 - 0.025, a, 0.05, n);
    }
};
// 一块砖，上面印的东西用深色
const brick = f => (g, lit, dark) => {
  square(g, 0.48);
  g.fillStyle = lit;
  square(g, 0.435);
  g.fillStyle = g.strokeStyle = dark;
  f(g, lit);
};
const TILES = {
  t4: [
    brick((g, lit) => {
      square(g, 0.37);
      g.fillStyle = lit;
      corners(g, 0.32);
    }),
    g => (hole(g), corners(g, 0.33)),
  ],
  i4: [
    brick(g => {
      g.lineWidth = 0.045;
      g.strokeRect(-0.34, -0.34, 0.68, 0.68);
      corners(g, 0.35);
    }),
  ],
  t13: [
    brick(g => {
      g.lineWidth = 0.035;
      g.strokeRect(-0.36, -0.36, 0.72, 0.72);
      g.fillRect(-0.25, 0.05, 0.5, 0.05);
      g.fillRect(-0.15, -0.09, 0.3, 0.14);
    }),
  ],
  t14: [g => (hole(g), dot(g, -0.14, 0, 0.09), dot(g, 0.14, 0, 0.09))],
  t15: [
    brick(g => {
      for (const y of [-0.27, -0.09, 0.09, 0.27])
        line(g, 0.06, ...Array.from({ length: 21 }, (_, i) => [i * 0.037 - 0.37, y - 0.045 * Math.sin((i * 0.037 - 0.37) * 13)]));
    }),
  ],
  t16: [brick(g => [-0.24, 0.05].forEach(x => line(g, 0.1, [x, -0.27], [x + 0.21, 0], [x, 0.27])))],
  t17: [
    brick((g, lit) => {
      dot(g, 0, 0, 0.4);
      g.fillStyle = g.strokeStyle = lit;
      g.lineWidth = 0.075;
      for (const s of [-1, 1]) {
        g.beginPath();
        g.arc(0, s * 0.11, 0.11, s < 0 ? 0 : Math.PI, s < 0 ? Math.PI / 2 : -Math.PI / 2, true);
        g.stroke();
        dot(g, s * 0.25, s * 0.04, 0.05);
      }
      line(g, 0.06, [-0.18, 0.22], [0.18, -0.22]);
    }),
  ],
  t18: [
    brick(g => {
      for (const s of [-1, 1]) {
        g.fillRect(s < 0 ? -0.34 : -0.14, s * 0.18 - 0.045, 0.48, 0.09);
        g.beginPath();
        g.moveTo(-s * 0.38, s * 0.18);
        g.lineTo(-s * 0.14, s * 0.18 - 0.15);
        g.lineTo(-s * 0.14, s * 0.18 + 0.15);
        g.fill();
      }
    }),
  ],
};
export const wide = id => (TILES[id] ? TILES[id].length * 1.08 - 0.08 : 0); // 有几格宽；0 = 没有小图
// 从左上角画起，一格 u 那么大。砖是浅的、记号是深的，夜里也一样
export function tiles(g, id, u, { css, night }) {
  const [lit, dark] = night ? [css.ink, css.paper] : [css.paper, css.ink];
  TILES[id].forEach((f, i) => {
    g.save();
    g.translate(u * (i * 1.08 + 0.5), u / 2);
    g.scale(u, u);
    g.fillStyle = g.strokeStyle = css.ink;
    f(g, lit, dark);
    g.restore();
  });
}
