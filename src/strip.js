// 底部谱带。上面一行是你按过的键，下面是回声：左边已经发生，浅底的一列是「现在」，右边是它接下来一定会走的步。
// 这一条是解题要用的信息，所以永远套准、永远清楚，不参与错版。
import { readIndex, readAt } from './core.js';
const DIR = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
const SANS = "'Helvetica Neue',Arial,'PingFang SC','Source Han Sans SC','Noto Sans SC','Microsoft YaHei',sans-serif";
const reach = f => ({ tape: 8, crab: 2 * f.delay, loop: Math.max(4, 2 * f.delay) })[f.kind] ?? f.delay; // 往后要露出几拍

export function createStrip(cv, redrawn = () => {}) {
  const x = cv.getContext('2d');
  let W = 0;
  let H = 0;
  let dpr = 1;
  let scroll = null;
  let col = 40;
  const s = {};
  s.size = (w, h, d) => {
    W = w;
    H = h;
    dpr = d;
    cv.width = Math.round(w * d);
    cv.height = Math.round(h * d);
    cv.style.width = w + 'px';
    cv.style.height = h + 'px';
  };
  // beats = 每一拍各声部的动作；frac = 最近一步走到哪（0..1）；perform ≥ 0 时按演奏进度显示；skin/rows/names = 哪个声部长什么样、排在第几行、叫什么；
  // tell = 头几关给每一行写句说明，跟在这一行后头，放不下就不写；plan = 演示过、还没走的几步，淡淡地写在前头
  s.draw = ({
    C,
    beats,
    look,
    frac = 1,
    perform = -1,
    skin = [0, 1, 2],
    rows = [0, 1, 2],
    names = [],
    tell = [],
    plan = [],
    pad = 96,
  }) => {
    redrawn();
    const V = C.start.length;
    const T = beats.length;
    const small = W < 640;
    const css = look.css;
    const cols = [css.a, css.b, css.c];
    const INK = css.ink;
    const dark = look.night;
    const live = perform < 0;
    col = small ? 32 : 42;
    const left = small ? 40 : 88;
    // 要数拍子的几种：逆行、慢板、固定低音按各自的节，有拍子桥的按拍子。bar = 几拍画一道小节线，pair = 哪个回声和你共用一套数字
    const kind = k => C.voices.find(f => f.kind === k);
    const pair = kind('crab') ?? kind('loop');
    const bar = pair?.delay ?? (kind('slow') ? 2 : C.round > 1 ? C.round : 0);
    const numH = bar ? 15 : 0;
    // 你的第 i 步传到回声耳朵里是什么；谁都不会听的那些，画成空心的
    const ear = i => (C.hush[beats[i].act[0].from] ? -1 : beats[i].act[0].d);
    const deaf = i => C.voices.some(f => f.kind !== 'tape') && (ear(i) < 0 || C.voices.every(f => readAt(f, i) < 0));
    const wide = v => (v ? C.voices[v - 1] : C).stride > 1; // 一步走两格的，画两个箭头
    const R = Math.min(col * 0.37, (H - numH * 2) / (V * 2 + 0.8));
    const lane = v => numH + (H - numH * 2) * ((rows[v] + 0.5) / V);
    const ahead = Math.max(...C.voices.map(reach));
    const now = live ? T - 1 + frac : perform;
    const room = Math.max(1, ...C.voices.map(f => (f.kind === 'tape' ? Math.min(8, f.keys.length - now) : reach(f)))); // 磁带只留还没放完的几拍
    const stop = live
      ? Math.max(left + col, Math.min(W * 0.6, W - pad - (room + 0.5) * col))
      : Math.min(W * 0.6, W - pad - col * 0.8);
    const target = Math.max(0, left + (now + 0.5) * col - stop);
    scroll = scroll === null || Math.abs(scroll - target) > col * 6 ? target : scroll + (target - scroll) * 0.3;
    if (Math.abs(scroll - target) < 0.3) scroll = target;
    const X = t => left + (t + 0.5) * col - scroll;
    const clef = names[0] ? R : Math.min(R * 0.72, small ? 9 : 12); // 谱号：各声部自己的样子，圈里写着是谁
    const shore = left * 0.46 + clef * 1.3 + R + 4; // 往左卷走的音，到谱号跟前就淡掉
    const edge = X0 => Math.min(1, Math.max(0, (X0 - shore) / (col * 0.3)));
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, W, H);
    x.lineCap = x.lineJoin = 'round';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    // 夜里谱带和底图是同一种黑，画条细线当分界
    if (dark) {
      x.globalAlpha = 0.35;
      x.fillStyle = INK;
      x.fillRect(0, 0, W, 1);
      x.globalAlpha = 1;
    }
    // 现在这一拍
    const at = live ? T : Math.floor(perform);
    x.fillStyle = INK;
    x.globalAlpha = dark ? 0.17 : 0.085;
    x.beginPath();
    x.roundRect(X(live ? T : at) - col / 2 + 1.5, 4, col - 3, H - 8, 6);
    x.fill();
    x.globalAlpha = 1;
    // 小节线
    if (bar) {
      x.strokeStyle = INK;
      x.lineWidth = 1.5;
      for (let t = 0; t <= T + Math.max(bar, ahead); t += bar) {
        const a = X(t) - col / 2;
        if (a < left - 4 || a > W - (live ? 0 : small ? 128 : 160)) continue;
        x.globalAlpha = 0.45;
        x.beginPath();
        x.moveTo(a, 5);
        x.lineTo(a, H - 5);
        x.stroke();
      }
      x.globalAlpha = 1;
    }
    // 箭头 = 按的方向；前面多一道杠 = 走不通，顶着墙
    const arrow = (X0, Y0, d, bump, c, q, two = false) => {
      x.save();
      x.translate(X0, Y0);
      x.rotate(DIR[d]);
      x.fillStyle = x.strokeStyle = c;
      const o = bump ? -q * 0.24 : -q * 0.06;
      const u = two ? 0.72 : 1;
      for (const w of two ? [-0.3, 0.3] : [0]) {
        x.beginPath();
        x.moveTo(q * (0.62 * u + w) + o, 0);
        x.lineTo(q * (-0.42 * u + w) + o, -q * 0.58 * u);
        x.lineTo(q * (-0.42 * u + w) + o, q * 0.58 * u);
        x.closePath();
        x.fill();
      }
      if (bump) {
        x.lineWidth = Math.max(2, q * 0.2);
        x.beginPath();
        x.moveTo(q * 0.6, -q * 0.54);
        x.lineTo(q * 0.6, q * 0.54);
        x.stroke();
      }
      x.restore();
    };
    const note = (v, t, d, bump, st, pop = 1) => {
      const X0 = X(t);
      const Y0 = lane(v);
      const a = edge(X0);
      const k = skin[v];
      const r = R * pop;
      if (a <= 0 || X0 > W + col) return;
      x.globalAlpha = a * (st === 'past' ? 0.46 : 1);
      if (!v && t < T && deaf(t)) {
        // 没人听的一步：虚线圈，箭头是空的
        x.strokeStyle = k === 2 ? INK : cols[k];
        x.lineWidth = 1.8;
        x.setLineDash([3, 3]);
        x.beginPath();
        x.arc(X0, Y0, r - 1, 0, 7);
        x.stroke();
        x.setLineDash([]);
        arrow(X0, Y0, d, bump, k === 2 ? INK : cols[k], r * 0.9);
      } else if (k === 0) {
        x.fillStyle = cols[0];
        x.beginPath();
        x.arc(X0, Y0, r, 0, 7);
        x.fill();
        arrow(X0, Y0, d, bump, css.paper, r, wide(v));
        if (st === 'next') {
          x.strokeStyle = INK;
          x.lineWidth = 1.6;
          x.beginPath();
          x.arc(X0, Y0, r + 1.5, 0, 7);
          x.stroke();
        }
      } else {
        const w = st === 'next' ? 3.4 : 2.4;
        if (k === 2 || st === 'next') {
          x.strokeStyle = INK;
          x.lineWidth = w + 2.2;
          x.beginPath();
          x.arc(X0, Y0, r - 1.6, 0, 7);
          x.stroke();
        }
        x.strokeStyle = cols[k];
        x.lineWidth = w;
        x.beginPath();
        x.arc(X0, Y0, r - 1.6, 0, 7);
        x.stroke();
        arrow(X0, Y0, d, bump, INK, r * 0.92, wide(v));
      }
      x.globalAlpha = 1;
    };
    const slot = (v, t, a) => {
      const X0 = X(t);
      if (X0 < left || X0 > W) return;
      x.strokeStyle = skin[v] === 2 ? INK : cols[skin[v]];
      x.globalAlpha = a;
      x.lineWidth = 1.8;
      x.setLineDash([3, 3.8]);
      x.beginPath();
      x.arc(X0, lane(v), R - 1, 0, 7);
      x.stroke();
      x.setLineDash([]);
      x.globalAlpha = 1;
    };
    const rest = (v, t) => {
      const X0 = X(t);
      const a = edge(X0);
      if (a <= 0) return;
      x.fillStyle = INK;
      x.globalAlpha = 0.4 * a;
      x.beginPath();
      x.arc(X0, lane(v), 2.4, 0, 7);
      x.fill();
      x.globalAlpha = 1;
    };
    // 这一拍两人对调了：两行之间连一道
    for (let t = 0; t < T; t++) {
      if (!beats[t].act[0].swap || (!live && t > perform)) continue;
      const a = edge(X(t));
      if (a <= 0) continue;
      x.strokeStyle = INK;
      x.globalAlpha = 0.6 * a;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(X(t), Math.min(lane(0), lane(1)) + R + 2);
      x.lineTo(X(t), Math.max(lane(0), lane(1)) - R - 2);
      x.stroke();
      x.globalAlpha = 1;
    }
    // 只连最近按的一步：它会落到回声的哪一拍
    if (live && T && ear(T - 1) >= 0)
      C.voices.forEach((f, k) => {
        const j = readAt(f, T - 1);
        if (j < 0) return;
        const a = X(T - 1);
        const b = X(j);
        const dn = rows[k + 1] > rows[0] ? 1 : -1;
        x.strokeStyle = INK;
        x.globalAlpha = 0.5 * Math.min(1, frac * 1.6);
        x.lineWidth = 1.6;
        x.beginPath();
        x.moveTo(a, lane(0) + dn * (R + 2));
        x.lineTo(
          a + (b - a) * Math.min(1, frac * 1.3),
          lane(0) + dn * (R + 2) + (lane(k + 1) - dn * (R + 3) - lane(0) - dn * (R + 2)) * Math.min(1, frac * 1.3),
        );
        x.stroke();
        x.globalAlpha = 1;
      });
    for (let t = Math.max(0, Math.floor((scroll - col) / col)); t < T; t++)
      for (let v = 0; v < V; v++) {
        const q = beats[t].act[v];
        if (!live && t > perform) continue;
        const pop = t === (live ? T - 1 : at) ? 1 + 0.28 * Math.max(0, 1 - (live ? frac : (perform - at) * 3)) : 1;
        if (q.d < 0) rest(v, t);
        else note(v, t, q.d, q.bump, live && (v || t < T - ahead) ? 'past' : 'done', pop);
      }
    if (live) {
      C.voices.forEach((f, k) => {
        if (f.kind === 'tape') {
          for (let t = T; t < Math.min(f.keys.length, T + 9) && X(t) + R < W - pad + 12; t++) {
            const d = f.map[f.keys[t]] ?? -1;
            d < 0 ? rest(k + 1, t) : note(k + 1, t, d, false, t === T ? 'next' : 'wait');
          }
          return;
        }
        for (let t = T; t < T + reach(f); t++) {
          const i = readIndex(f, t);
          if (i < 0 || (i < T && ear(i) < 0)) rest(k + 1, t);
          else if (i < T) note(k + 1, t, f.map[ear(i)], false, t === T ? 'next' : 'wait');
        }
        // 你下一步会落到它的哪一拍。人已经站在休止格上了，那一步它听不见，直接画成歇着
        const j = readAt(f, T);
        const deaf = C.hush[T ? beats[T - 1].act[0].to : C.start[0]];
        if (j >= 0) deaf ? rest(k + 1, j) : slot(k + 1, j, 0.7);
      });
      slot(0, T, 0.95);
      plan.forEach((d, i) => {
        if (X(T + i) + R > W - pad + 12) return;
        if (i) slot(0, T + i, 0.4);
        x.globalAlpha = i ? 0.5 : 1;
        arrow(X(T + i), lane(0), d, false, skin[0] === 2 ? INK : cols[skin[0]], R * 0.86, wide(0));
        x.globalAlpha = 1;
      });
      x.font = `600 ${small ? 13 : 15}px ${SANS}`;
      x.textAlign = 'left';
      x.fillStyle = INK;
      const a = X(T + ahead) + R + 12;
      const fits = tell.every(t => a + x.measureText(t).width < W - pad + 12);
      x.globalAlpha = 0.68;
      if (fits) tell.forEach((t, v) => x.fillText(t, a, lane(v) + 1));
      x.globalAlpha = 1;
      x.textAlign = 'center';
    }
    if (bar && live) {
      x.font = `700 ${small ? 11 : 12}px system-ui,sans-serif`;
      x.fillStyle = INK;
      for (let t = 0; t < T + Math.max(bar, ahead); t++) {
        const X0 = X(t);
        const a = edge(X0);
        if (a <= 0) continue;
        if (t <= T && !(pair?.kind === 'loop' && t >= bar)) {
          x.globalAlpha = a * (t < T ? 0.95 : 0.55);
          x.fillText((t % bar) + 1, X0, numH - 5);
        }
        const i = pair ? readIndex(pair, t) : -1;
        if (i >= 0 && i <= T) {
          x.globalAlpha = a * (i < T ? (t < T ? 0.5 : 0.95) : 0.55);
          x.fillText((i % bar) + 1, X0, H - numH + 6);
        }
      }
      x.globalAlpha = 1;
    }
    for (let v = 0; v < V; v++) {
      const k = skin[v];
      const named = !!names[v];
      const q = named && k ? clef - 1.6 : clef;
      const cx = left * 0.46;
      const Y0 = lane(v);
      const thick = named ? 3.4 : q * 0.46;
      if (!k) {
        x.fillStyle = cols[0];
        x.beginPath();
        x.arc(cx, Y0, q, 0, 7);
        x.fill();
      } else {
        if (k === 2) {
          x.strokeStyle = INK;
          x.lineWidth = thick * 1.6;
          x.beginPath();
          x.arc(cx, Y0, q, 0, 7);
          x.stroke();
        }
        x.strokeStyle = cols[k];
        x.lineWidth = thick;
        x.beginPath();
        x.arc(cx, Y0, q, 0, 7);
        x.stroke();
      }
      if (named) {
        x.font = `700 ${clef * 0.95}px ${SANS}`;
        x.fillStyle = k ? INK : css.paper;
        x.fillText(names[v], cx, Y0 + 0.5);
      }
    }
    // 深一点的那一列是谁都还没走的一拍
    if (live && V === 2 && !bar && Math.min(lane(0), lane(1)) - R > (rows[0] ? 19 : 17)) {
      x.font = `600 ${small ? 10 : 11}px ${SANS}`;
      x.fillStyle = INK;
      x.fillText('下一拍', X(T), 11.5);
    }
    return scroll !== target;
  };
  s.reset = () => {
    scroll = null;
    x.clearRect(0, 0, W, H);
  };
  return s;
}
