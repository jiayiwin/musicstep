// 存图：交给微信自带的「发给朋友、收藏、下载」。手机上导不出音频，那两个按钮一直藏着。
import { share } from './plat.js';
import { drop } from './glass.js';

export const FINE = { poster: 1080, wall: 420, side: 2900 }; // 画布开得太大，有的安卓会闪退
export const hosted = false;
export const openVault = () => {};
export const savePicture = c => share(c, () => drop(c));
export const saveWave = () => {};
