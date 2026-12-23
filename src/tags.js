// 棋盘上的名牌：跟着棋子走，或者钉在一格前面，告诉人这是谁、这是什么。
import { G, $ } from './state.js';
import { hooks } from './view.js';

let list = [];
// 纸印好了才贴，不然名牌会先在空白的纸上飘着
export const dry = () => Math.min(...G.reveal) > 0.9;
// tags：[[第几个声部 或 [列, 行] 或 [列, 行, 1]（贴右边）, 字, 按过几下才贴, 到第几下揭掉], …]
export function pin(tags = []) {
  list = tags.map(([at, text, from = 0, till = Infinity]) => {
    const el = document.createElement('span');
    el.textContent = text;
    el.hidden = true;
    el.className = typeof at === 'number' ? 'who' : at[2] ? 'what side' : 'what';
    return { el, at, from, till };
  });
  $('tags').replaceChildren(...list.map(q => q.el));
}
hooks.frame.push(() => {
  if (G.mode !== 'play' || !G.scene) return;
  for (const q of list) {
    q.el.hidden = !dry() || G.S.t < q.from || G.S.t >= q.till;
    const [x, y] = G.cam.project(...G.scene.spot(q.at));
    const to = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    if (to !== q.to) q.el.style.transform = q.to = to;
  }
});
