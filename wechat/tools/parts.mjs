// 演奏和收尾要用哪些音：从 src/audio.js 里原样取出来，免得抄一份走了样（那个文件一加载就要开线程，不能直接引用）
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const t = readFileSync(join(import.meta.dirname, '../../src/audio.js'), 'utf8');
const cut = (a, b) => t.slice(t.indexOf(a), t.indexOf(b)).replace(/^export /gm, '');
export const { INST, endParts } = new Function(`${cut('export const INST', 'export const partsOf')}; return { INST, endParts };`)();
