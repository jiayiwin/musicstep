// 帧率与每帧耗时：node test/perf.mjs [宽x高] [dpr] [关卡]
import { serve, launch } from '../tools/chrome.mjs';
const [, , size = '1920x1080', dpr = '1', n = '5'] = process.argv;
const [w, h] = size.split('x').map(Number);
const s = await serve();
const b = await launch({ w, h, dpr: +dpr });
try {
  const p = await b.page(s.url + `index.html?level=${n}`, { w, h, dpr: +dpr });
  await p.until('DW.G.mode==="play"&&!DW.G.busy');
  const r =
    await p.ev(`(async()=>{const gl=DW.press.gl,px=new Uint8Array(4),ts=[];let last=performance.now();const path=DW.solve().path;let k=0;
    for(let i=0;i<150;i++){await new Promise(requestAnimationFrame);const t=performance.now();ts.push(t-last);last=t;DW.G.dirty=2;if(i%14===0&&k<path.length-1)DW.act(path[k++]);}
    ts.sort((a,b)=>a-b);let t0=performance.now();for(let i=0;i<10;i++){DW.G.dirty=2;await new Promise(requestAnimationFrame);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);}
    const e=gl.getExtension('WEBGL_debug_renderer_info');return {画布:DW.press.gl.canvas.width+'x'+DW.press.gl.canvas.height,中位帧:ts[75].toFixed(1),最慢5:ts.slice(-8,-3).map(x=>x.toFixed(0)).join(),显卡:e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'?'}})()`);
  console.log(r, p.logs.slice(0, 4).join('\n'));
} finally {
  await b.close();
  s.close();
}
