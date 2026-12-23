// 混响。微信的声音接口里没有卷积节点，改用 8 条延时线互相喂（反馈延时网络），只用到 Delay、Gain、Biquad 三种节点。
// 各频段衰减多快，照着原来那段脉冲响应（synth.js 的 impulse）配：参数由程序对着原来的响度和衰减时间调出来（ir.html 里的 fit）。
const LINES = [0.0297, 0.0331, 0.0371, 0.0411, 0.0437, 0.0483, 0.0521, 0.0573];
const PLUGS = [0.0021, 0.0047, 0.0083, 0.0131]; // 入口先过四级全通，把一声敲击打散
export const ROOM = { low: 2.29, high: 2.95, knee: 5530, out: 0.0948, spread: 0.7, bass: 4, bassAt: 454, treble: -4.63, trebleAt: 1960, plug: 0.62 };
export function tank(ctx, o = ROOM) {
  const all = []; // 建过的节点全交出去，由调用的人拿着：没人引用的节点可能被提前回收，声音就断了
  const keep = n => (all.push(n), n);
  const gain = v => {
    const g = keep(ctx.createGain());
    g.gain.value = v;
    return g;
  };
  const input = gain(1);
  const output = gain(1);
  const split = keep(ctx.createChannelSplitter(2));
  const merge = keep(ctx.createChannelMerger(2));
  // 两个搁架滤波把各频段的响度调到和原来一样
  const eq = [
    ['lowshelf', o.bassAt, o.bass],
    ['highshelf', o.trebleAt, o.treble],
  ].reduce((from, [type, f, db]) => {
    const q = keep(ctx.createBiquadFilter());
    q.type = type;
    q.frequency.value = f;
    q.gain.value = db;
    from.connect(q);
    return q;
  }, input);
  eq.connect(split);
  const sum = gain(-2 / LINES.length); // 豪斯霍尔德矩阵：每条线拿回自己的，再减去大家的平均
  // 全通：y = -g·x + 延时(x + g·y)
  const diffuse = (from, at, s, k) => {
    const g = o.plug;
    const mix = gain(1);
    const d = keep(ctx.createDelay(0.05));
    d.delayTime.value = s * (1 + 0.13 * k);
    const fb = gain(g);
    const ff = gain(-g);
    const out = gain(1);
    from.connect(mix, at);
    from.connect(ff, at);
    mix.connect(d);
    d.connect(out);
    ff.connect(out);
    out.connect(fb);
    fb.connect(mix);
    return out;
  };
  const side = [0, 1].map(k => PLUGS.reduce(([n, at], s) => [diffuse(n, at, s, k), 0], [split, k])[0]);
  const lines = LINES.map((s, i) => {
    const d = keep(ctx.createDelay(0.1));
    d.delayTime.value = s;
    const damp = keep(ctx.createBiquadFilter());
    damp.type = 'highshelf';
    damp.frequency.value = o.knee;
    damp.gain.value = -60 * s * (1 / o.high - 1 / o.low);
    const g = gain(10 ** ((-3 * s) / o.low));
    side[i % 2].connect(d);
    d.connect(damp);
    damp.connect(g);
    return { d, g, i };
  });
  for (const { d, g, i } of lines) {
    // 自己喂回自己的那一路也垫一个节点，和绕道 sum 的一样长：有的引擎每过一个节点晚一小块，两路不齐就会越滚越响
    const pad = gain(1);
    g.connect(pad);
    pad.connect(d);
    g.connect(sum);
    sum.connect(d);
    const sign = i & 2 ? -1 : 1;
    const near = gain(sign * o.out);
    const far = gain(sign * o.out * o.spread * (i & 4 ? -1 : 1));
    g.connect(near);
    g.connect(far);
    near.connect(merge, 0, i % 2);
    far.connect(merge, 0, 1 - (i % 2));
  }
  merge.connect(output);
  return { input, output, all };
}
