// 存文件：海报存成图片，曲子存成音频。微信版换掉的就是这个文件（wechat/src/files.js）。
import { toast } from './state.js';

export const FINE = { poster: 1600, wall: 420, side: 8000 }; // 存成图片时：一张海报多宽，整面墙上的每一张多宽、整张最宽多少

// 放在 claude.ai 里时，页面自己的下载会被拦下，要走它给的接口；那边只收图片，不收音频
const HOST = globalThis.claude;
export const hosted = typeof HOST?.use === 'function';
let vault = null;
export async function openVault(ready) {
  try {
    vault = await HOST.use('downloads');
  } catch {}
  if (vault) ready();
}
export async function download(blob, name) {
  if (!blob) {
    toast('图太大，这个浏览器存不下来', 3000);
    return;
  }
  if (vault) {
    try {
      await vault.save({ filename: name, data: blob });
    } catch (e) {
      if (e?.code === 'rate_limited') toast('等几秒再存。', 3000);
      else if (e?.code !== 'declined') toast('这里存不了。换电脑上的浏览器打开这个页面再试。', 4000);
    }
    return;
  }
  const a = document.createElement('a');
  const u = URL.createObjectURL(blob);
  a.href = u;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
  if (self !== top) toast('没存下来的话，单独打开这个页面再存一次。', 4000); // 嵌在别的网页里，外层可能不许下载
}
export const savePicture = (canvas, name) => canvas.toBlob(b => download(b, name));
export const saveWave = (bytes, name) => download(new Blob([bytes], { type: 'audio/wav' }), name);
