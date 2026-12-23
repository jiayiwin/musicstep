// 自己画的字：标题「对位」和关卡号码。同一套几何笔画，不依赖任何系统字体。
//
// 「对位」每个字一半印在第一块版（又、亻），一半印在第二块版（寸、立）。
// 「寸」里的点就是你，「立」头上的圆环就是回声：套准了，字才成立。
const poly = (x, p) => {
  x.beginPath();
  for (let i = 0; i < p.length; i += 2) i ? x.lineTo(p[i], p[i + 1]) : x.moveTo(p[i], p[i + 1]);
  x.closePath();
  x.fill();
};

const STROKES = {
  a: [
    // 又、亻
    [4, 26, 50, 26, 50, 38, 4, 38],
    [36, 38, 50, 38, 18, 94, 4, 94],
    [5, 45, 19, 45, 47, 94, 33, 94],
    [136, 6, 150, 6, 128, 44.3, 128, 46, 113, 46],
    [128, 20, 140, 23, 140, 94, 128, 94],
  ],
  b: [
    // 寸、立
    [44, 26, 96, 26, 96, 38, 44, 38],
    [72, 6, 84, 6, 84, 94, 72, 94],
    [60, 82, 72, 82, 72, 94, 60, 94],
    [150, 26, 210, 26, 210, 38, 150, 38],
    [155, 45, 167, 45, 176, 76, 164, 76],
    [193, 45, 205, 45, 196, 76, 184, 76],
    [148, 82, 212, 82, 212, 94, 148, 94],
  ],
};
// 两颗棋子归位时的位置
export const YOU = { x: 59, y: 62, r: 8 };
export const ECHO = { x: 180, y: 11.5, r: 11.5, hole: 6.5 };
export const letteringWidth = size => size * 2.12;

// 在 (X,Y) 画两个字，size = 字高。pieces = 要不要把两颗棋子也画上（标题画面里它们是活的，单独画）
export function lettering(x, X, Y, size, colA, colB, pieces = true) {
  x.save();
  x.translate(X, Y);
  x.scale(size / 100, size / 100);
  x.fillStyle = colA;
  for (const p of STROKES.a) poly(x, p);
  x.fillStyle = colB;
  for (const p of STROKES.b) poly(x, p);
  if (pieces) {
    x.fillStyle = colA;
    x.beginPath();
    x.arc(YOU.x, YOU.y, YOU.r, 0, 7);
    x.fill();
    x.strokeStyle = colB;
    x.lineWidth = ECHO.r - ECHO.hole;
    x.beginPath();
    x.arc(ECHO.x, ECHO.y, (ECHO.r + ECHO.hole) / 2, 0, 7);
    x.stroke();
  }
  x.restore();
}

// 数字：字框 60×100，笔画粗 18。L 直线（中线起止）；A 圆弧（圆心、中线半径、起止角，顺时针）；S 斜笔，两头切平
const T = 18;
const DIGITS = [
  [
    ['A', 30, 30, 21, 180, 360],
    ['A', 30, 70, 21, 0, 180],
    ['L', 9, 29.5, 9, 70.5],
    ['L', 51, 29.5, 51, 70.5],
  ],
  [
    ['L', 38, 0, 38, 100],
    ['S', 30, 0, 10, 34.6],
  ],
  [
    ['A', 30, 30, 21, 180, 400],
    ['L', 47.4, 42, 9.5, 87.2],
    ['L', 0, 91, 60, 91],
  ],
  [
    ['A', 29, 28.5, 19.5, 190, 450],
    ['A', 30, 70, 21, 270, 530],
  ],
  [
    ['L', 44, 0, 44, 100],
    ['L', 0, 72, 60, 72],
    ['S', 34, 0, 9, 66],
  ],
  [
    ['L', 9, 9, 55, 9],
    ['L', 18, 0, 18, 52],
    ['A', 29, 68.5, 22.5, 240, 520],
  ],
  [
    ['A', 30, 70, 21, 0, 360],
    ['S', 46.2, 0, 11.8, 59.5],
  ],
  [
    ['L', 0, 9, 60, 9],
    ['S', 50, 17, 24, 100],
  ],
  [
    ['A', 30, 27.5, 18.5, 0, 360],
    ['A', 30, 70, 21, 0, 360],
  ],
  [
    ['A', 30, 30, 21, 0, 360],
    ['S', 48.2, 40.5, 13.8, 100],
  ],
];
const STEP = 68; // 字距
export const numeralWidth = (text, h) => ((text.length * STEP - 8) * h) / 100;
export function numeral(x, text, X, Y, h, col) {
  x.save();
  x.translate(X, Y);
  x.scale(h / 100, h / 100);
  x.fillStyle = x.strokeStyle = col;
  x.lineWidth = T;
  x.lineCap = 'butt';
  for (const ch of text) {
    for (const [k, a, b, c, d, e] of DIGITS[+ch]) {
      if (k === 'S') {
        const w = (T * Math.hypot(c - a, d - b)) / Math.abs(d - b) / 2;
        poly(x, [a - w, b, a + w, b, c + w, d, c - w, d]);
        continue;
      }
      x.beginPath();
      if (k === 'L') {
        x.moveTo(a, b);
        x.lineTo(c, d);
      } else x.arc(a, b, c, (d * Math.PI) / 180, (e * Math.PI) / 180);
      x.stroke();
    }
    x.translate(STEP, 0);
  }
  x.restore();
}
