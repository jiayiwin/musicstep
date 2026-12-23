// 在假微信里开一台「手机」，只用手指操作
import { join } from 'node:path';
import { launch, serve } from '../../tools/chrome.mjs';
const FINGER = ['--autoplay-policy=document-user-activation-required']; // 碰过屏幕声卡才准响
export async function stand({ args = [] } = {}) {
  const srv = await serve(join(import.meta.dirname, '..'));
  // SLOW=js：关掉即时编译，像没开高性能模式的 iPhone；SLOW=gpu：不用显卡，全靠处理器画
  const slow = process.env.SLOW ?? '';
  const b = await launch({ w: 430, h: 932, gpu: slow !== 'gpu', args: [...FINGER, ...(slow === 'js' ? ['--js-flags=--jitless'] : []), ...args] });
  return {
    close: async () => (await b.close(), srv.close()),
    // 这块屏幕自己一秒走几帧，和游戏无关：远程桌面常常只有三十帧
    async hz() {
      const p = await b.page('about:blank');
      // 取四十帧间隔的中间值：刚开的页面头几帧特别慢，数一秒走了几帧会偏低
      const n = await p.ev('new Promise(r=>{const g=[];let a=performance.now();const f=()=>{const t=performance.now();g.push(t-a);a=t;g.length<40?requestAnimationFrame(f):r(Math.round(1000/g.sort((x,y)=>x-y)[20]))};requestAnimationFrame(f)})');
      await p.close();
      return n;
    },
    async phone(q = '', { w = 390, h = 844, dpr = 3 } = {}) {
      const p = await b.page(`${srv.url}test/host.html?${q}`, { w, h, dpr, mobile: true });
      await p.until('window.log&&(log.ready||log.errors.length)', 20000);
      const nap = ms => new Promise(r => setTimeout(r, ms));
      const tapAt = async (x, y) => {
        await p.S('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        await p.S('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await nap(120);
      };
      const D = { U: [0, -60], R: [60, 0], D: [0, 60], L: [-60, 0] };
      return {
        ...p, w, h, nap, tapAt,
        tap: async t => {
          await p.until(`GameGlobal.probe.where(${JSON.stringify(t)})`, 8000);
          await nap(500); // 刚换页的一小会儿不收点击
          await tapAt(...(await p.ev(`GameGlobal.probe.where(${JSON.stringify(t)})`)));
        },
        go: async s => {
          for (const c of s) {
            await p.swipe(w * 0.5, h * 0.42, ...D[c]);
            await nap(210);
          }
        },
        state: () => p.ev('(({G})=>({page:G.page,id:G.L?.id,t:G.S?.t,won:G.won,dpr:GameGlobal.probe.P.dpr}))(GameGlobal.probe)'),
        errors: () => p.ev('log.errors').then(e => [...e, ...p.logs.filter(l => /^(异常|日志|error)/.test(l))]),
      };
    },
  };
}
