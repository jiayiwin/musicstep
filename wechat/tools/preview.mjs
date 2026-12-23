// 把打好的包塞进一个网页，电脑上双击就能看手机版的样子。用法：node tools/preview.mjs　（先打包）
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const here = join(import.meta.dirname, '..');
const snd = Object.fromEntries(readdirSync(join(here, 'game/snd')).map(f => ['snd/' + f, readFileSync(join(here, 'game/snd', f)).toString('base64')]));
const game = readFileSync(join(here, 'game/game.js'), 'utf8').replaceAll('</script', '<\\/script');
const page = readFileSync(join(here, 'tools/preview.html'), 'utf8').replace('/*SND*/{}', () => JSON.stringify(snd)).replace('/*GAME*/', () => game);
writeFileSync(join(here, '电脑预览.html'), page);
console.log(`电脑预览.html ${(page.length / 1024 / 1024).toFixed(1)} MB`);
