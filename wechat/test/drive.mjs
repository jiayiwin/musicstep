// 在假微信里开一台「手机」，只用手指操作
import { join } from 'node:path';
import { launch, serve } from '../../tools/chrome.mjs';
const FINGER = ['--autoplay-policy=document-user-activation-required']; // 碰过屏幕声卡才准响
const Q = 'GameGlobal.probe';
// 看一眼现在这一屏摆得对不对：按钮出没出屏幕、压没压着右上角的胶囊（长纸翻起来以后从它底下经过不算）、字有没有冲出自己那一格、点得到点不到
const LOOK = `(()=>{const q=${Q},{P,live,document:d}=q;live.flush();const out=[],m=wx.getMenuButtonBoundingClientRect?.()??{left:1e9,top:0,bottom:0};
const cap=r=>r.right>m.left+1&&r.bottom>m.top+1&&r.top<m.bottom-1;
const walk=(n,op,roll)=>{if(n.seen!==live.all||n.still||n.s.op===0)return;const s=n.s,r=n.getBoundingClientRect(),name=n.tag+'#'+n.id+'.'+n.className+'「'+n.textContent.trim().slice(0,12)+'」';
const act=(n.tag==='button'||n.tag==='label')&&!n.off,said=s.dir==='text'&&n.cw>0;
if(act||said){const inside=!roll||(r.bottom<=roll.bottom+1&&r.top>=roll.top-1);
if(r.left<-1||r.right>P.W+1)out.push(name+' 出了左右边 '+[r.left,r.right].map(Math.round));
if(!roll&&(r.top<-1||r.bottom>P.H+1))out.push(name+' 出了上下边 '+[r.top,r.bottom].map(Math.round));
if(inside&&!(roll?.sc>1)&&cap(r))out.push(name+' 压着胶囊 '+[r.left,r.top,r.right,r.bottom].map(Math.round));
if(said&&n.cw>n.w-s.P[1]-s.P[3]+2)out.push(name+' 字比格子宽 '+[n.cw,n.w].map(Math.round));
if(act&&inside&&n.tag==='button'&&(r.width<30||r.height<26))out.push(name+' 太小，不好点 '+[r.width,r.height].map(Math.round));}
if(s.bg&&!s.sc)n.children.forEach(k=>{if(k.seen!==live.all||k.still||k.s.abs)return;const q=k.getBoundingClientRect();if(q.width&&q.right>r.right+1||q.width&&q.left<r.left-1)out.push(k.tag+'#'+k.id+' 冲出了 '+name+[q.left,q.right,r.left,r.right].map(Math.round))});
const to=s.sc?Object.assign(r,{sc:n.sc}):roll;n.children.forEach(k=>walk(k,op,to))};walk(d.body,1,null);
const[a,b]=['p-count','strip'].map(i=>d.getElementById(i)).map(n=>n&&n.seen===live.all&&!n.still?n.getBoundingClientRect():null);if(a&&b&&a.top<b.bottom-1)out.push('步数压着谱带 '+[a.top,b.bottom].map(Math.round));return out})()`;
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
      const touch = (type, x, y) => p.S('Input.dispatchTouchEvent', { type, touchPoints: x === undefined ? [] : [{ x, y }] });
      const tapAt = async (x, y) => {
        await touch('touchStart', x, y);
        await touch('touchEnd');
        await nap(120);
      };
      const D = { U: [0, -60], R: [60, 0], D: [0, 60], L: [-60, 0] };
      const where = t => p.ev(`${Q}.where(${JSON.stringify(t)})`);
      return {
        ...p, w, h, nap, touch, tapAt, where,
        // 按上面的字、或者按编号找按钮，用手指点它的正中
        tap: async t => {
          await p.until(`${Q}.where(${JSON.stringify(t)})`, 8000).catch(e => { throw Error(`屏幕上没有「${t}」　${String(e.message).slice(-300)}`); });
          await nap(450); // 刚换页的一小会儿不收点击
          await tapAt(...(await where(t)));
        },
        go: async s => {
          for (const c of s) {
            await p.swipe(w * 0.5, h * 0.42, ...D[c]);
            await nap(210);
          }
        },
        // 翻长纸：手指从 y0 拖到 y1，松手。在页面里走，每一下带着真手指该有的时刻（隔 16 毫秒），这台电脑忙不忙都是同样一甩
        drag: (y0, y1, x = w / 2) =>
          p.ev(`(async()=>{let at=performance.now();const e=y=>{const t=[{identifier:9,clientX:${x},clientY:y}];return{touches:t,changedTouches:t,timeStamp:at+=16}};
            on.touchstart(e(${y0}));for(let i=1;i<=6;i++){await new Promise(requestAnimationFrame);on.touchmove(e(${y0}+${y1 - y0}*i/6))}
            await new Promise(requestAnimationFrame);on.touchend({...e(${y1}),touches:[]})})()`),
        at: (mode, ms = 9000) => p.until(`${Q}.G.mode===${JSON.stringify(mode)}&&!${Q}.G.busy`, ms),
        text: id => p.ev(`(()=>{const n=${Q}.$(${JSON.stringify(id)});return n&&n.seen===${Q}.live.all?n.textContent.trim():''})()`),
        state: () => p.ev(`(({G,E})=>({mode:E.on?'exam':G.mode,id:G.L?.id??G.L?.for,t:G.S?.t,won:G.won}))(${Q})`),
        look: () => p.ev(LOOK),
        errors: () => p.ev('log.errors').then(e => [...e, ...p.logs.filter(l => /^(异常|日志|error)/.test(l))]),
      };
    },
  };
}
