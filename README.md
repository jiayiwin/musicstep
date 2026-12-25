# 对位

一个人的二重奏。你走一步就是一个音，几拍以后，回声照着再走一遍。让大家在同一拍站上各自的靶子，你的解法就成了一首曲子。

三卷十五章，一共 108 关：第一卷认识回声，第二卷换它学你的办法，第三卷换脚下的格子。

双击 `index.html` 就能玩，不用联网，不用安装。要新版的 Chrome、Edge、Firefox 或 Safari。

规则在标题页和菜单的「怎么玩」里。想重看开头，在那里点「从头教我一遍」；网址后面加 `?new`，整个游戏会当成第一次打开，存档不动。

电脑的系统里关了动画（远程桌面常常这样），游戏也会跟着少放。想看全的，在标题底下点「全放出来」，或者在网址后面加 `?full`。

| 操作 | 键盘和鼠标 | 触屏 | 手柄 |
|---|---|---|---|
| 走一步 | 方向键 / WASD，按住连走；也可以点旁边的格子 | 滑动，按住连走 | 方向键 / 左摇杆 |
| 退一步 | Z，按住连退 | 两指点一下 | B 或 X |
| 从头来 | R | 按钮 | Y |
| 提示 | H | 按钮 | 选择键 |
| 菜单 | Esc | 按钮 | 开始键 |
| 静音 | M | | |
| 念棋盘 / 念回声 | B / N | | |

设计上的想法、取舍和没验证的地方，写在 [DESIGN.md](DESIGN.md)。

微信小游戏版（同样的 108 关和全部界面，加一页真机体检）在 [wechat/](wechat/README.md)。

## 代码

没有任何依赖，也没有第三方代码。装了 Node 就能构建和测试。

```
node tools/build.mjs          把 src/ 打包成单个 index.html
```

打包时会核对每个模块里用到的名字，没声明也没引入的直接报错（`tools/names.mjs`），不用等跑到那一行才发现。

`src/` 里按读的顺序：

| 文件 | 管什么 |
|---|---|
| `core.js` | 规则。游戏、求解器、出题工具和测试共用这一份 |
| `levels.js` `lessons.js` `course.js` | 关卡数据；16 张练习；分卷、章节、解锁、下一关、终曲的录音 |
| `solve.js` `hint.js` | 求解；从当前局面算提示 |
| `play.js` `finish.js` | 玩一关；过关、演奏、海报 |
| `lesson.js` `guide.js` `coach.js` | 练习；头三关照着局面说的话；提醒和提示 |
| `screens.js` `help.js` `modal.js` `suite.js` | 标题、海报墙、设置；怎么玩；弹出来的那张纸；整首曲子 |
| `music.js` `synth.js` `audio.js` | 作曲；音色合成；播放、混音、导出 WAV |
| `press.js` `scene.js` `view.js` | 印刷机（WebGL2）；棋盘和动画；主循环和版面 |
| `strip.js` `tags.js` `rows.js` `poster.js` `piece.js` `tiles.js` | 谱带；棋盘上的名牌；并排的按键；海报；一关的曲子和图；「怎么玩」和章名卡上的格子小图 |
| `letter.js` `title.js` `looks.js` | 自绘字形；标题；配色 |
| `store.js` `input.js` `say.js` `state.js` `app.js` | 存档；输入；读屏文字；共享状态；入口 |
| `host.js` `files.js` `demo.js` | 和浏览器打交道的全在这三个里，微信版换掉的就是它们 |

## 测试

端到端测试要用本机的 Chrome（找不到就设环境变量 `CHROME`）。

```
node test/core.test.mjs 1 1200     随机关卡，求解器和穷举对拍（种子，关数）
node test/atlas.test.mjs           穷举工具和求解器对拍
node test/course.test.mjs          解锁顺序、录音、存档、文案
node test/lessons.test.mjs         练习和头三关：把每个走得到的局面都走一遍，说的话要对得上，指的路不绕远
node test/words.test.mjs           读屏文字、提示的理由、终曲的字条，和真正发生的事逐句对
node test/synth.test.mjs           每种音色：音准、响度、起音、有没有爆音
node test/listen.mjs               把整首曲子渲染出来量一遍
node test/sound.mjs                声音什么时候该响、什么时候该停（单独跑，别和别的一起抢声卡）
node test/e2e.mjs                  打开网页，真的按键；加 --part=1/4 可以分几份并行
node test/perf.mjs 1920x1080       帧率
node tools/check.mjs src/levels.js 给每一关体检
```

`test/look.mjs` 和 `test/suite.mjs` 只截图，给人看。

## 工具

```
node tools/play.mjs c5 URRD        文字版，不看画面也能玩，盲玩测试用
node tools/atlas.mjs --help        把一定大小以内的棋盘全部翻一遍，找好题（打分的办法在 tools/metrics.mjs）
node tools/forge.mjs --show=x.json 出题炉：第二、三卷的听法和格子都认，用法写在文件开头
node tools/tune.mjs src/levels.js  给每关挑键盘（往上、往右各升几级）
```
