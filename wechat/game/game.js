"use strict";
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};
const BUILD = "12-26 04:46";
const TRIAL = true;
try {
  for (const T of [Array, Float32Array, Uint8Array, String]) if (!T.prototype.at) Object.defineProperty(T.prototype, "at", { configurable: true, writable: true, value: function(i) {
    return this[i < 0 ? this.length + i : i];
  } });
  for (const [k, f] of [["findLast", function(f2) {
    for (let i = this.length; i--; ) if (f2(this[i], i, this)) return this[i];
  }], ["findLastIndex", function(f2) {
    for (let i = this.length; i--; ) if (f2(this[i], i, this)) return i;
    return -1;
  }], ["flat", function(n = 1) {
    return n < 1 ? [...this] : [].concat(...this.map((q) => Array.isArray(q) ? q.flat(n - 1) : [q]));
  }]]) if (!Array.prototype[k]) Object.defineProperty(Array.prototype, k, { configurable: true, writable: true, value: f });
  if (!Array.prototype.flatMap) Object.defineProperty(Array.prototype, "flatMap", { configurable: true, writable: true, value: function(f) {
    return [].concat(...this.map(f));
  } });
  if (!Object.fromEntries) Object.defineProperty(Object, "fromEntries", { configurable: true, writable: true, value: function(l) {
    const o = {};
    for (const [k, v] of l) o[k] = v;
    return o;
  } });
  if (!String.prototype.replaceAll) Object.defineProperty(String.prototype, "replaceAll", { configurable: true, writable: true, value: function(a, b) {
    return this.split(a).join(b);
  } });
  (() => {
    const $m = {};
    $m["plat.js"] = (() => {
      var _a;
      const cv = wx.createCanvas();
      const screen = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
      const born = Date.now();
      console.log("对位 ".concat(BUILD, "：代码跑起来了，WebGL ").concat(screen ? "拿到了" : "没拿到"));
      const remarks = [];
      const troubles = [];
      const words = (e) => {
        var _a2, _b, _c, _d;
        const r = (_a2 = e == null ? void 0 : e.reason) != null ? _a2 : e;
        const why = String(r instanceof Error ? r : (_c = (_b = r == null ? void 0 : r.message) != null ? _b : r == null ? void 0 : r.errMsg) != null ? _c : r);
        const at = String((_d = r == null ? void 0 : r.stack) != null ? _d : "");
        return at.includes(why) ? at : "".concat(why, "\n").concat(at).trim();
      };
      const tell = (title, content) => wx.showModal({ title, content, showCancel: false, success() {
      }, fail() {
      } });
      function remark(where, e) {
        const t = e === void 0 ? where : "".concat(where, "：").concat(words(e).split("\n")[0]);
        if (!remarks.includes(t)) remarks.push(t), console.warn(t);
      }
      function trouble(where, e) {
        const t = "".concat(where, "：").concat(words(e)).slice(0, 700);
        if (troubles.includes(t)) return;
        troubles.push(t);
        console.error(t);
        if (troubles.length === 1) trial ? tell("出错了，请截图发回来", t) : tell("出了点问题", "把微信从手机后台划掉，再打开试试。进度都还在");
      }
      const attempt = (where, f, other) => {
        try {
          return f();
        } catch (e) {
          remark(where, e);
          return other;
        }
      };
      const theirs = (t) => /SDKScriptError/.test(t) || /\.js\b/.test(t) && !/\bgame\.js/.test(t);
      const caught = (where) => (e) => theirs(words(e)) ? remark("微信自己报的错", e) : trouble(where, e);
      const trial = TRIAL && attempt("看是不是正式版", () => wx.getAccountInfoSync().miniProgram.envVersion) !== "release";
      attempt("监听报错", () => wx.onError(caught("报错")));
      attempt("监听报错", () => wx.onUnhandledRejection(caught("没接住的错")));
      const size = () => {
        var _a2;
        return (_a2 = attempt("读窗口", () => wx.getWindowInfo())) != null ? _a2 : wx.getSystemInfoSync();
      };
      function measure() {
        var _a2, _b;
        const info = size();
        const menu = (_a2 = attempt("读胶囊", () => wx.getMenuButtonBoundingClientRect())) != null ? _a2 : {};
        const bar = info.statusBarHeight || 20;
        const cap = menu.bottom > 20 && menu.bottom < 200 ? menu : { top: bar + 6, bottom: bar + 38, left: info.windowWidth - 94 };
        const low = (_b = info.safeArea) == null ? void 0 : _b.bottom;
        return {
          W: info.windowWidth,
          H: info.windowHeight,
          ratio: info.pixelRatio || 2,
          top: cap.top,
          // 右上角的胶囊，不能压着
          under: cap.bottom + 8,
          right: cap.left - 10,
          foot: low > info.windowHeight / 2 ? Math.min(44, Math.max(0, info.windowHeight - low)) : 0
          // 底下的横条
        };
      }
      const P = measure();
      P.dpr = Math.min(3, P.ratio);
      function remeasure() {
        const { W, H, right } = P;
        Object.assign(P, measure());
        return P.W !== W || P.H !== H || P.right !== right;
      }
      const onResize = (f) => typeof wx.onWindowResize === "function" && attempt("监听窗口", () => wx.onWindowResize(f));
      const makeCanvas = () => wx.createCanvas();
      const blends = attempt(
        "试混合",
        () => {
          const c = makeCanvas();
          c.width = c.height = 4;
          const x = c.getContext("2d");
          const dab = (mode, color) => {
            x.globalCompositeOperation = mode;
            x.fillStyle = color;
            x.fillRect(0, 0, 4, 4);
          };
          return ["lighter", "screen", "lighten"].filter((m) => {
            dab("source-over", "rgb(0,0,0)");
            dab(m, "rgb(255,0,0)");
            dab(m, "rgb(0,255,0)");
            const [r, g, b] = x.getImageData(1, 1, 1, 1).data;
            return r > 250 && g > 250 && b < 5;
          });
        },
        []
      );
      const ADD = (_a = blends[0]) != null ? _a : "source-over";
      function round(x, X, Y, w, h, r) {
        x.moveTo(X + r, Y);
        x.arcTo(X + w, Y, X + w, Y + h, r);
        x.arcTo(X + w, Y + h, X, Y + h, r);
        x.arcTo(X, Y + h, X, Y, r);
        x.arcTo(X, Y, X + w, Y, r);
        x.closePath();
      }
      const dash = (x, list) => typeof x.setLineDash === "function" && x.setLineDash(list);
      const blank = (x, w, h) => typeof x.createImageData === "function" ? x.createImageData(w, h) : typeof wx.createImageData === "function" ? wx.createImageData(w, h) : x.getImageData(0, 0, w, h);
      function Path() {
        const did = [];
        for (const k of ["moveTo", "lineTo", "arc", "rect", "closePath"]) this[k] = (...a) => did.push([k, a]);
        this.on = (x) => {
          x.beginPath();
          for (const [k, a] of did) x[k](...a);
          return x;
        };
      }
      const now = () => Date.now();
      const disk = {
        getItem: (k) => attempt("读存档", () => wx.getStorageSync(k)) || null,
        setItem: (k, v) => attempt("写存档", () => wx.setStorageSync(k, v)),
        removeItem: (k) => attempt("删存档", () => wx.removeStorageSync(k))
      };
      let sound = null;
      const ears = () => sound;
      function openSound() {
        sound = wx.createWebAudioContext();
        clock = 0;
        moved = -1e9;
        return sound;
      }
      const calm = (f) => {
        var _a2, _b;
        try {
          (_b = (_a2 = f()) == null ? void 0 : _a2.catch) == null ? void 0 : _b.call(_a2, () => {
          });
        } catch (e) {
        }
      };
      let clock = 0;
      let moved = -1e9;
      function awake(ctx) {
        if (!ctx) return false;
        if (ctx.state === "running") return true;
        const t = ctx.currentTime;
        if (t > clock) moved = Date.now();
        clock = t;
        return Date.now() - moved < 300;
      }
      const tries = {};
      const brace = (k) => (disk.setItem(k, BUILD), tries[k].till = now() + 3e3);
      const erase = (k) => (disk.removeItem(k), tries[k].till = 0);
      let watch = 0;
      function risky(what) {
        const k = "duiwei." + what;
        if (!tries[k] && disk.getItem(k) === BUILD) return false;
        tries[k] = { from: sound.currentTime, till: 0, safe: false };
        brace(k);
        watch = watch || setInterval(() => {
          for (const [k2, q] of Object.entries(tries)) {
            if (!q.till) continue;
            q.safe = sound.currentTime > q.from + 0.5;
            if (q.safe || now() > q.till) erase(k2);
          }
        }, 100);
        return true;
      }
      function rouse(ctx) {
        for (const k in tries) if (!tries[k].safe) brace(k);
        calm(() => ctx.resume());
      }
      const listeners = {};
      const fire = (type, e) => {
        var _a2;
        return ((_a2 = listeners[type]) != null ? _a2 : []).forEach((f) => f({ preventDefault() {
        }, ...e }));
      };
      const hear = (type, f) => {
        var _a2;
        listeners[type] = [...(_a2 = listeners[type]) != null ? _a2 : [], f];
      };
      const letGo = () => fire("blur");
      const comeBack = () => fire("focus");
      hear("hide", () => Object.keys(tries).forEach((k) => tries[k].till && erase(k)));
      const pads = () => {
        var _a2;
        return (_a2 = typeof wx.getGamepads === "function" ? attempt("手柄", () => wx.getGamepads()) : null) != null ? _a2 : [];
      };
      const finger = { addEventListener: (t, f) => hear("board " + t, f), setPointerCapture() {
      } };
      function listenTouch({ down, move, up }) {
        let last = null;
        let fair = true;
        const tune = (e) => {
          const t = now();
          if (last && t - last[1] < 1e3) return;
          fair = !last || Math.abs((e.timeStamp - last[0]) / (t - last[1]) - 1) < 0.5;
          last = [e.timeStamp, t];
        };
        const each = (f, more) => (e) => {
          const real = fair && !!e.timeStamp;
          const at = real ? e.timeStamp : now();
          for (const t of [...e.changedTouches]) f({ id: t.identifier, x: t.clientX, y: t.clientY, at, real }, more);
        };
        const begin = each(down);
        wx.onTouchStart((e) => (tune(e), begin(e)));
        wx.onTouchMove(each(move));
        wx.onTouchEnd(each(up));
        wx.onTouchCancel(each(up, true));
        if (typeof wx.onKeyDown === "function") attempt("键盘", () => (wx.onKeyDown((e) => fire("keydown", e)), wx.onKeyUp((e) => fire("keyup", e))));
      }
      const buzz = (type) => attempt("振动", () => wx.vibrateShort({ type, success() {
      }, fail: (e) => remark("振动", e) }));
      const load = (path) => new Promise((ok, no) => wx.getFileSystemManager().readFile({ filePath: path, success: (r) => ok(r.data), fail: no }));
      const stay = (on) => attempt("常亮", () => wx.setKeepScreenOn({ keepScreenOn: on, success() {
      }, fail() {
      } }));
      const share = (c, after = () => {
      }) => c.toTempFilePath({
        success: (r) => {
          after();
          const no = (e) => {
            var _a2;
            return /cancel/.test((_a2 = e == null ? void 0 : e.errMsg) != null ? _a2 : "") || (remark("分享菜单", e), trial ? tell("分享菜单没打开", "直接截图发回来就行") : tell("没存成", "可以直接截屏留着"));
          };
          wx.showShareImageMenu({ path: r.tempFilePath, needShowEntrance: false, success() {
          }, fail: no });
        },
        fail: (e) => (after(), trial ? trouble("存成图片", e) : (remark("存成图片", e), tell("没存成", "可以直接截屏留着")))
      });
      return { cv, screen, born, remarks, troubles, tell, remark, trouble, attempt, trial, size, P, remeasure, onResize, makeCanvas, blends, ADD, round, dash, blank, Path, now, disk, ears, openSound, calm, awake, risky, rouse, fire, hear, letGo, comeBack, pads, finger, listenTouch, buzz, load, stay, share };
    })();
    $m["gl1.js"] = (() => {
      const { screen, makeCanvas, attempt, remark } = $m["plat.js"];
      const SHADOW = 1024;
      const ATTR = /layout\(location=(\d)\)\s*in\s+(\w+)\s+(\w+);/g;
      const FIRST = 3;
      const swap = (s, a, b) => {
        const t = s.replace(a, b);
        if (t === s) throw Error("着色器里找不到要换的：" + a);
        return t;
      };
      const thrifty = (s, r) => swap(s, new RegExp("for \\(int y = -".concat(r, "; y <= ").concat(r, "; y\\+\\+\\) for \\(int x = -").concat(r, "; x <= ").concat(r, "; x\\+\\+\\) (s \\+= .+?;)\\s*(s /= |return s / )(\\d+)\\.;")), (all, tap, end, n) => {
        const loop = (k, body) => "for (int y = -".concat(k, "; y <= ").concat(k, "; y++) for (int x = -").concat(k, "; x <= ").concat(k, "; x++) ").concat(body);
        return "".concat(loop(1, tap.replace("vec2(x, y)", "vec2(x, y) * ".concat(r, "."))), " if (s > .5 && s < 8.5) { s = 0.; ").concat(loop(r, tap), " s /= ").concat(n, ".; } else s /= 9.; ").concat(end.startsWith("return") ? "return s;" : "");
      });
      const PACK = "vec4 e=fract(gl_FragCoord.z*vec4(1.,255.,65025.,16581375.));gl_FragColor=e-e.yzww*vec4(1./255.,1./255.,1./255.,0.);";
      const UNPACK = "float dep(sampler2D t,vec2 p){return dot(texture2D(t,p),vec4(1.,1./255.,1./65025.,1./16581375.));}";
      function translate(src, frag) {
        const names = [];
        let s = src.replace(/#version 300 es\n?/, "").replace(/\/\/.*$/gm, "");
        if (/void main\(\)\{\}/.test(s)) s = s.replace("void main(){}", "void main(){".concat(PACK, "}"));
        s = s.replace(/precision highp sampler2DShadow;/g, "");
        if (!frag) {
          let many = 0;
          s = s.replace(ATTR, (_, n, t, k) => +n < FIRST ? (names.push([+n, k]), "attribute ".concat(t, " ").concat(k, ";")) : (many = Math.max(many, n - FIRST + 1), "\n#define ".concat(k, " uInst[").concat(n - FIRST, "]\n"))).replace(/\b(flat )?out (vec\d|float)/g, "varying $2");
          if (many) s = swap(s, "precision highp float;", "precision highp float;\nuniform vec4 uInst[".concat(many, "];"));
        } else s = s.replace(/out vec4 (\w+);/, (_, k) => (frag = k, "")).replace(/\b(flat )?in (vec\d|float) (\w+);/g, "varying $2 $3;");
        if (/uSM/.test(s)) {
          s = thrifty(s, /uBg/.test(s) ? 3 : 2);
          s = s.replace("uniform sampler2DShadow uSM;", "uniform sampler2D uSM;".concat(UNPACK)).replace(/float\(textureSize\(uSM, 0\)\.x\)/g, "".concat(SHADOW, ".")).replace(/texture\(uSM, vec3\((.+?), c\.z\)\)/g, "step(c.z, dep(uSM, $1))");
        }
        s = s.replace(/uniform mat3x2 (\w+);/g, "uniform vec2 $1[3];").replace(/\btexture\(/g, "texture2D(");
        if (/uBgFit/.test(s))
          s = s.replace("return (vS - o) * uBgFit.xy + uBgFit.zw;", "vec2 q = (vS - o) * uBgFit.xy + uBgFit.zw; return 1. - abs(mod(q, 2.) - 1.);");
        if (/fwidth/.test(s)) s = s.replace("void main(){", "uniform float uPx;\nvoid main(){").replace(/fwidth\(d\)/g, "uPx");
        if (typeof frag === "string") s = s.replace(new RegExp("\\b".concat(frag, "\\s*=(?!=)"), "g"), "gl_FragColor =");
        return { s, names };
      }
      const CALLS = "activeTexture attachShader bindAttribLocation bindFramebuffer bindRenderbuffer bindTexture blendEquation blendFunc blendFuncSeparate checkFramebufferStatus clear clearColor compileShader createBuffer createFramebuffer createProgram createRenderbuffer createShader createTexture deleteFramebuffer deleteRenderbuffer deleteTexture depthFunc depthMask disable drawArrays enable framebufferRenderbuffer framebufferTexture2D getActiveUniform getError getExtension getParameter getProgramInfoLog getProgramParameter getShaderInfoLog getShaderParameter getShaderPrecisionFormat getUniformLocation pixelStorei readPixels renderbufferStorage shaderSource viewport".split(" ");
      const NAMES = "ACTIVE_UNIFORMS ARRAY_BUFFER BLEND CLAMP_TO_EDGE COLOR_ATTACHMENT0 COLOR_BUFFER_BIT COMPILE_STATUS CULL_FACE DEPTH_ATTACHMENT DEPTH_BUFFER_BIT DEPTH_COMPONENT16 DEPTH_TEST DYNAMIC_DRAW ELEMENT_ARRAY_BUFFER FLOAT FRAGMENT_SHADER FRAMEBUFFER FRAMEBUFFER_COMPLETE FUNC_ADD HIGH_FLOAT LEQUAL LINEAR LINK_STATUS MAX_RENDERBUFFER_SIZE MAX_TEXTURE_SIZE NEAREST ONE ONE_MINUS_SRC_ALPHA RENDERBUFFER RENDERER RGBA SRC_ALPHA STATIC_DRAW TEXTURE0 TEXTURE1 TEXTURE_2D TEXTURE_MAG_FILTER TEXTURE_MIN_FILTER TEXTURE_WRAP_S TEXTURE_WRAP_T TRIANGLES TRIANGLE_STRIP UNPACK_FLIP_Y_WEBGL UNPACK_PREMULTIPLY_ALPHA_WEBGL UNSIGNED_BYTE UNSIGNED_SHORT VERSION VERTEX_SHADER".split(" ");
      const quirk = { flip: true, premul: true };
      function gl1() {
        const gl = screen;
        if (!gl) return null;
        const G = {};
        for (const k of CALLS) typeof gl[k] === "function" ? G[k] = gl[k].bind(gl) : remark("显卡接口少了 " + k);
        for (const k of NAMES) gl[k] === void 0 ? remark("显卡接口少了 " + k) : G[k] = gl[k];
        G.RGBA8 = gl.RGBA;
        G.MAX = gl.FUNC_ADD;
        G.MIRRORED_REPEAT = gl.CLAMP_TO_EDGE;
        G.isContextLost = () => typeof gl.isContextLost === "function" && gl.isContextLost();
        let cur = null;
        let buf = null;
        G.createVertexArray = () => ({ on: [], idx: null });
        G.bindVertexArray = (v) => {
          cur = v;
          if (!v) return;
          for (let i = 0; i < FIRST; i++) {
            const a = v.on[i];
            if (a) {
              gl.bindBuffer(gl.ARRAY_BUFFER, a.b);
              gl.vertexAttribPointer(i, ...a.how);
              gl.enableVertexAttribArray(i);
            } else gl.disableVertexAttribArray(i);
          }
          if (v.idx) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, v.idx);
        };
        G.bindBuffer = (t, b) => {
          if (t === gl.ARRAY_BUFFER) buf = b;
          else if (cur) cur.idx = b;
          gl.bindBuffer(t, b);
        };
        const slot = (i) => {
          var _a;
          return (_a = cur.on[i]) != null ? _a : cur.on[i] = {};
        };
        G.enableVertexAttribArray = (i) => slot(i);
        G.vertexAttribPointer = (i, ...how) => Object.assign(slot(i), { b: buf, how });
        G.vertexAttribDivisor = () => {
        };
        let each = null;
        G.bufferData = (t, d, how) => how === gl.DYNAMIC_DRAW ? each = d : gl.bufferData(t, d, how);
        let now = null;
        const inst = /* @__PURE__ */ new Map();
        G.useProgram = (p) => gl.useProgram(now = p);
        G.linkProgram = (p) => {
          gl.linkProgram(p);
          if (gl.getProgramParameter(p, gl.LINK_STATUS)) inst.set(p, gl.getUniformLocation(p, "uInst"));
        };
        const hold = { 16: new Float32Array(16), 20: new Float32Array(20) };
        const one = (n, draw) => {
          const wide = each.length / n;
          const box = hold[wide];
          const at = inst.get(now);
          for (let k = 0, q = 0; k < n; k++) {
            for (let j = 0; j < wide; j++) box[j] = each[q++];
            gl.uniform4fv(at, box);
            draw();
          }
        };
        const f32 = (v) => v instanceof Float32Array ? v : new Float32Array(v);
        G.uniform1f = (u, x) => u && gl.uniform1f(u, x);
        G.uniform1i = (u, x) => u && gl.uniform1i(u, x);
        G.uniform2f = (u, x, y) => u && gl.uniform2f(u, x, y);
        G.uniform4f = (u, x, y, z, w) => u && gl.uniform4f(u, x, y, z, w);
        G.uniform3fv = (u, v) => u && gl.uniform3fv(u, f32(v));
        G.uniform4fv = (u, v) => u && gl.uniform4fv(u, f32(v));
        G.uniformMatrix3fv = (u, _, v) => u && gl.uniformMatrix3fv(u, false, f32(v));
        G.uniformMatrix4fv = (u, _, v) => u && gl.uniformMatrix4fv(u, false, f32(v));
        G.drawElementsInstanced = (m, c, t, o, n) => one(n, () => gl.drawElements(m, c, t, o));
        G.drawArraysInstanced = (m, o, c, n) => one(n, () => gl.drawArrays(m, o, c));
        G.texStorage2D = (t, _, f, w, h) => gl.texImage2D(t, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        G.texParameteri = (t, k, v) => gl.texParameteri(t, k, v);
        G.uniformMatrix3x2fv = (u, _, v) => u && gl.uniform2fv(u, f32(v));
        let flip = false;
        G.pixelStorei = (k, v) => {
          if (k === gl.UNPACK_FLIP_Y_WEBGL) flip = v;
          gl.pixelStorei(k, v);
        };
        G.texImage2D = (...a) => {
          if (a.length === 6 && flip && !quirk.flip) {
            const c = makeCanvas();
            c.width = a[5].width;
            c.height = a[5].height;
            const x = c.getContext("2d");
            x.translate(0, c.height);
            x.scale(1, -1);
            x.drawImage(a[5], 0, 0);
            a[5] = c;
          }
          gl.texImage2D(...a);
        };
        attempt("试贴图", () => probe(gl));
        return G;
      }
      function probe(gl) {
        const c = makeCanvas();
        c.width = c.height = 4;
        const x = c.getContext("2d");
        x.clearRect(0, 0, 4, 4);
        x.fillStyle = "rgb(255,0,0)";
        x.fillRect(0, 0, 4, 2);
        x.fillStyle = "rgba(0,0,255,0.5)";
        x.fillRect(0, 2, 4, 2);
        const t = gl.createTexture();
        const f = gl.createFramebuffer();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        const px = new Uint8Array(64);
        gl.readPixels(0, 0, 4, 4, gl.RGBA, gl.UNSIGNED_BYTE, px);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.deleteFramebuffer(f);
        gl.deleteTexture(t);
        const low = [...px.slice(4, 8)];
        const high = [...px.slice(52, 56)];
        quirk.seen = "".concat(low.join(","), " / ").concat(high.join(","));
        quirk.flip = low[2] > low[0];
        const blue = quirk.flip ? low : high;
        quirk.premul = blue[2] < 200;
        if (!quirk.flip) remark("贴图不会自己翻转，改成先画一张倒的（".concat(quirk.seen, "）"));
        if (!quirk.premul) remark("贴图不会预乘透明度，改在着色器里乘（".concat(quirk.seen, "）"));
      }
      return { SHADOW, translate, CALLS, NAMES, quirk, gl1 };
    })();
    $m["dom.js"] = (() => {
      const { makeCanvas, now } = $m["plat.js"];
      const vars = {};
      const stir = { flow: true, lift: 0 };
      const change = () => stir.flow = true;
      const live = { flush() {
      }, all: 0, risen: () => 0 };
      const gliding = /* @__PURE__ */ new Set();
      const parsed = /* @__PURE__ */ new Map();
      const ONE = /([\w-]+)|#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:=['"]?([^\]'"]*)['"]?)?\]|:not\(([^)]+)\)|(:first-child)/g;
      const one = (s) => {
        const q = { tag: "", id: "", cls: [], attr: [], not: [], first: false };
        for (const [, tag, id, cls, k, v, not, first] of s.matchAll(ONE)) {
          if (tag) q.tag = tag;
          if (id) q.id = id;
          if (cls) q.cls.push(cls);
          if (k) q.attr.push([k, v]);
          if (not) q.not.push(one(not));
          if (first) q.first = true;
        }
        return q;
      };
      function parse(s) {
        if (!parsed.has(s))
          parsed.set(
            s,
            s.split(",").map((t) => {
              const out = [];
              let near = false;
              for (const p of t.trim().split(/\s+/)) p === ">" ? near = true : (out.push({ ...one(p), near }), near = false);
              return out;
            })
          );
        return parsed.get(s);
      }
      const has = (n, [k, v]) => k === "hidden" ? n.hidden : n.attr[k] !== void 0 && (v === void 0 || n.attr[k] === v);
      const fits = (n, q) => (!q.tag || n.tag === q.tag) && (!q.id || n.id === q.id) && q.cls.every((c) => n.cls.has(c)) && q.attr.every((a) => has(n, a)) && !q.not.some((p) => fits(n, p)) && (!q.first || !!n.up && n.up.children[0] === n);
      function climbs(n, chain, i) {
        if (!fits(n, chain[i])) return false;
        if (!i) return true;
        if (chain[i].near) return !!n.up && climbs(n.up, chain, i - 1);
        for (let q = n.up; q; q = q.up) if (climbs(q, chain, i - 1)) return true;
        return false;
      }
      const matches = (n, chain) => climbs(n, chain, chain.length - 1);
      const px = (v) => parseFloat(v) || 0;
      class Css {
        constructor(n) {
          this.n = n;
        }
        setProperty(k, v) {
          var _a;
          const { n } = this;
          if (k === "--feed") return void (stir.lift = px(v));
          const box = n === html ? vars : (_a = n.vars) != null ? _a : n.vars = {};
          const key = k.slice(2);
          const val = String(v);
          if (box[key] === val) return;
          box[key] = val;
          change();
        }
        set cssText(s) {
          for (const [, k, v] of s.matchAll(/(--[\w-]+):([^;]+)/g)) this.setProperty(k, v);
        }
        // 只挪地方的，不用重新排版
        set transform(s) {
          const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(s);
          [this.n.tx, this.n.ty] = m ? [+m[1], +m[2]] : [0, 0];
        }
        set transformOrigin(s) {
          this.n.org = s.split(/\s+/).map((v) => px(v) / 100);
        }
        set left(s) {
          this.n.along = px(s) / 100;
        }
        set opacity(v) {
          if (this.n.dim === +v) return;
          this.n.dim = +v;
          this.n.stain();
        }
        set bottom(s) {
          if (this.n.low === px(s)) return;
          this.n.low = px(s);
          change();
        }
      }
      const kebab = (v) => String(v != null ? v : "");
      class Node {
        constructor(tag) {
          Object.assign(this, { tag, kids: [], up: null, cls: /* @__PURE__ */ new Set(), attr: {}, heard: [], vars: null, tx: 0, ty: 0, org: null, along: 0, dim: 1, low: 0 });
          Object.assign(this, { x: 0, y: 0, w: 0, h: 0, seen: 0, s: null, pic: null, layer: null, roll: null, full: 0, sc: 0 });
          Object.assign(this, { off: false, still: false, dead: false, _value: "", _checked: false, onclick: null, oninput: null, onchange: null, tabIndex: 0, title: "", type: "" });
          this.style = new Css(this);
          const names = this.cls;
          const put = (c, on) => {
            if (names.has(c) === on) return;
            on ? names.add(c) : names.delete(c);
            change();
          };
          this.classList = {
            add: (...l) => l.forEach((c) => put(c, true)),
            remove: (...l) => l.forEach((c) => put(c, false)),
            toggle: (c, on = !names.has(c)) => (put(c, !!on), !!on),
            replace: (a, b) => names.has(a) && (put(a, false), put(b, true), true),
            contains: (c) => names.has(c)
          };
        }
        // 它画在哪一张图层上，那一张要重画
        stain() {
          for (let q = this; q; q = q.up) if (q.layer) return void (q.layer.stale = true);
        }
        get id() {
          var _a;
          return (_a = this.attr.id) != null ? _a : "";
        }
        set id(v) {
          this.attr.id = v;
          ids.set(v, this);
          change();
        }
        get className() {
          return [...this.cls].join(" ");
        }
        set className(v) {
          const next = kebab(v).split(/\s+/).filter(Boolean);
          if (next.length === this.cls.size && next.every((c) => this.cls.has(c))) return;
          this.cls.clear();
          next.forEach((c) => this.cls.add(c));
          change();
        }
        get hidden() {
          return this.off;
        }
        set hidden(v) {
          if (this.off === !!v) return;
          this.off = !!v;
          change();
        }
        get inert() {
          return this.still;
        }
        set inert(v) {
          this.still = !!v;
        }
        get disabled() {
          return this.dead;
        }
        set disabled(v) {
          if (this.dead === !!v) return;
          this.dead = !!v;
          change();
        }
        get value() {
          return this._value;
        }
        set value(v) {
          this._value = v;
          change();
        }
        get checked() {
          return this._checked;
        }
        set checked(v) {
          this._checked = !!v;
          change();
        }
        get dataset() {
          return { by: this.attr["data-by"] };
        }
        setAttribute(k, v) {
          if (this.attr[k] === kebab(v)) return;
          k === "id" ? this.id = v : k === "class" ? this.className = v : this.attr[k] = kebab(v);
          change();
        }
        getAttribute(k) {
          var _a;
          return (_a = this.attr[k]) != null ? _a : null;
        }
        // ---------- 一家子 ----------
        get children() {
          return this.kids.filter((k) => k instanceof Node);
        }
        get firstChild() {
          var _a;
          return (_a = this.kids[0]) != null ? _a : null;
        }
        get lastChild() {
          var _a;
          return (_a = this.kids[this.kids.length - 1]) != null ? _a : null;
        }
        get firstElementChild() {
          var _a;
          return (_a = this.children[0]) != null ? _a : null;
        }
        get textContent() {
          return this.kids.map((k) => k instanceof Node ? k.textContent : k).join("");
        }
        set textContent(v) {
          const t = kebab(v);
          if (this.kids.length === (t ? 1 : 0) && (!t || this.kids[0] === t)) return;
          this.replaceChildren(...t ? [t] : []);
        }
        adopt(list) {
          return list.filter((k) => k !== "").map((k) => {
            if (typeof k !== "object") return String(k);
            if (!(k instanceof Node)) k = leaf(k);
            k.remove();
            k.up = this;
            return k;
          });
        }
        append(...list) {
          this.kids.push(...this.adopt(list));
          change();
        }
        prepend(...list) {
          this.kids.unshift(...this.adopt(list));
          change();
        }
        replaceChildren(...list) {
          const old = this.kids;
          this.kids = [];
          for (const k of old) if (k instanceof Node) k.up = null;
          this.append(...list);
        }
        replaceWith(n) {
          const { up } = this;
          if (!up) return;
          const i = up.kids.indexOf(this);
          this.remove();
          const [k] = up.adopt([n]);
          up.kids.splice(i, 0, k);
          change();
        }
        remove() {
          if (!this.up) return;
          const { kids } = this.up;
          kids.splice(kids.indexOf(this), 1);
          this.up = null;
          change();
        }
        querySelectorAll(s) {
          const list = parse(s);
          const out = [];
          const walk = (n) => {
            for (const k of n.children) {
              if (list.some((chain) => matches(k, chain))) out.push(k);
              walk(k);
            }
          };
          walk(this);
          return out;
        }
        querySelector(s) {
          var _a;
          return (_a = this.querySelectorAll(s)[0]) != null ? _a : null;
        }
        // ---------- 事件 ----------
        addEventListener(type, f, o) {
          this.heard.push([type, f, o === true || !!(o == null ? void 0 : o.capture)]);
        }
        emit(type, e = {}) {
          for (const [t, f] of [...this.heard]) if (t === type) f({ target: this, preventDefault() {
          }, ...e });
        }
        click() {
          press(this, 0);
        }
        focus() {
          document.activeElement = this;
        }
        setPointerCapture() {
        }
        // ---------- 量尺寸：先把版排好再答 ----------
        get on() {
          live.flush();
          return this.seen === live.all;
        }
        get offsetWidth() {
          return this.on ? this.w : 0;
        }
        get offsetHeight() {
          return this.on ? this.h : 0;
        }
        get clientWidth() {
          return this.offsetWidth;
        }
        get clientHeight() {
          return this.offsetHeight;
        }
        get scrollHeight() {
          return this.on ? Math.max(this.full, this.h) : 0;
        }
        get offsetTop() {
          var _a, _b;
          if (!this.on) return 0;
          let q = this.up;
          while (q && !((_a = q.s) == null ? void 0 : _a.sc)) q = q.up;
          return this.y - ((_b = q == null ? void 0 : q.y) != null ? _b : 0);
        }
        getBoundingClientRect() {
          const none = { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
          if (!this.on) return none;
          const [x, y] = [this.x + this.tx, this.y + this.ty - live.risen(this)];
          return { left: x, top: y, right: x + this.w, bottom: y + this.h, width: this.w, height: this.h };
        }
        get scrollTop() {
          return this.sc;
        }
        set scrollTop(v) {
          if (stir.flow) live.flush();
          this.slide = null;
          const to = Math.min(Math.max(0, this.full - this.h), Math.max(0, v));
          if (to === this.sc) return;
          this.sc = to;
          Promise.resolve().then(() => this.emit("scroll"));
        }
        scrollTo({ top, behavior }) {
          if (behavior !== "smooth") return void (this.scrollTop = top);
          live.flush();
          this.slide = { from: this.sc, to: Math.min(Math.max(0, this.full - this.h), Math.max(0, top)), at: now(), ms: 340 };
          gliding.add(this);
        }
      }
      const leaf = (c) => Object.assign(new Node("canvas"), { pic: c });
      const ids = /* @__PURE__ */ new Map();
      const html = new Node("html");
      const document = {
        documentElement: html,
        body: new Node("body"),
        activeElement: null,
        hidden: false,
        title: "",
        createElement: (tag) => tag === "canvas" ? makeCanvas() : new Node(tag),
        getElementById: (id) => {
          var _a;
          return (_a = ids.get(id)) != null ? _a : null;
        },
        querySelectorAll: (s) => document.body.querySelectorAll(s)
      };
      html.append(document.body);
      function plant([tag, attr, ...kids]) {
        const n = new Node(tag);
        for (const [k, v] of Object.entries(attr)) {
          if (k === "hidden") n.off = true;
          else n.setAttribute(k, v);
          if (k === "type") n.type = v;
        }
        n.append(...kids.map((k) => typeof k === "string" ? k : plant(k)));
        return n;
      }
      function press(node, detail = 1) {
        var _a, _b, _c;
        const path = [];
        for (let q = node; q; q = q.up) path.push(q);
        if (path.some((q) => q.dead)) return;
        let halt = false;
        let kept = false;
        const e = { type: "click", target: node, detail, preventDefault: () => kept = true, stopPropagation: () => halt = true };
        const run = (q, early) => {
          for (const [t, f, c] of [...q.heard]) if (t === "click" && c === early) f(e);
        };
        for (let i = path.length; i--; ) {
          run(path[i], true);
          if (halt) return;
        }
        for (const q of path) {
          run(q, false);
          (_a = q.onclick) == null ? void 0 : _a.call(q, e);
          if (halt) return;
        }
        const tick = !kept && ((_b = path.find((q) => q.tag === "label")) == null ? void 0 : _b.querySelector("[type=checkbox]"));
        if (tick) {
          tick.checked = !tick.checked;
          (_c = tick.onchange) == null ? void 0 : _c.call(tick, { target: tick });
        }
      }
      return { vars, stir, live, gliding, parse, matches, Node, leaf, document, plant, press };
    })();
    $m["marks.js"] = (() => {
      const { round, now } = $m["plat.js"];
      const { document } = $m["dom.js"];
      function sunk(t = now()) {
        if (document.documentElement.cls.has("still")) return 0;
        const p = t % 1600 / 1600;
        if (p < 0.62) return 0;
        const k = p < 0.76 ? (p - 0.62) / 0.14 : (1 - p) / 0.24;
        return k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      }
      const shape = (g, x, y, w, h, r, fill) => {
        g.beginPath();
        round(g, x, y, w, h, r);
        g.fillStyle = fill;
        g.fill();
      };
      function keycap(g, n) {
        const { x, y, w, h, s } = n;
        const d = s.beat ? s.deep * sunk() : 0;
        if (s.deep) {
          shape(g, x, y + s.deep, w, h, s.r, s.col);
          shape(g, x, y + d, w, h, s.r, s.col);
          shape(g, x + 2, y + d + 2, w - 4, h - 4, s.r - 2, s.face);
        } else {
          g.beginPath();
          round(g, x + 1, y + 1, w - 2, h - 2, s.r - 1);
          g.strokeStyle = s.col;
          g.lineWidth = 2;
          g.stroke();
        }
        n.sink = d;
        if (n.glyph === void 0) return;
        const k = (s.deep ? w > 40 ? 26 : 16 : 15) / 24;
        g.save();
        g.translate(x + w / 2, y + d + h / 2);
        g.rotate(n.glyph * Math.PI / 180);
        g.scale(k, k);
        g.fillStyle = s.col;
        g.beginPath();
        g.moveTo(-6.5, -9.5);
        g.lineTo(9.5, 0);
        g.lineTo(-6.5, 9.5);
        g.closePath();
        g.fill();
        g.restore();
      }
      const dot = (g, x, y, r, fill) => {
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fillStyle = fill;
        g.fill();
      };
      function slider(g, n, c) {
        const { x, y, w, h } = n;
        g.fillStyle = c.ink;
        g.fillRect(x, y + h / 2 - 1, w, 2);
        const at = x + 10 + (w - 20) * Math.min(1, Math.max(0, +n._value || 0));
        const mine = n.id === "o-music";
        dot(g, at, y + h / 2, 10, mine ? c.b : c.a);
        if (mine) dot(g, at, y + h / 2, 5, c.paper);
      }
      function tick(g, { x, y, w, h }, color) {
        g.strokeStyle = color;
        g.lineWidth = 2;
        g.beginPath();
        g.arc(x + w / 2, y + h / 2, w / 2 - 1, 0, Math.PI * 2);
        g.stroke();
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(x, y + h / 2);
        g.lineTo(x + w, y + h / 2);
        g.moveTo(x + w / 2, y);
        g.lineTo(x + w / 2, y + h);
        g.stroke();
      }
      function disc(g, { x, y, w, h }) {
        const [a, b, r] = [x + w / 2, y + h / 2, w / 2];
        dot(g, a, b, r * 0.84, "#1b3fd1");
        dot(g, a, b, r * 0.62, "#f4f7f9");
        dot(g, a, b, r * 0.46, "#f54352");
      }
      return { sunk, keycap, slider, tick, disc };
    })();
    $m["dress.js"] = (() => {
      const { P, round } = $m["plat.js"];
      const { document, vars } = $m["dom.js"];
      const { keycap, disc, slider, tick } = $m["marks.js"];
      const $ = (id) => document.getElementById(id);
      const num = (v) => parseFloat(v) || 0;
      const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
      const DAY = { paper: "#f4f7f9", a: "#ff4655", b: "#1b45d6", ink: "#1b1347", field: "#1b45d6", rim: "#1b45d6", fg: "#f4f7f9" };
      const tint = (hex, a) => "rgba(".concat([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(","), ",").concat(a, ")");
      function palette() {
        const c = { ...DAY, W: P.W, H: P.H, top: P.top, under: P.under, right: P.right, foot: P.foot };
        for (const k in DAY) if (vars[k]) c[k] = vars[k];
        for (const k of ["band", "lane", "nx", "ny", "nw"]) c[k] = num(vars[k]);
        if (c.rim === "transparent") c.rim = null;
        c.edge = vars.blend === "screen" ? tint(c.ink, 0.45) : "";
        c.key = Object.values(c).join();
        c.sign = Math.min(c.W * 0.3, c.H * 0.42);
        c.poster = Math.min(c.H * 0.62, c.W * 1.22, c.H - c.under - c.foot - 206);
        c.side = Math.max(c.poster * 5 / 7, 286);
        c.tile = Math.min((c.W - 32 - 24) / 4, 150);
        c.wide = 4 * c.tile + 24;
        return c;
      }
      const own = (n, k) => {
        var _a;
        for (let q = n; q; q = q.up) if (((_a = q.vars) == null ? void 0 : _a[k]) !== void 0) return q.vars[k];
        return void 0;
      };
      const FILL = { l: 0, t: 0, r: 0, b: 0 };
      const NONE = { off: true };
      const WALL = "#b9bdc6";
      const DARK = "#17132e";
      const busy = () => !$("b-dead").hidden || !$("hint").hidden;
      const covered = () => !$("menu").hidden || !$("help").hidden;
      const cardX = (c, n) => {
        const many = num(own(n, "n")) || 2;
        const s = Math.min(c.W * 0.34, c.H * 0.46, c.W * 0.92 / many);
        return { s, l: c.W / 2 - s * (many / 2 - 0.04) };
      };
      const lined = (c) => c.edge ? [1.5, c.edge] : null;
      const RULES = [
        ["html, body", (c) => ({ w: c.W, h: c.H, col: c.ink, pe: "none" })],
        [".sr, #live, #no-gl, #gl, #t-who, claude-share", NONE],
        ["h1, h2, h3, h4, b", { fw: 1 }],
        ["button", { dir: "text", ta: "center", vc: true, p: [9, 14], minH: 44, r: 2 }],
        [".big", (c) => ({ bg: c.ink, col: c.paper, fw: 1, p: [9, 26], sink: 2 })],
        [".row", { dir: "row", wrap: true, gap: 8, align: "center" }],
        [".row button:not(.big), .col button:not(.big)", { fw: 1 }],
        ["kbd", { fs: 11, fw: 1 }],
        [".foot", { fs: 14 }],
        ["#board", { abs: FILL, pe: "auto" }],
        // ---------- 玩一关 ----------
        ["#play", (c) => ({ abs: FILL, col: c.fg })],
        ["#play button, #play .hint", { pe: "auto" }],
        [".tags", { abs: FILL }],
        [".tags span", { lay: true, bleed: 8, abs: { l: 0, t: 0 }, p: [1, 8], r: 2, fs: 14, lh: 1.5, fw: 1 }],
        [".tags .who", (c) => ({ shift: [-0.5, -1, 0, -5], bg: c.ink, col: c.paper, paint: (g, n) => spike(g, n.x + n.w / 2, n.y + n.h - 1, 0, 5, c.ink) })],
        [".tags .what", (c) => ({ shift: [-0.5, 0, 0, 4], bg: c.ink, col: c.paper })],
        [".tags .side", (c) => ({ shift: [0, -0.5, 9, 0], paint: (g, n) => spike(g, n.x + 1, n.y + n.h / 2, 1, 6, c.ink) })],
        [".slug", (c) => ({ lay: true, bleed: 3, abs: { l: c.nx + c.nw + 18, t: c.ny - 3 }, maxW: c.right - c.nx - c.nw - 24 })],
        ["#play.soft .slug", (c) => ({ abs: { l: c.nx, t: c.ny - 3 }, maxW: c.right - c.nx - 8 })],
        [".nm", (c) => ({ fs: 20, lh: 1.2, halo: c.rim })],
        [".rule", (c) => ({ m: [4, 0, 0], fs: 14, halo: c.rim })],
        [".rule span", { keep: true }],
        [".rule.new", (c) => ({ fit: true, m: [6, 0, 0], p: [3, 10], bg: c.fg, col: c.field, fw: 1, halo: null })],
        [".note", (c, n) => n.kids.length ? { lay: true, bleed: 3, fade: 300, abs: { b: c.band + 14 }, dir: "text", maxW: c.W - 32, ta: "center", fs: 15, fw: 1, p: [6, 14], r: 2, bal: true, keep: true, halo: c.rim, op: busy() ? 0 : 1 } : NONE],
        [".note.now", (c) => ({ bg: c.paper, col: c.ink, halo: null, bd: lined(c) })],
        [".then", { atom: true, dir: "row", align: "center", m: [0, 0, 0, 3] }],
        [".dead", (c) => ({ lay: true, bleed: 3, abs: { b: c.band + 12 }, bg: c.ink, col: c.paper, ring: [2, c.paper], fw: 1, sink: 2 })],
        // 矮屏幕上，提示框盖住关名，把棋盘让出来
        [".hint", (c) => ({ lay: true, abs: c.H <= 700 ? { l: 14, r: 14, t: c.under } : { l: 14, r: 14, b: c.band + 12 }, bg: c.paper, col: c.ink, p: [16, 18], r: 2, bd: lined(c) })],
        [".hint p", { keep: true, bal: true, minH: 48, vc: true }],
        [".hint .row", { m: [10, 0, 0] }],
        [".hint .big", { p: [9, 14] }],
        [".hint button:not(.big)", (c) => ({ bd: [1.5, c.ink] })],
        ["#play.quiet .note:not(.won), #play.quiet .hint, #play.quiet .dead", { op: 0, fade: 350 }],
        // ---------- 底下那条纸 ----------
        [".band", (c) => ({ abs: { l: 0, r: 0, b: 0 }, h: c.band, col: c.ink })],
        [".band.lay", (c) => ({ lay: true, flat: c.paper, z: 3 })],
        ["#strip", (c) => ({ lay: true, tape: true, abs: { l: 0, t: 0 }, w: c.W, h: c.lane })],
        [".desk", (c) => ({ lay: true, fade: 350, abs: { l: 0, r: 0, b: c.foot }, h: 58, p: [0, 12, 8], dir: "row", just: "between", align: "center" })],
        [".count", { dir: "text", minW: 52, fs: 22, fw: 1, lh: 1.1 }],
        [".count small", { fs: 12, fw: 0, il: 3 }],
        [".tools", { dir: "row" }],
        [".tools button", { fs: 14, fw: 1, p: [9, 9], pe: "auto" }],
        [".tools kbd", NONE],
        [".soft #strip, .soft #p-count, .soft #b-undo, .soft #b-restart, .soft #b-hint, .band:not(.soft) #b-skip, .passed #b-skip", NONE],
        [".soft .tools", { grow: 1, just: "between" }],
        [".soft #b-menu", { m: [0, 0, 0, "auto"] }],
        [".band.quiet .desk", { op: 0 }],
        ["#b-next, #s-stop", (c) => ({ lay: true, pe: "auto", abs: { r: 12, t: c.lane / 2 }, shift: [0, -0.5, 0, 0] })],
        [".lesson", (c) => ({ lay: true, abs: { l: 16, r: 16, t: 0 }, h: c.lane, just: "center", align: "center", gap: 8, fs: 16, lh: 1.45, fw: 1 })],
        [".lesson button", { pe: "auto", fs: 16 }],
        ["#x-text", { maxW: 496 }],
        ["#x-do", (c, n) => n.kids.length ? { dir: "row", align: "center", gap: 12, fw: 1 } : NONE],
        // 过了以后：话占一行，两排按键和按钮并着放
        [".passed .lesson", { dir: "row", wrap: true, just: "center", vj: "center", align: "center", gap: [6, 12] }],
        [".passed #x-text", { whole: true, ta: "center" }],
        [".passed .big", { p: [9, 16] }],
        // 键帽：会自己一下一下地按
        [".keycap", (c) => ({ lay: true, pe: "auto", bleed: 7, w: 54, h: 40, r: 8, fs: 14, fw: 1, dir: "text", ta: "center", vc: true, lh: 1, deep: 5, beat: true, face: c.paper, paint: keycap })],
        [".note .keycap", { w: 32, h: 28, m: [0, 0, 3, 7], r: 6, deep: 3 }],
        [".note .word", { w: void 0, p: [0, 9] }],
        ["#x-do .word", { w: void 0, p: [0, 14], fs: 16 }],
        ["#x-do.both", { dir: "col", align: "start", gap: 4 }],
        [".both > div", { dir: "row", align: "center", gap: 4, h: 28, fs: 14 }],
        [".both b", { w: 64 }],
        [".both .keycap, .both i", (c) => ({ lay: false, pe: "none", bleed: 0, w: 26, h: 24, r: 5, m: 0, deep: 0, beat: false, col: c.b, dir: "text", ta: "center", vc: true })],
        [".both > :first-child .keycap", (c) => ({ col: c.a })],
        // ---------- 标题、章名 ----------
        ["#title", { abs: FILL }],
        ["#title button", { pe: "auto" }],
        ["#title .under", (c) => ({ lay: true, bleed: 2, abs: { l: c.W / 2 - c.sign * 1.03, r: 12, t: c.H * 0.232 + c.sign } })],
        ["#title .tag", { fs: 20, fw: 1, lh: 1.2 }],
        ["#title .lead", { m: [11, 0, 0], fs: 16, lh: 1.55, dir: "col" }],
        ["#title .lead span", { dir: "text", bal: true }],
        ["#title u", (c) => ({ ul: [c.a, 3, 4] })],
        ["#title .it", (c) => ({ ul: [c.b, 3, 4] })],
        ["#title .row", (c) => ({ m: [clamp(c.H * 0.028, 12, 30), 0, 0, -1], gap: 0 })],
        ["#title .row button:not(.big), #menu .row button:not(.big)", { p: [9, 9] }],
        ["#title .row .big, #menu .row .big", { p: [9, 20], m: [0, 6, 0, 0] }],
        ["#title .foot", (c) => ({ lay: true, abs: { l: c.W / 2 - c.sign * 1.03, b: clamp(c.H * 0.034, 16, 36) + c.foot }, fs: 15, fw: 1 })],
        ["#card", { abs: FILL }],
        ["#card .words", (c, n) => ({ lay: true, abs: { l: cardX(c, n).l, r: 14, t: c.H * 0.42 + cardX(c, n).s * 0.6 } })],
        ["#c-name", { fs: 14, fw: 1 }],
        ["#c-line", (c, n) => ({ fs: 20, fw: 1, lh: 1.3, keep: true, maxW: Math.max(cardX(c, n).s * 2, 260) })],
        ["#c-tile", { m: [14, 0, 0] }],
        ["#card .foot", (c, n) => ({ lay: true, abs: { l: cardX(c, n).l, b: clamp(c.H * 0.04, 20, 40) + c.foot } })],
        // ---------- 过关 ----------
        ["#win", (c) => ({ abs: FILL, pe: "auto", sc: true, col: c.fg, just: "center", align: "start", gap: 14, p: [c.under, 0, c.foot + 14, (c.W - c.side) / 2] })],
        [".sheet", (c) => ({ w: c.poster * 5 / 7, h: c.poster })],
        ["#w-sheet", (c, n) => ({ abs: FILL, ...n.kids.length && { lay: true, bleed: 40, shadow: 0.22 } })],
        [".sheet canvas", { abs: FILL, lay: true, raw: true }],
        ["#w-head", (c) => ({ abs: { l: -1, t: c.poster * 0.635 }, w: 2, h: c.poster * 0.215, lay: true, flat: c.ink })],
        ["#win .side", (c) => ({ lay: true, bleed: 3, w: c.side })],
        ["#win h2", (c) => ({ fs: 22, lh: 1.2, halo: c.rim })],
        ["#w-stat", (c) => ({ m: [0, 0, 10], halo: c.rim })],
        // 四个按钮尽量排在一行：大的最宽 112，另外三个各四个字
        ["#win .col", (c) => ({ dir: "row", wrap: true, gap: [2, clamp((c.side - 292) / 3 - 5.5, 9, 20)], align: "center" })],
        ["#win .col button:not(.big)", (c) => ({ p: [9, 5, 9, 0], halo: c.rim })],
        ["#win .big", (c) => ({ bg: c.fg, col: c.field, p: [9, 18], minW: 97 })],
        ["#w-extra:not(.big)", (c) => ({ p: [7, 10], m: [2, 0], bd: [1.5, c.fg] })],
        ["#win.few #w-save, #win.few #w-wav", NONE],
        // ---------- 整首组曲 ----------
        ["#suite", (c) => ({ abs: FILL, col: c.fg })],
        [".hang", (c, n) => ({ abs: { l: 0, r: 0, t: Math.max(0, c.under - 16), b: n.low }, cols: num(own(n, "n")) || 1, cell: [num(own(n, "w")), num(own(n, "w")) * 1.4], gap: num(own(n, "g")), align: "center", just: "center" })],
        [".hang i", (c) => ({ lay: true, zoom: 1, bd: [1, tint(c.fg, 0.34), [3, 3]] })],
        [".hang i.now", (c, n) => ({ zoom: num(own(n, "z")) || 1.4, z: 2, shadow: 0.4, bleed: 24 })],
        [".hang i.done", { bd: null }],
        [".hang canvas", { abs: FILL, lay: true, raw: true }],
        [".coda", (c) => ({ lay: true, pe: "auto", abs: { l: 0, r: 0, b: 0 }, minH: c.band, bg: c.paper, col: c.ink, z: 4, p: [12, 20, 12 + c.foot], just: "center", align: "start", gap: 6 })],
        ["#s-text", { fw: 1, fs: 16, bal: true, keep: true }],
        [".coda .row", { cols: 2, gap: [0, 22], dir: "row" }],
        [".coda .row button:not(.big)", { p: [9, 0], ta: "left" }],
        // ---------- 海报墙 ----------
        ["#wall", { abs: FILL, pe: "auto", sc: true, lay: true, flat: WALL, col: DARK }],
        ["#wall header", (c) => ({ lay: true, pin: "top", z: 1, dir: "row", wrap: true, align: "center", gap: [0, 14], p: [c.top - 6, (c.W - c.wide) / 2, 4], bg: WALL })],
        ["#wall h2", { fs: 20, lh: 1 }],
        ["#l-back", (c) => ({ fw: 1, p: [9, 0, 9, 14], m: [0, Math.max(0, c.W - c.right - (c.W - c.wide) / 2), 0, "auto"] })],
        ["#l-vols", { dir: "row", m: [0, 0, 0, -14] }],
        ["#l-vols button", { fw: 1 }],
        ["#l-vols [aria-current='true']", { paint: (g, n) => (g.fillStyle = DARK, g.fillRect(n.x + 14, n.y + n.h - 10, n.w - 28, 3)) }],
        ["#l-key", { dir: "row", align: "center", gap: 7, m: [0, 0, 0, "auto"], fs: 14 }],
        ["#l-grid", (c) => ({ align: "center", p: [4, 0, 40 + c.foot] })],
        [".vol", (c) => ({ w: c.wide, gap: 13, p: [14, 0, 10] })],
        [".vh", { lay: true, dir: "row", align: "center", gap: 14 }],
        [".vh h3", { fs: 22, lh: 1.3 }],
        [".vh button", { m: [0, 0, 0, "auto"], p: [9, 0, 9, 14], fw: 1 }],
        [".ch", (c) => ({ lay: true, cols: 4, cell: [c.tile, c.tile * 1.4], gap: 8 })],
        [".ch ul", { contents: true }],
        [".ch button", (c) => ({ dir: "col", p: 0, w: c.tile, h: c.tile * 1.4 })],
        [".ch .thumb", (c, n) => ({ abs: FILL, bg: own(n, "pp") })],
        [".cap", (c, n) => ({ abs: { l: c.tile * 0.06, b: c.tile * 0.07 }, col: own(n, "pb"), fs: clamp(c.tile * 0.1, 11, 16), fw: 1, lh: 1 })],
        [".cover .cap", (c, n) => ({ col: own(n, "pi") })],
        [".cap small", (c) => c.tile > 88 ? { fs: clamp(c.tile * 0.1, 11, 16) * 0.84, op: 0.8, ir: 5 } : NONE],
        [".ch [aria-disabled] .cap", { op: 0.65 }],
        [".best", (c, n) => ({ abs: { r: c.tile * 0.06, b: c.tile * 0.07 }, w: clamp(c.tile * 0.1, 10, 15), h: clamp(c.tile * 0.1, 10, 15), paint: (g) => tick(g, n, own(n, "pb")) })],
        ["#l-key .best", (c, n) => ({ abs: null, w: 13, h: 13, paint: (g) => tick(g, n, DARK) })],
        [".end", { lay: true, dir: "row", align: "center", just: "center", paint: (g, n) => {
          const [b] = n.flow;
          g.fillStyle = tint(DARK, 0.35);
          g.fillRect(n.x, n.y + n.h / 2 - 0.75, b.x - n.x - 20, 1.5);
          g.fillRect(b.x + b.w + 20, n.y + n.h / 2 - 0.75, n.x + n.w - b.x - b.w - 20, 1.5);
        } }],
        [".last", (c) => ({ w: clamp(c.tile * 0.78, 88, 120), h: clamp(c.tile * 0.78, 88, 120), r: 60, p: 0, bg: DARK, col: "#f4f7f9", fs: clamp(c.tile * 0.15, 16, 22) })],
        [".last.done", { bg: "#f4f7f9", col: DARK, paint: disc }],
        [".last[aria-disabled]", { bg: null, col: DARK, bd: [1.5, DARK, [4, 4]], op: 0.6 }],
        // ---------- 弹窗 ----------
        [".modal", (c) => ({ abs: FILL, pe: "auto", lay: true, flat: "rgba(10,10,24,0.42)", z: 5, just: "center", align: "center", p: [c.under, 16, c.foot + 16] })],
        [".modal > *", (c) => ({ lay: true, sc: true, flat: c.paper, col: c.ink, w: Math.min(420, c.W - 32), maxH: c.H - c.under - c.foot - 16, p: [26, 28] })],
        [".modal form > *", { lay: true }],
        [".modal h2", { fs: 26, m: [0, 0, 12] }],
        [".modal label", { dir: "row", align: "center", gap: 14, minH: 44, fw: 1, bal: true }],
        [".modal input[type=range]", (c) => ({ grow: 1, w: void 0, minW: 80, h: 28, pe: "auto", paint: (g, n) => slider(g, n, c) })],
        [".modal .chk input", (c) => ({ w: 20, h: 20, paint: (g, n) => check(g, n, c) })],
        [".modal .row", { m: [18, 0, 0] }],
        ["#menu .row", { gap: 0 }],
        ["#m-lost", { m: [8, 0, 0], fs: 14, bal: true, keep: true }],
        ["#m-reset", (c) => ({ m: [16, 0, 0], p: [10, 0, 0], fs: 14, ta: "left", r: 0, paint: (g, n) => (g.fillStyle = tint(c.ink, 0.22), g.fillRect(n.x, n.y, n.w, 1.5)) })],
        ["#m-check, #m-seen", { p: [6, 0], fs: 14, ta: "left", r: 0 }],
        // ---------- 怎么玩 ----------
        [".modal .book", { p: [20, 20, 0] }],
        [".book h2, .book .show, .book .keys, .book h3, .book li, .book #h-now", { lay: true }],
        [".show", { dir: "row", just: "center", align: "center", gap: 14, m: [0, 0, 12], p: [16, 14], bg: "#1d1043", col: "#f4f7f9", fw: 1 }],
        // 窄手机上，演示的棋盘让一让：两排按键宽 154，左右留白和间距 82，一个都不能切掉
        ["#h-board", (c, n) => {
          var _a;
          const w = Math.min(120, Math.min(420, c.W - 32) - 236);
          return { w, h: w * ((_a = n.tall) != null ? _a : 1), paint: n.sketch };
        }],
        [".show .both > div", { m: [6, 0, 0], fs: 14 }],
        [".show .both .keycap, .show .both i", { col: "#f4f7f9", face: "#1d1043" }],
        [".book ol, .book ul", { p: [0, 0, 0, 21] }],
        [".book li", { dir: "text", m: [0, 0, 6], p: [4, 8], r: 2, bleed: 20, paint: (g, n) => bullet(g, n) }],
        [".book li b", { fs: 17 }],
        [".tile", (c, n) => ({ atom: true, w: 26 * n.wide, h: 26, m: [0, 8, 0, 0], paint: n.sketch })],
        ["#c-tile .tile", (c, n) => ({ w: 52 * n.wide, h: 52, m: 0 })],
        ["#h-rules b", { block: true }],
        ["#h-rules .on", (c) => ({ bg: tint(c.ink, 0.11) })],
        [".book h3", { m: [10, 0, 2], fs: 15 }],
        [".book .keys", { dir: "text", m: [8, 0, 0], fs: 14 }],
        [".book .keys kbd", (c) => ({ atom: true, m: [0, 5, 0, 0], p: [3, 6], bd: [1.5, c.ink], r: 4, lh: 1 })],
        [".book .keys span", { ir: 14 }],
        ["#h-now", { m: [4, 8], fw: 1 }],
        [".modal .book .row", (c) => ({ lay: true, bleed: 40, pin: "bottom", z: 6, m: 0, p: [12, 0, 20], bg: c.paper })],
        [".cue", (c, n) => n.up.up.cls.has("more") ? { abs: { l: 0, r: 0, t: -38 }, h: 38, fs: 13, fw: 1, ta: "center", p: [18, 0, 0], pe: "none", paint: (g, q) => fade(g, q, c.paper) } : NONE],
        ["#toast", (c) => ({ lay: true, abs: { t: c.under + 4 }, maxW: c.W - 28, bg: c.ink, col: c.paper, p: [9, 18], fw: 1, r: 2, z: 9, bal: true, keep: true, ta: "center" })],
        ["#toast.low", (c) => ({ abs: { b: c.foot + 22 } })],
        ["#exam", { lay: true, raw: true, abs: FILL, pe: "auto", z: 8 }],
        ["#title .under, #title .foot, .note, .dead, .hint, .slug, .tags, .desk, .lesson", () => covered() ? NONE : {}]
      ];
      function spike(g, x, y, dir, r, color) {
        g.fillStyle = color;
        g.beginPath();
        if (dir) g.moveTo(x, y - r), g.lineTo(x - r, y), g.lineTo(x, y + r);
        else g.moveTo(x - r, y), g.lineTo(x, y + r), g.lineTo(x + r, y);
        g.closePath();
        g.fill();
      }
      function fade(g, n, paper) {
        const q = g.createLinearGradient(0, n.y, 0, n.y + n.h);
        q.addColorStop(0, tint(paper, 0));
        q.addColorStop(0.55, paper);
        g.fillStyle = q;
        g.fillRect(n.x, n.y, n.w, n.h);
        const [x, y] = [n.x + n.w / 2 + 37, n.y + n.h - 10];
        g.fillStyle = n.s.col;
        g.beginPath();
        g.moveTo(x - 5, y - 3);
        g.lineTo(x + 5, y - 3);
        g.lineTo(x, y + 3);
        g.fill();
      }
      function bullet(g, n) {
        const i = n.up.children.indexOf(n) + 1;
        const { fs } = n.s;
        const y = n.lines[0].y + n.lines[0].h / 2;
        g.fillStyle = n.s.col;
        if (n.up.tag === "ol") {
          g.font = "".concat(fs, "px sans-serif");
          g.textAlign = "right";
          g.fillText("".concat(i, "."), n.x - 4, y + fs * 0.37);
          g.textAlign = "left";
          return;
        }
        g.beginPath();
        g.arc(n.x - 7, y, 2.6, 0, Math.PI * 2);
        g.fill();
      }
      function check(g, n, c) {
        const { x, y, w, h } = n;
        g.beginPath();
        round(g, x + 1, y + 1, w - 2, h - 2, 3);
        if (!n._checked) {
          g.strokeStyle = tint(c.ink, 0.6);
          g.lineWidth = 1.5;
          g.stroke();
          return;
        }
        g.fillStyle = c.b;
        g.fill();
        g.strokeStyle = c.paper;
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(x + w * 0.25, y + h * 0.52);
        g.lineTo(x + w * 0.43, y + h * 0.7);
        g.lineTo(x + w * 0.76, y + h * 0.32);
        g.stroke();
      }
      return { DAY, tint, palette, RULES };
    })();
    $m["box.js"] = (() => {
      var _a;
      const { P, round, dash, makeCanvas } = $m["plat.js"];
      const { document, stir, live, parse, matches } = $m["dom.js"];
      const { RULES, palette } = $m["dress.js"];
      const book = { id: {}, cls: {}, tag: {} };
      let count = 0;
      for (const [sel, p] of RULES)
        for (const chain of parse(sel)) {
          const q = chain[chain.length - 1];
          const [shelf, k] = q.id ? [book.id, q.id] : q.cls.length ? [book.cls, q.cls[0]] : [book.tag, q.tag];
          (shelf[k] = (_a = shelf[k]) != null ? _a : []).push({ chain, p, i: count++ });
        }
      const PASS = ["col", "fs", "fw", "lh", "ta", "halo", "pe", "keep", "bal", "z"];
      const BASE = { fs: 15, fw: 0, lh: 1.6, ta: "left", pe: "auto", z: 0 };
      let c = null;
      const four = (v) => {
        var _a2, _b;
        return Array.isArray(v) ? [v[0], v[1], (_a2 = v[2]) != null ? _a2 : v[0], (_b = v[3]) != null ? _b : v[1]] : [v != null ? v : 0, v != null ? v : 0, v != null ? v : 0, v != null ? v : 0];
      };
      function styled(n, up) {
        var _a2, _b, _c, _d;
        const s = {};
        for (const k of PASS) s[k] = up[k];
        const own = [...(_a2 = book.tag[""]) != null ? _a2 : [], ...(_b = book.tag[n.tag]) != null ? _b : [], ...(_c = book.id[n.id]) != null ? _c : []];
        for (const k of n.cls) if (book.cls[k]) own.push(...book.cls[k]);
        if (own.length > 1) own.sort((a, b) => a.i - b.i);
        for (const r of own) if (matches(n, r.chain)) Object.assign(s, typeof r.p === "function" ? r.p(c, n) : r.p);
        s.dir = (_d = s.dir) != null ? _d : n.kids.some((k) => typeof k === "string") ? "text" : "col";
        return seal(s);
      }
      const seal = (s) => {
        var _a2, _b;
        return s.P = four(s.p), s.M = four(s.m), s.G = Array.isArray(s.gap) ? s.gap : [(_a2 = s.gap) != null ? _a2 : 0, (_b = s.gap) != null ? _b : 0], s;
      };
      const ghost = (up, t) => {
        const s = { dir: "text" };
        for (const k of PASS) s[k] = up[k];
        return { tag: "", s: seal(s), flow: [t], float: [], kids: [], cls: /* @__PURE__ */ new Set(), x: 0, y: 0, w: 0, h: 0, tx: 0, ty: 0, dim: 1 };
      };
      function tree(n, up) {
        const s = n.s = styled(n, up);
        if (s.off) return false;
        n.seen = live.all;
        n.flow = [];
        n.float = [];
        for (const k of n.kids) {
          if (typeof k === "string") n.flow.push(s.dir === "text" ? k : ghost(s, k));
          else if (!k.off && tree(k, s)) k.s.contents ? (n.flow.push(...k.flow), n.float.push(...k.float)) : (k.s.abs ? n.float : n.flow).push(k);
        }
        return true;
      }
      const far = (v) => v === "auto" ? 0 : v;
      const mx = (k) => far(k.s.M[1]) + far(k.s.M[3]);
      const my = (k) => k.s.M[0] + k.s.M[2];
      const face = (s) => "".concat(s.fw ? "bold " : "").concat(s.fs, "px sans-serif");
      let pen = null;
      const widths = {};
      function wide(t, f) {
        var _a2;
        const shelf = (_a2 = widths[f]) != null ? _a2 : widths[f] = {};
        if (shelf[t] === void 0) {
          pen = pen != null ? pen : makeCanvas().getContext("2d");
          pen.font = f;
          shelf[t] = pen.measureText(t).width;
        }
        return shelf[t];
      }
      const span = (t, s) => {
        var _a2;
        const f = face(s);
        let w = 0;
        for (const u of (_a2 = t.match(/[\w.<>,/~%-]+|[^]/gu)) != null ? _a2 : []) w += wide(u, f);
        return w;
      };
      const HANG = "，。：；、！？）」》…";
      function units(t, keep) {
        var _a2;
        const out = [];
        let glue = false;
        for (const u of (_a2 = t.match(/[\w.<>,/~%-]+|[^]/gu)) != null ? _a2 : []) {
          const last = out[out.length - 1];
          if (u === "\n" || last === void 0 || last === "\n") {
            out.push(u);
            glue = u === " ";
            continue;
          }
          const stick = glue || u === " " || HANG.includes(u) || /[「（《]$/.test(last) || keep && u !== " " && !/[，。；：、！？…」\s]$/.test(last);
          stick ? out[out.length - 1] += u : out.push(u);
          glue = u === " ";
        }
        return out;
      }
      function spill(n, out = []) {
        for (const k of n.flow) {
          if (typeof k === "string") out.push({ t: k, s: n.s });
          else if (k.s.atom) {
            measure(k, 1e4, false);
            out.push({ k });
          } else {
            if (k.s.block) out.push({ br: true });
            if (k.s.il) out.push({ gap: k.s.il });
            spill(k, out);
            if (k.s.ir) out.push({ gap: k.s.ir });
            if (k.s.block) out.push({ br: true });
          }
        }
        return out;
      }
      function lines(items, width) {
        const out = [];
        out.cut = 0;
        let L = { bits: [], w: 0 };
        const push = () => {
          const end = L.bits[L.bits.length - 1];
          if ((end == null ? void 0 : end.t) === " ") L.bits.pop(), L.w -= end.w;
          out.push(L);
          L = { bits: [], w: 0 };
        };
        const add = (bit, tied) => {
          if (L.bits.length && !tied && L.w + bit.w > width + 0.5) push();
          if (bit.t === " " && !L.bits.length) return;
          const last = L.bits[L.bits.length - 1];
          if ((last == null ? void 0 : last.t) && bit.t && last.s === bit.s) last.t += bit.t, last.w += bit.w;
          else L.bits.push(bit);
          L.w += bit.w;
        };
        for (const q of items) {
          if (q.br) L.bits.length && push();
          else if (q.gap) add({ w: q.gap }, true);
          else if (q.k) add({ k: q.k, w: q.k.w + mx(q.k) });
          else
            units(q.t, q.s.keep).forEach((u, i) => {
              if (u === "\n") return push();
              const w = span(u, q.s);
              const tied = !i && HANG.includes(u[0]);
              if (w > width && u.length > 1) {
                out.cut++;
                for (const v of units(u, false)) add({ t: v, w: span(v, q.s), s: q.s });
              } else add({ t: u, w, s: q.s }, tied);
            });
        }
        if (L.bits.length || !out.length) push();
        return out;
      }
      function pour(n, width) {
        const items = spill(n);
        let L = lines(items, width);
        if (n.s.bal && L.length > 1) {
          let lo = width / L.length / 2;
          let hi = width;
          for (let i = 0; i < 7; i++) {
            const mid = (lo + hi) / 2;
            const q = lines(items, mid);
            q.length <= L.length && q.cut <= L.cut ? hi = mid : lo = mid;
          }
          L = lines(items, hi);
        }
        for (const q of L) {
          q.h = Math.max(...q.bits.map((b) => b.k ? b.k.h + my(b.k) : b.s ? b.s.lh * b.s.fs : 0), q.bits.length ? 0 : n.s.lh * n.s.fs);
          q.fs = Math.max(0, ...q.bits.map((b) => {
            var _a2, _b;
            return (_b = (_a2 = b.s) == null ? void 0 : _a2.fs) != null ? _b : 0;
          })) || n.s.fs;
        }
        return L;
      }
      const sum = (a, f) => a.reduce((t, q, i) => t + f(q, i), 0);
      function measure(n, room, fill) {
        var _a2, _b, _c, _d, _e, _f;
        const { s } = n;
        const [p0, p1, p2, p3] = s.P;
        let W = (_a2 = s.w) != null ? _a2 : fill ? room : void 0;
        if (W !== void 0 && s.maxW !== void 0) W = Math.min(W, s.maxW);
        const cap = W != null ? W : Math.min(room, (_b = s.maxW) != null ? _b : 1e9);
        const inner = Math.max(0, cap - p1 - p3);
        let q;
        if (s.dir === "text") {
          n.lines = pour(n, inner);
          q = [Math.max(...n.lines.map((l) => l.w)), sum(n.lines, (l) => l.h)];
        } else q = s.cols ? grid(n, inner) : s.dir === "row" ? row(n, inner) : col(n, inner, W !== void 0);
        [n.cw, n.ch] = q;
        n.w = W != null ? W : Math.max((_c = s.minW) != null ? _c : 0, Math.min(cap, q[0] + p1 + p3));
        n.full = Math.max((_d = s.minH) != null ? _d : 0, q[1] + p0 + p2);
        n.h = Math.min((_e = s.h) != null ? _e : n.full, (_f = s.maxH) != null ? _f : 1e9);
      }
      const snug = (s) => s.align && s.align !== "stretch";
      function col(n, inner, firm) {
        const { s } = n;
        if (!firm && !snug(s)) {
          let w2 = 0;
          for (const k of n.flow) {
            measure(k, inner - mx(k), false);
            w2 = Math.max(w2, k.w + mx(k));
          }
          inner = Math.min(inner, w2);
        }
        let w = 0;
        let h = 0;
        n.flow.forEach((k, i) => {
          measure(k, inner - mx(k), !snug(s) && !k.s.fit);
          w = Math.max(w, k.w + mx(k));
          h += k.h + my(k) + (i ? s.G[0] : 0);
        });
        return [w, h];
      }
      function row(n, inner) {
        const { s } = n;
        const [gy, gx] = s.G;
        const L = [];
        let cur = null;
        for (const k of n.flow) {
          measure(k, inner - mx(k), !!k.s.whole);
          const w = k.w + mx(k);
          if (!cur || s.wrap && cur.w + gx + w > inner + 0.5) L.push(cur = { list: [], w: -gx, h: 0 });
          cur.list.push(k);
          cur.w += gx + w;
        }
        for (const q of L) {
          const over = q.w - inner;
          if (over > 0) {
            const k = q.list.filter((k2) => k2.s.dir === "text").sort((a, b) => b.w - a.w)[0];
            if (k) {
              measure(k, Math.max(20, k.w - over), true);
              q.w = inner;
            }
          }
          q.h = Math.max(0, ...q.list.map((k) => k.h + my(k)));
        }
        n.rows = L;
        return [Math.max(0, ...L.map((q) => q.w)), sum(L, (q, i) => q.h + (i ? gy : 0))];
      }
      function grid(n, inner) {
        var _a2, _b, _c, _d;
        const { s } = n;
        const N = s.cols;
        const [gy, gx] = s.G;
        const rows = Math.ceil(n.flow.length / N);
        n.ws = new Array(N).fill((_b = (_a2 = s.cell) == null ? void 0 : _a2[0]) != null ? _b : 0);
        n.hs = new Array(rows).fill((_d = (_c = s.cell) == null ? void 0 : _c[1]) != null ? _d : 0);
        n.flow.forEach((k, i) => {
          var _a3, _b2;
          if (s.cell) [k.s.w, k.s.h] = s.cell;
          measure(k, (_b2 = (_a3 = s.cell) == null ? void 0 : _a3[0]) != null ? _b2 : inner, !!s.cell);
          n.ws[i % N] = Math.max(n.ws[i % N], k.w + mx(k));
          n.hs[i / N | 0] = Math.max(n.hs[i / N | 0], k.h + my(k));
        });
        return [sum(n.ws, (w) => w) + (N - 1) * gx, sum(n.hs, (h) => h) + Math.max(0, rows - 1) * gy];
      }
      const lead = (how, free) => how === "center" ? free / 2 : how === "end" ? free : 0;
      function place(n, x, y) {
        var _a2, _b;
        n.x = x;
        n.y = y;
        const { s } = n;
        const [p0, p1, p2, p3] = s.P;
        const iw = n.w - p1 - p3;
        const ih = n.h - p0 - p2;
        const X = x + p3;
        let Y = y + p0;
        if (s.dir === "text") {
          if (s.vc) Y += Math.max(0, (ih - n.ch) / 2);
          n.topY = Y;
          for (const q of n.lines) {
            let at = X + lead(s.ta, Math.max(0, iw - q.w));
            q.x = at;
            q.y = Y;
            for (const b of q.bits) {
              if (b.k) place(b.k, at + far(b.k.s.M[3]), Y + (q.h - b.k.h - my(b.k)) / 2 + b.k.s.M[0]);
              at += b.w;
            }
            Y += q.h;
          }
        } else if (s.cols) {
          let at = Y + lead(s.just, Math.max(0, ih - n.ch));
          const left = X + lead(s.align, Math.max(0, iw - n.cw));
          n.hs.forEach((h, r) => {
            let to = left;
            n.ws.forEach((w, i) => {
              const k = n.flow[r * s.cols + i];
              if (k) place(k, to + far(k.s.M[3]), at + (h - k.h) / 2);
              to += w + s.G[1];
            });
            at += h + s.G[0];
          });
        } else if (s.dir === "row") {
          if (n.rows.length > 1) Y += lead(s.vj, Math.max(0, ih - n.ch));
          for (const q of n.rows) {
            const h = n.rows.length > 1 ? q.h : Math.max(q.h, ih);
            let free = Math.max(0, iw - q.w);
            const grow = sum(q.list, (k) => {
              var _a3;
              return (_a3 = k.s.grow) != null ? _a3 : 0;
            });
            if (grow && free) {
              for (const k of q.list) if (k.s.grow) measure(k, k.w + free * k.s.grow / grow, true);
              free = 0;
            }
            const pushed = q.list.some((k) => k.s.M[3] === "auto");
            const between = !pushed && s.just === "between" && q.list.length > 1 ? free / (q.list.length - 1) : 0;
            let at = X + (pushed || between ? 0 : lead(s.just, free));
            for (const k of q.list) {
              if (k.s.M[3] === "auto") at += free, free = 0;
              const down = s.align === "center" ? (h - k.h - my(k)) / 2 : s.align === "end" ? h - k.h - my(k) : 0;
              place(k, at + far(k.s.M[3]), Y + down + k.s.M[0]);
              at += k.w + mx(k) + s.G[1] + between;
            }
            Y += h + s.G[0];
          }
        } else {
          Y += lead(s.just, Math.max(0, ih - n.ch));
          for (const k of n.flow) {
            const free = Math.max(0, iw - k.w - mx(k));
            place(k, X + far(k.s.M[3]) + (k.s.M[3] === "auto" ? free : lead((_a2 = k.s.self) != null ? _a2 : s.align, free)), Y + k.s.M[0]);
            Y += k.h + my(k) + s.G[0];
          }
        }
        for (const k of n.float) {
          const { l, t, r, b, cx = 0, cy = 0 } = k.s.abs;
          if (t !== void 0 && b !== void 0 && k.s.h === void 0) k.s.h = n.h - t - b;
          measure(k, n.w - (l != null ? l : 0) - (r != null ? r : 0) - mx(k), l !== void 0 && r !== void 0 && !k.s.fit);
          const [fx, fy, dx, dy] = (_b = k.s.shift) != null ? _b : [0, 0, 0, 0];
          const at = (a, z, size, own, off) => a !== void 0 ? a : z !== void 0 ? size - z - own : (size - own) / 2 + off;
          place(k, x + at(l, r, n.w, k.w, cx) + fx * k.w + dx, y + at(t, b, n.h, k.h, cy) + fy * k.h + dy);
        }
      }
      const layers = [];
      const gone = [];
      function gather(n, host, L, lifts, ride) {
        var _a2, _b, _c, _d;
        const { s } = n;
        if (s.zoom !== void 0) ride = n;
        if (s.lay) {
          L = n.layer = (_a2 = n.layer) != null ? _a2 : { n, cv: null, tex: null, src: null, was: null, stale: true, alpha: null, tap: -1 };
          Object.assign(L, { host, lifts, ride, sig: [c.key, n.w, n.h, s.bleed], z: s.z, mark: live.all });
          layers.push(L);
        } else if (n.layer) {
          gone.push(n.layer);
          n.layer = null;
        }
        if (L) {
          L.sig.push(n.x - L.n.x, n.y - L.n.y, n.w, n.h, s.bg, s.col, s.op, s.r, n.pic ? 1 : 0);
          if (s.paint) L.sig.push(n._value, n._checked, n.glyph);
          if (s.dir === "text") for (const q of n.lines) for (const b of q.bits) L.sig.push(q.x - L.n.x, b.t, (_b = b.s) == null ? void 0 : _b.fs, (_c = b.s) == null ? void 0 : _c.col, (_d = b.s) == null ? void 0 : _d.fw);
        } else if (s.bg || s.paint || n.pic || s.dir === "text" && n.cw > 0) throw Error("这一块没有图层：".concat(n.tag, "#").concat(n.id, ".").concat(n.className));
        const inside = s.sc ? n : host;
        const step = (k) => typeof k !== "string" && gather(k, inside, L, lifts != null ? lifts : k.cls.has("screen") || k.cls.has("band"), ride);
        if (s.dir === "text") for (const q of n.lines) q.bits.forEach((b) => b.k && step(b.k));
        else n.flow.forEach(step);
        n.float.forEach(step);
      }
      const lapsed = () => gone.splice(0);
      live.flush = () => {
        if (!stir.flow) return;
        stir.flow = false;
        live.all++;
        c = palette();
        const { body } = document;
        const before = layers.splice(0);
        tree(body, BASE);
        measure(body, c.W, true);
        place(body, 0, 0);
        gather(body, null, null, void 0, null);
        for (const L of before) if (L.mark !== live.all) gone.push(L), L.n.layer = null;
        for (const L of layers) {
          const sig = L.sig.join("~");
          if (sig !== L.was) L.was = sig, L.stale = true;
        }
        layers.sort((a, b) => a.z - b.z);
        for (const L of layers) if (L.host) L.host.sc = Math.min(L.host.sc, Math.max(0, L.host.full - L.host.h));
      };
      function box(g, x, y, w, h, r, fill) {
        g.beginPath();
        r ? round(g, x, y, w, h, Math.min(r, w / 2, h / 2)) : g.rect(x, y, w, h);
        g.fillStyle = fill;
        g.fill();
      }
      const RIM = [[-2, 0], [2, 0], [0, -2], [0, 2], [-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]];
      function words(g, n) {
        g.textBaseline = "alphabetic";
        g.textAlign = "left";
        for (const q of n.lines) {
          let x = q.x;
          const base = q.y + q.h / 2 + q.fs * 0.37;
          for (const b of q.bits) {
            if (b.t) {
              const { s } = b;
              g.font = face(s);
              if (s.halo) {
                g.fillStyle = s.halo;
                for (const [dx, dy] of RIM) g.fillText(b.t, x + dx, base + dy);
              }
              if (s.ul) box(g, x, base + s.ul[2], b.w, s.ul[1], 0, s.ul[0]);
              g.fillStyle = s.col;
              g.fillText(b.t, x, base);
            }
            x += b.w;
          }
        }
      }
      function paint(g, n, root, a) {
        var _a2, _b, _c;
        const { s } = n;
        if (n !== root) {
          if (s.lay) return;
          a *= ((_a2 = s.op) != null ? _a2 : 1) * n.dim;
        }
        const down = n.down && !n.dead;
        if (down && !s.sink) a *= 0.55;
        if (down && s.sink) g.translate(0, s.sink);
        g.globalAlpha = a;
        const { x, y, w, h } = n;
        if (s.shadow)
          for (let i = 7; i--; ) {
            g.globalAlpha = a * s.shadow * 0.16;
            box(g, x - i * 3.4, y + 9 - i * 2.2, w + i * 6.8, h + i * 5.6, 6 + i * 3, "rgb(0,0,0)");
          }
        g.globalAlpha = a;
        if (s.ring) box(g, x - s.ring[0], y - s.ring[0], w + 2 * s.ring[0], h + 2 * s.ring[0], ((_b = s.r) != null ? _b : 0) + s.ring[0], s.ring[1]);
        if (s.bg) box(g, x, y, w, h, s.r, s.bg);
        if (n.pic) g.drawImage(n.pic, x, y, w, h);
        if (s.bd) {
          const [t, color, gaps] = s.bd;
          g.strokeStyle = color;
          g.lineWidth = t;
          if (gaps) dash(g, gaps);
          g.beginPath();
          s.r ? round(g, x + t / 2, y + t / 2, w - t, h - t, Math.min(s.r - t / 2, (w - t) / 2)) : g.rect(x + t / 2, y + t / 2, w - t, h - t);
          g.stroke();
          if (gaps) dash(g, []);
        }
        (_c = s.paint) == null ? void 0 : _c.call(s, g, n, c);
        if (s.dir === "text") {
          if (n.sink) g.translate(0, n.sink);
          words(g, n);
          if (n.sink) g.translate(0, -n.sink);
          for (const q of n.lines) for (const b of q.bits) if (b.k) paint(g, b.k, root, a);
        } else for (const k of n.flow) paint(g, k, root, a);
        for (const k of n.float) paint(g, k, root, a);
        if (down && s.sink) g.translate(0, -s.sink);
      }
      function draw(L, cv, k) {
        var _a2;
        const { n } = L;
        const B = (_a2 = n.s.bleed) != null ? _a2 : 0;
        const [w, h] = [Math.max(1, Math.ceil((n.w + 2 * B) * k)), Math.max(1, Math.ceil((n.h + 2 * B) * k))];
        if (cv.width !== w || cv.height !== h) {
          cv.width = w;
          cv.height = h;
        }
        const g = cv.getContext("2d");
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalAlpha = 1;
        g.clearRect(0, 0, w, h);
        g.setTransform(k, 0, 0, k, -(n.x - B) * k, -(n.y - B) * k);
        paint(g, n, n, 1);
      }
      function hit(x, y) {
        live.flush();
        const inside = (n, dy) => x >= n.x + n.tx && x <= n.x + n.tx + n.w && y >= n.y + n.ty - dy && y <= n.y + n.ty - dy + n.h;
        let best = null;
        const walk = (n, dy) => {
          if (n.still || n.s.op === 0) return;
          const y0 = n.s.pin ? pinned(n, dy) : dy;
          const on = inside(n, y0);
          if (n.s.sc && !on) return;
          if (on && n.s.pe !== "none" && n.tag && (!best || n.s.z >= best.s.z)) best = n;
          const d = n.s.sc ? n.sc : y0;
          const step = (k) => typeof k !== "string" && walk(k, d);
          if (n.s.dir === "text") for (const q of n.lines) q.bits.forEach((b) => b.k && walk(b.k, d));
          else n.flow.forEach(step);
          n.float.forEach(step);
        };
        walk(document.body, 0);
        return best;
      }
      live.risen = (n) => {
        var _a2, _b;
        let pin = null;
        for (let q = n; q; q = q.up) {
          if (q !== n && ((_a2 = q.s) == null ? void 0 : _a2.sc)) return pin ? pinned(pin, q.sc) : q.sc;
          if ((_b = q.s) == null ? void 0 : _b.pin) pin = q;
        }
        return 0;
      };
      function pinned(n, dy) {
        var _a2;
        let q = n.up;
        while (q && !((_a2 = q.s) == null ? void 0 : _a2.sc)) q = q.up;
        if (!q) return dy;
        return n.s.pin === "top" ? Math.min(dy, n.y - q.y) : Math.max(dy, n.y + n.h - q.y - q.h);
      }
      return { layers, lapsed, box, draw, hit, pinned };
    })();
    $m["glass.js"] = (() => {
      const { P, cv: screen, makeCanvas, now } = $m["plat.js"];
      const { translate, quirk } = $m["gl1.js"];
      const { document, stir, live } = $m["dom.js"];
      const { layers, lapsed, draw, pinned } = $m["box.js"];
      const { sunk } = $m["marks.js"];
      const room = { width: 1, height: 1, to: null };
      function fine(dpr) {
        P.dpr = dpr;
        screen.width = room.width = Math.round(P.W * dpr);
        screen.height = room.height = Math.round(P.H * dpr);
      }
      let gl = null;
      let at = null;
      let vao = null;
      let prog = null;
      function begin(press) {
        ({ gl } = press);
        const shader = (type, src) => {
          const s = gl.createShader(type);
          gl.shaderSource(s, translate("#version 300 es\nprecision highp float;" + src, type === gl.FRAGMENT_SHADER).s);
          gl.compileShader(s);
          if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error("界面着色器：" + gl.getShaderInfoLog(s));
          return s;
        };
        prog = gl.createProgram();
        gl.attachShader(prog, shader(gl.VERTEX_SHADER, "layout(location=0) in vec2 p;uniform vec4 r;uniform vec4 s;out vec2 v;void main(){v=s.xy+p*s.zw;vec2 q=r.xy+p*r.zw;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}"));
        gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, "in vec2 v;uniform sampler2D t;uniform float m;uniform float k;uniform vec4 c;out vec4 o;void main(){vec4 a=mix(vec4(1.),texture(t,v),m);o=vec4(a.rgb*mix(1.,a.a,k),a.a)*c;}"));
        gl.bindAttribLocation(prog, 0, "p");
        gl.linkProgram(prog);
        at = Object.fromEntries(["r", "s", "t", "m", "k", "c"].map((k) => [k, gl.getUniformLocation(prog, k)]));
        vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.bindVertexArray(null);
      }
      const soft = () => {
        for (const f of ["MIN", "MAG"]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_".concat(f, "_FILTER")], gl.LINEAR);
        for (const q of ["S", "T"]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_WRAP_".concat(q)], gl.CLAMP_TO_EDGE);
      };
      function aside(press, w, h, f) {
        if (!gl) begin(press);
        const keep = { ...room };
        const t = gl.createTexture();
        const b = gl.createFramebuffer();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
        soft();
        gl.bindFramebuffer(gl.FRAMEBUFFER, b);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        Object.assign(room, { width: w, height: h, to: b });
        try {
          return f();
        } finally {
          Object.assign(room, keep);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.deleteFramebuffer(b);
          gl.deleteTexture(t);
        }
      }
      const bin = [];
      const drop = (c) => c && bin.push([c, 3]);
      function empty() {
        for (let i = bin.length; i--; )
          if (!--bin[i][1]) {
            const [[c]] = bin.splice(i, 1);
            c.width = c.height = 1;
          }
      }
      function free(L) {
        if (L.tex) gl.deleteTexture(L.tex);
        drop(L.cv);
        L.tex = L.cv = L.src = null;
        L.stale = true;
      }
      function shrink(c, w) {
        let a = c;
        while (a.width > w) {
          const b = makeCanvas();
          b.width = Math.max(w, Math.ceil(a.width / 2));
          b.height = Math.max(1, Math.round(b.width * c.height / c.width));
          b.getContext("2d").drawImage(a, 0, 0, b.width, b.height);
          a = b;
        }
        return a;
      }
      let ink = false;
      const inked = () => ink = true;
      const tones = /* @__PURE__ */ new Map();
      function tone(s) {
        if (!tones.has(s)) {
          const m = /rgba?\(([^)]+)\)/.exec(s);
          const [r, g, b, a = 1] = m ? m[1].split(",").map(Number) : [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
          tones.set(s, [r / 255 * a, g / 255 * a, b / 255 * a, a]);
        }
        return tones.get(s);
      }
      const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
      const quick = (t) => 1 - (1 - t) ** 4;
      const easy = (t) => t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      let moving = false;
      function swell(n, t) {
        var _a;
        const to = n.s.zoom;
        const q = n.swell = (_a = n.swell) != null ? _a : { now: to, from: to, to, at: -1e9 };
        if (q.to !== to) Object.assign(q, { from: q.now, to, at: t });
        q.now = moving ? q.from + (q.to - q.from) * quick(clamp((t - q.at) / 500)) : to;
        return q.now;
      }
      function seat(L, up, t) {
        var _a, _b;
        const { n, host, ride } = L;
        const { s } = n;
        const B = s.flat || s.raw || s.tape ? 0 : (_a = s.bleed) != null ? _a : 0;
        const k = P.dpr;
        const lift = L.lifts ? up : 0;
        const dy = lift - (host ? s.pin ? pinned(n, host.sc) : host.sc : 0);
        let x = n.x - B + n.tx + (n.along ? n.along * n.up.w : 0);
        let y = n.y - B + n.ty + dy;
        let w = n.w + 2 * B;
        let h = n.h + 2 * B;
        let snap = true;
        if (ride) {
          const z = swell(ride, t);
          if (z !== 1) {
            const [ox, oy] = (_b = ride.org) != null ? _b : [0.5, 0.5];
            const [px, py] = [ride.x + ox * ride.w, ride.y + oy * ride.h + dy];
            [x, y, w, h] = [px + (x - px) * z, py + (y - py) * z, w * z, h * z];
            snap = z === ride.s.zoom;
          }
        }
        let [x0, y0, x1, y1] = [x * k, y * k, (x + w) * k, (y + h) * k];
        if (snap) {
          [x0, y0] = [Math.round(x0), Math.round(y0)];
          [x1, y1] = L.cv && !ride ? [x0 + L.cv.width, y0 + L.cv.height] : [Math.round(x1), Math.round(y1)];
        }
        const clip = host ? [host.x * k, (host.y + lift) * k, (host.x + host.w) * k, (host.y + host.h + lift) * k] : [0, 0, room.width, room.height];
        if (n.roll) {
          const p = moving ? clamp((t - n.roll.at) / n.roll.ms) : 1;
          if (p < 1) clip[3] = Math.min(clip[3], (n.y + n.ty + dy + (n.h + B) * easy(p)) * k);
          else n.roll = null;
        }
        return { x0, y0, x1, y1, clip };
      }
      const out = ({ x0, y0, x1, y1, clip }, by) => Math.min(x1, clip[2]) <= Math.max(x0, clip[0]) || Math.min(y1, clip[3], room.height) + by <= Math.max(y0, clip[1], 0) || y0 - by >= room.height;
      function refresh(L) {
        var _a;
        const { n } = L;
        const { s } = n;
        let src = null;
        if (s.raw || s.tape) src = n.pic;
        else {
          L.cv = (_a = L.cv) != null ? _a : makeCanvas();
          draw(L, L.cv, P.dpr);
          src = L.cv;
        }
        L.stale = false;
        L.src = src;
        if (!src) return;
        const first = !L.tex;
        if (first) L.tex = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, L.tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        if (first) soft();
      }
      const wants = (L) => !L.n.s.flat && (L.stale || !L.tex || (L.n.s.raw || L.n.s.tape) && L.src !== L.n.pic || L.n.s.tape && ink);
      let last = now();
      const tally = { up: 0 };
      function compose(press, drew) {
        var _a, _b;
        if (!gl) begin(press);
        empty();
        live.flush();
        const t = now();
        const dt = Math.min(100, t - last);
        last = t;
        moving = !document.documentElement.cls.has("still");
        lapsed().forEach(free);
        const up = document.body.cls.has("leaving") ? stir.lift : 0;
        const tap = Math.round(sunk(t) * 10);
        const show = [];
        const near = [];
        for (const L of layers) {
          const { n } = L;
          const { s } = n;
          const op = ((_a = s.op) != null ? _a : 1) * n.dim;
          if (L.alpha === null || !s.fade || !moving) L.alpha = op;
          else L.alpha = L.alpha < op ? Math.min(op, L.alpha + dt / s.fade) : Math.max(op, L.alpha - dt / s.fade);
          if (s.beat && L.tap !== tap) [L.tap, L.stale] = [tap, true];
          const q = seat(L, up, t);
          if (L.alpha <= 4e-3 || out(q, 0)) {
            if (L.host && !out(q, room.height * 0.6)) near.push(L);
            else if (L.tex && out(q, room.height * 2)) free(L);
            continue;
          }
          if (wants(L)) {
            refresh(L);
            tally.up++;
            near.length = 0;
            Object.assign(q, seat(L, up, t));
          }
          show.push([L, q]);
          if (s.raw && L.ride && L.ride.s.zoom === 1 && L.ride.swell.now === 1 && !n.roll && n.pic.width > n.w * P.dpr * 1.5) {
            const old = n.pic;
            n.pic = shrink(old, Math.ceil(n.w * P.dpr));
            drop(old);
          }
        }
        ink = false;
        const next = near.find(wants);
        if (next) refresh(next);
        const [L0, q0] = (_b = show.find(([L, q]) => L.n.s.flat && L.alpha >= 1 && tone(L.n.s.flat)[3] === 1 && q.x0 <= 0 && q.y0 <= 0 && q.x1 >= room.width && q.y1 >= room.height)) != null ? _b : [];
        if (!drew && !L0) press.reprint();
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, room.width, room.height);
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendEquation(gl.FUNC_ADD);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(prog);
        gl.uniform1i(at.t, 0);
        gl.uniform1f(at.k, quirk.premul ? 0 : 1);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindVertexArray(vao);
        let under = !!L0;
        for (const [L, q] of show) {
          if (L === L0) under = false;
          if (under) continue;
          const { flat } = L.n.s;
          if (!flat && !L.src) continue;
          const { x0, y0, x1, y1, clip } = q === q0 ? { ...q } : q;
          const a = Math.max(x0, clip[0], 0);
          const b = Math.max(y0, clip[1], 0);
          const c = Math.min(x1, clip[2], room.width);
          const d = Math.min(y1, clip[3], room.height);
          if (c <= a || d <= b) continue;
          const [r, g, u, o] = flat ? tone(flat) : [1, 1, 1, 1];
          const e = L.alpha;
          if (!flat) gl.bindTexture(gl.TEXTURE_2D, L.tex);
          gl.uniform1f(at.m, flat ? 0 : 1);
          gl.uniform4f(at.c, r * e, g * e, u * e, o * e);
          gl.uniform4f(at.r, a / room.width, b / room.height, (c - a) / room.width, (d - b) / room.height);
          gl.uniform4f(at.s, (a - x0) / (x1 - x0), (b - y0) / (y1 - y0), (c - a) / (x1 - x0), (d - b) / (y1 - y0));
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        gl.bindVertexArray(null);
        gl.disable(gl.BLEND);
      }
      return { room, fine, aside, drop, inked, tally, compose };
    })();
    $m["press.js"] = (() => {
      const document = $m["dom.js"].document;
      const { gl1, translate, SHADOW } = $m["gl1.js"];
      const { blank } = $m["plat.js"];
      const VS_COMMON = "#version 300 es\nprecision highp float;\nlayout(location=3) in vec4 iPos;   // x,y,z 与绕 z 的转角\nlayout(location=4) in vec4 iDim;   // 半宽,半深,高,圆角（环：外半径,内半径,高,0）\nlayout(location=5) in vec4 iLit;   // 受光面墨量 + 高光强度\nlayout(location=6) in vec4 iShade; // 背光面墨量 + 侧面渐变\nlayout(location=7) in vec4 iMisc;  // 倒角,是否投影,印章深度,备用\nuniform mat4 uVP; uniform mat4 uLM;\nout vec3 vN; out vec3 vW; out float vH; flat out vec4 vLit; flat out vec4 vShade;\nvoid emit(vec3 p, vec3 n, float h){\n  float c = cos(iPos.w), s = sin(iPos.w); mat2 R = mat2(c, s, -s, c);\n  vW = vec3(R * p.xy + iPos.xy, p.z + iPos.z); vN = vec3(R * n.xy, n.z); vH = h; vLit = iLit; vShade = iShade;\n  gl_Position = uVP * vec4(vW, 1.);\n}";
      const VS_BLOCK = VS_COMMON + "\nlayout(location=0) in vec4 aCorner; // 角的符号 sx,sy 与圆弧方向 cx,cy\nlayout(location=1) in vec4 aRing;   // 收进量,顶/底,下沉量,盖心\nlayout(location=2) in vec2 aN;      // 法线：径向,竖直\nvoid main(){\n  float r = min(iDim.w, min(iDim.x, iDim.y)), b = min(iMisc.x, iDim.z);\n  vec2 q = aCorner.xy * (iDim.xy - r) + aCorner.zw * max(0., r - aRing.x * b);\n  if (r < aRing.x * b) q -= aCorner.xy * (aRing.x * b - r);\n  if (aRing.w > .5) q = vec2(0.);\n  emit(vec3(q, aRing.y * iDim.z - aRing.z * b), vec3(aCorner.zw * aN.x, aN.y), aRing.y);\n}";
      const VS_RING = VS_COMMON + "\nlayout(location=0) in vec4 aCorner; // 方向 cx,cy,_,_\nlayout(location=1) in vec4 aRing;   // 外(0)内(1),顶/底,下沉量,收进量\nlayout(location=2) in vec2 aN;\nvoid main(){\n  float b = min(iMisc.x, .5 * (iDim.x - iDim.y));\n  float r = aRing.x < .5 ? iDim.x - aRing.w * b : iDim.y + aRing.w * b;\n  emit(vec3(aCorner.xy * r, aRing.y * iDim.z - aRing.z * b), vec3(aCorner.xy * aN.x, aN.y), aRing.y);\n}";
      const FS_INK = "#version 300 es\nprecision highp float; precision highp sampler2DShadow;\nin vec3 vN; in vec3 vW; in float vH; flat in vec4 vLit; flat in vec4 vShade;\nuniform sampler2DShadow uSM; uniform mat4 uLM; uniform vec3 uL; uniform vec3 uV; uniform vec3 uCast;\nout vec4 o;\nfloat shadow(vec3 w, vec3 n){\n  vec4 q = uLM * vec4(w + n * .012, 1.); vec3 c = q.xyz * .5 + .5; c.z -= .0012;\n  if (any(lessThan(c, vec3(0.))) || any(greaterThan(c, vec3(1.)))) return 1.;\n  float s = 0., px = 1. / float(textureSize(uSM, 0).x);\n  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) s += texture(uSM, vec3(c.xy + vec2(x, y) * px * 1.6, c.z));\n  return s / 25.;\n}\nvoid main(){\n  vec3 n = normalize(vN);\n  float ndl = dot(n, uL), sh = shadow(vW, n);\n  float lit = smoothstep(-.12, .62, ndl);\n  vec3 ink = mix(vShade.rgb * mix(1., mix(1.18, .72, clamp(vH, 0., 1.)), vShade.a), vLit.rgb, lit);\n  // 落在受光面上的影子：加一层版，而不是变黑\n  ink = max(ink, uCast * (1. - sh) * smoothstep(.0, .5, ndl));\n  vec3 h = normalize(uL + uV); float spec = pow(max(dot(n, h), 0.), 46.) * sh;\n  ink *= 1. - vLit.a * smoothstep(.25, .9, spec);\n  o = vec4(clamp(ink, 0., 1.), 0.);\n}";
      const VS_GROUND = "#version 300 es\nprecision highp float;\nlayout(location=0) in vec2 aP; uniform mat4 uVP; uniform vec4 uRect; uniform float uZ; out vec3 vW; out vec2 vS;\nvoid main(){ vW = vec3(mix(uRect.xy, uRect.zw, aP), uZ); gl_Position = uVP * vec4(vW, 1.); vS = gl_Position.xy * .5 + .5; }";
      const FS_GROUND = "#version 300 es\nprecision highp float; precision highp sampler2DShadow;\nin vec3 vW; in vec2 vS; uniform sampler2D uBg; uniform sampler2DShadow uSM; uniform mat4 uLM; uniform vec3 uCast; uniform float uNight; uniform mat3x2 uBgOff; uniform vec4 uBgFit;\nout vec4 o;\nvec2 at(vec2 o) { return (vS - o) * uBgFit.xy + uBgFit.zw; }\nvoid main(){\n  vec4 q = uLM * vec4(vW, 1.); vec3 c = q.xyz * .5 + .5; c.z -= .001; float s = 0., px = 1. / float(textureSize(uSM, 0).x);\n  if (all(greaterThan(c, vec3(0.))) && all(lessThan(c, vec3(1.)))) { for (int y = -3; y <= 3; y++) for (int x = -3; x <= 3; x++) s += texture(uSM, vec3(c.xy + vec2(x, y) * px * 2.2, c.z)); s /= 49.; } else s = 1.;\n  vec3 bg = vec3(texture(uBg, at(uBgOff[0])).r, texture(uBg, at(uBgOff[1])).g, texture(uBg, at(uBgOff[2])).b); // 背景自己错版，棋盘不跟着糊\n  o = vec4(uNight > .5 ? bg * mix(.12, 1., s) : max(bg, uCast * (1. - s)), 0.);\n}";
      const VS_DECAL = "#version 300 es\nprecision highp float;\nlayout(location=0) in vec2 aP;\nlayout(location=3) in vec4 iPos; layout(location=4) in vec4 iDim; layout(location=5) in vec4 iInk; layout(location=6) in vec4 iKind;\nuniform mat4 uVP; out vec2 vQ; flat out vec4 vInk; flat out vec4 vKind; flat out vec4 vDim;\nvoid main(){\n  vec2 e = iDim.xy + .06, p = (aP * 2. - 1.) * e; vQ = p; float c = cos(iPos.w), s = sin(iPos.w);\n  vInk = iInk; vKind = iKind; vDim = iDim;\n  gl_Position = uVP * vec4(mat2(c, s, -s, c) * p + iPos.xy, iPos.z, 1.);\n}";
      const FS_DECAL = "#version 300 es\nprecision highp float;\nin vec2 vQ; flat in vec4 vInk; flat in vec4 vKind; flat in vec4 vDim; out vec4 o;\nfloat box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }\nfloat seg(vec2 p, vec2 a, vec2 b){ vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)); }\nfloat tri(vec2 p, float r){ const float k = 1.7320508; p.x = abs(p.x) - r; p.y = p.y + r / k; if (p.x + k * p.y > 0.) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.; p.x -= clamp(p.x, -2. * r, 0.); return -length(p) * sign(p.y); }\nvoid main(){\n  int k = int(vKind.x + .5); float a = vKind.y, b = vKind.z, d = 1.; vec2 p = vQ, e = vDim.xy; float t = vDim.z;\n  if (k == 0) d = length(p) - e.x;                                                     // 圆\n  else if (k == 1) d = abs(length(p) - e.x + t) - t;                                    // 环（t=半线宽）\n  else if (k == 2) d = box(p, e, vDim.w);                                               // 圆角块\n  else if (k == 3) d = abs(box(p, e, vDim.w)) - t;                                      // 圆角框\n  else if (k == 4) {                                                                    // 虚线框（裁切线）\n    d = abs(box(p, e, vDim.w)) - t; float per = abs(p.x) / e.x > abs(p.y) / e.y ? p.y : p.x;\n    d = max(d, abs(fract(per * a + .5) - .5) / a - .5 * b / a);\n  } else if (k == 5) d = min(max(abs(p.x) - t, abs(p.y) - e.y), max(abs(p.y) - t, abs(p.x) - e.x)); // 十字\n  else if (k == 6) {                                                                    // 方向箭头：a=杆长\n    vec2 q = vec2(p.x, p.y); d = tri(vec2(q.x, -q.y - e.y * .18), e.x) ; }\n  else if (k == 7) d = seg(p, vec2(-e.x, 0.), vec2(e.x * (2. * a - 1.), 0.)) - t;       // 线段，a=画到哪里\n  else if (k == 13) { d = abs(length(p) - e.x + t) - t; float an = atan(p.y, p.x) / 6.2831853; d = max(d, (abs(fract(an * a) - .5) - .5 * b) / a * 6.2831853 * e.x); } // 虚线圆：a=段数，b=实线占比\n  else if (k == 14) { // 四角图案，中间留给棋子：a=0 实心角，1 折角，2 方点，3 两道斜线\n    vec2 q = e - abs(p); float s = (q.x + q.y) * .7071;\n    if (a < .5) d = max(-min(q.x, q.y), s - .177);\n    else if (a < 1.5) d = min(box(q - vec2(.115, .03), vec2(.115, .03), 0.), box(q - vec2(.03, .115), vec2(.03, .115), 0.));\n    else if (a < 2.5) d = box(q - vec2(.075), vec2(.075), 0.);\n    else d = max(-min(q.x, q.y), min(abs(s - .045), abs(s - .165)) - .026);\n  } else if (k == 15) d = min(box(p - vec2(0., e.y * .5), vec2(e.x, t), 0.), box(p - vec2(0., -e.y * .12), vec2(e.x * .56, e.y * .5), 0.)); // 休止符：一块砖搁在线上\n  else if (k == 16) d = max((abs(fract((p.y + b * sin(p.x * 13.)) / a + .5) - .5)) * a - t, box(p, e, vDim.w)); // 水波：a=间距，b=浪高\n  else if (k == 17) { vec2 q = vec2(abs(p.x), p.y), v = vec2(e.x, e.x * .8); d = min(seg(q, vec2(0., -e.y * .8), v - vec2(0., e.y * .8)), seg(q, vec2(0., e.y * .1), v + vec2(0., e.y * .1))) - t; } // 两个尖角，朝上\n  else if (k == 18) { // 反复记号：一个 S、一道斜线、两个点\n    vec2 q = vec2(p.x * .74, p.y); float r = e.x * .36; vec2 u = q + vec2(0., r), v = q - vec2(0., r);\n    float up = u.x > 0. && u.y > 0. ? min(length(u - vec2(r, 0.)), length(u - vec2(0., r))) : abs(length(u) - r);\n    float dn = v.x < 0. && v.y < 0. ? min(length(v + vec2(r, 0.)), length(v + vec2(0., r))) : abs(length(v) - r);\n    d = min(min(up, dn), seg(p, vec2(-.62, .72) * e.x, vec2(.62, -.72) * e.x)) - t;\n    d = min(d, min(length(p - vec2(-.78, -.1) * e.x), length(p - vec2(.78, .1) * e.x)) - t * 1.5); }\n  float w = fwidth(d) * .75 + 1e-5, m = 1. - smoothstep(-w, w, d);\n  if (m <= .002) discard;\n  o = vec4(vInk.rgb, m * vInk.a);\n}";
      const FS_DECAL_OVER = FS_DECAL.replace("o = vec4(vInk.rgb, m * vInk.a);", "o = vec4(vInk.rgb * m * vInk.a, m);");
      const VS_FULL = "#version 300 es\nprecision highp float; layout(location=0) in vec2 aP; out vec2 vUV; void main(){ vUV = aP; gl_Position = vec4(aP * 2. - 1., 0., 1.); }";
      const FS_PRINT = "#version 300 es\nprecision highp float;\nin vec2 vUV; out vec4 o;\nuniform sampler2D uInk; uniform vec2 uRes; uniform float uDpr;\nuniform vec3 uPaper; uniform mat3 uInks; uniform float uNight;\nuniform mat3x2 uOff;          // 每块版的错位，CSS 像素\nuniform mat3x2 uDotOff;       // 网点跟着版一起错：棋盘的错位 + 背景的错位\nuniform vec3 uReveal;         // 每块版印到哪里（0..1，自上而下）\nuniform float uFeed;          // 走纸：旧的一张往上滑出去的比例\nuniform float uCut;           // 从上往下数，过了这里就不上墨\nuniform vec3 uPaperNext; uniform float uGrain; uniform float uDot; uniform float uLine; uniform float uFlat;\nfloat h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }\nfloat vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }\n// 网点：同一块版上，浓度变成点的大小。实地（接近 1）保持实色，边缘不被网点咬碎\nfloat screen(float d, vec2 p, float ang){\n  if (d <= .004) return 0.;\n  float c = cos(ang), s = sin(ang); vec2 q = mat2(c, s, -s, c) * p / uDot * 6.2831853;\n  float t = .5 + .25 * (cos(q.x) + cos(q.y));\n  float w = 1.9 / (uDot * uDpr);\n  float th = .5 + (.5 - d) * 1.04;\n  float dots = smoothstep(th - w, th + w, t);\n  return mix(dots, 1., smoothstep(.93, .985, d));\n}\nvoid main(){\n  vec2 uv = vUV; vec3 paper = uPaper; float feed = uFeed, edge = 0.;\n  vec2 css = vec2(uv.x, 1. - uv.y) * uRes / uDpr;\n  uv.y -= feed;                                       // 纸往上走\n  bool blank = uv.y < 0.;\n  if (blank) { paper = uPaperNext; edge = exp(uv.y * uRes.y / uDpr / 22.) * step(.0001, feed); }\n  vec2 pc = css + vec2(0., feed * uRes.y / uDpr) * (blank ? 0. : 1.);  // 纸纹跟着纸走\n  float fib = (vn(pc * vec2(.9, .16)) + vn(pc * vec2(.13, .8) + 40.) + vn(pc * 1.7)) / 3. - .5;\n  vec3 col = paper * (1. + fib * .05 * uGrain * (uNight > .5 ? 2.2 : 1.));\n  if (!blank) {\n    vec2 px = uDpr / uRes;\n    vec4 pa = texture(uInk, uv - uOff[0] * px * vec2(1., -1.)), pb = texture(uInk, uv - uOff[1] * px * vec2(1., -1.)), pw = texture(uInk, uv - uOff[2] * px * vec2(1., -1.));\n    vec3 ink = vec3(pa.r, pb.g, pw.b), line = vec3(pa.a, pb.a, pw.a) * uLine;\n    vec2 e1 = 1.1 / uRes; vec3 near = ink;            // 实色的边不过网，边缘利落；网点只出现在真正的半调里\n    for (int i = 0; i < 4; i++) { vec2 q = i == 0 ? vec2(e1.x, 0.) : i == 1 ? vec2(-e1.x, 0.) : i == 2 ? vec2(0., e1.y) : vec2(0., -e1.y);\n      near = max(near, vec3(texture(uInk, uv + q - uOff[0] * px * vec2(1., -1.)).r, texture(uInk, uv + q - uOff[1] * px * vec2(1., -1.)).g, texture(uInk, uv + q - uOff[2] * px * vec2(1., -1.)).b)); }\n    line = max(line, smoothstep(.93, .985, near));\n    // 滚筒：印到的地方才有墨，前沿略不齐\n    float y = 1. - uv.y, lip = (vn(vec2(css.x * .05, 3.)) - .5) * .012;\n    ink *= smoothstep(0., .012, uReveal * 1.03 + lip - y) * step(y, uCut);\n    vec3 a = vec3(screen(ink.r, pc - uDotOff[0], .7854), screen(ink.g, pc - uDotOff[1], 1.309), uNight > .5 ? ink.b : screen(ink.b, pc - uDotOff[2], 0.2618));\n    a = mix(a, smoothstep(.12, .88, ink), line); // 线稿保持利落\n    a = mix(a, ink, uFlat);                       // 「看清楚点」：不加网，直接用平涂\n    // 实地里的漏白和滚筒的轻重\n    float speck = vn(pc * 1.15 + 9.) * .6 + vn(pc * 2.6) * .4, roll = vn(vec2(pc.x * .012, pc.y * .004) + 5.);\n    float miss = smoothstep(.80, .93, speck) * .55 * uGrain, light = (roll - .5) * .10 * uGrain;\n    a *= vec3(1. - miss - light * .6, 1. - miss * .8 + light * .5, 1. - miss * (uNight > .5 ? .25 : 1.));\n    a = clamp(a, 0., 1.);\n    vec3 mul = mix(vec3(1.), uInks[0], a.r) * mix(vec3(1.), uInks[1], a.g);\n    if (uNight > .5) {\n      // 黑纸：先铺一层白底墨，彩墨落在白底上是透明叠印，直接落在黑纸上则是发亮的专色\n      vec3 glow = 1. - (1. - col) * (1. - uInks[0] * a.r * .96) * (1. - uInks[1] * a.g * .96);\n      vec3 base = uInks[2] * mul;\n      col = mix(glow, base, a.b);\n    } else col *= mul * mix(vec3(1.), uInks[2], a.b);\n  }\n  col *= 1. - .22 * edge;\n  float vig = length((vUV - .5) * vec2(1.05, 1.)); col *= 1. - smoothstep(.55, 1.05, vig) * .10;\n  o = vec4(col, 1.);\n}";
      function program(gl, vs, fs) {
        const p = gl.createProgram();
        for (const [t, s] of [
          [gl.VERTEX_SHADER, vs],
          [gl.FRAGMENT_SHADER, fs]
        ]) {
          const sh = gl.createShader(t);
          const T = translate(s, t === gl.FRAGMENT_SHADER);
          for (const [n, k] of T.names) gl.bindAttribLocation(p, n, k);
          gl.shaderSource(sh, T.s);
          gl.compileShader(sh);
          if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost())
            throw Error("着色器：" + gl.getShaderInfoLog(sh) + s.split("\n").slice(0, 3).join("|"));
          gl.attachShader(p, sh);
        }
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost())
          throw Error("链接：" + gl.getProgramInfoLog(p));
        const u = {};
        for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
          const nm = gl.getActiveUniform(p, i).name.replace("[0]", "");
          u[nm] = gl.getUniformLocation(p, nm);
        }
        return { p, u };
      }
      function blockMesh(K = 7) {
        const v = [];
        const idx = [];
        const dirs = [];
        for (const [sx, sy, a0] of [
          [1, 1, 0],
          [-1, 1, 0.5],
          [-1, -1, 1],
          [1, -1, 1.5]
        ])
          for (let i = 0; i <= K; i++) {
            const a = (a0 + 0.5 * i / K) * Math.PI;
            dirs.push([sx, sy, Math.cos(a), Math.sin(a)]);
          }
        const M = 5;
        const rings = [[0, 0, 0, 0, 1, 0]];
        for (let j = 0; j <= M; j++) {
          const a = j / M * Math.PI / 2;
          rings.push([1 - Math.cos(a), 1, 1 - Math.sin(a), 0, Math.cos(a), Math.sin(a)]);
        }
        rings.push([1, 1, 0, 1, 0, 1]);
        const n = dirs.length;
        for (const r of rings) for (const d of dirs) v.push(...d, ...r);
        for (let r = 0; r + 1 < rings.length; r++)
          for (let i = 0; i < n; i++) {
            const a = r * n + i;
            const b = r * n + (i + 1) % n;
            idx.push(a, b, a + n, b, b + n, a + n);
          }
        return { v: new Float32Array(v), idx: new Uint16Array(idx) };
      }
      function ringMesh(K = 56) {
        const v = [];
        const idx = [];
        const rings = [[0, 0, 0, 0, 1, 0]];
        const M = 4;
        for (let j = 0; j <= M; j++) {
          const a = j / M * Math.PI / 2;
          rings.push([0, 1, 1 - Math.sin(a), 1 - Math.cos(a), Math.cos(a), Math.sin(a)]);
        }
        for (let j = M; j >= 0; j--) {
          const a = j / M * Math.PI / 2;
          rings.push([1, 1, 1 - Math.sin(a), 1 - Math.cos(a), -Math.cos(a), Math.sin(a)]);
        }
        rings.push([1, 0, 0, 0, -1, 0]);
        for (const r of rings)
          for (let i = 0; i < K; i++) {
            const a = i / K * Math.PI * 2;
            v.push(Math.cos(a), Math.sin(a), 0, 0, ...r);
          }
        for (let r = 0; r + 1 < rings.length; r++)
          for (let i = 0; i < K; i++) {
            const a = r * K + i;
            const b = r * K + (i + 1) % K;
            idx.push(a, b, a + K, b, b + K, a + K);
          }
        return { v: new Float32Array(v), idx: new Uint16Array(idx) };
      }
      function createPress(canvas) {
        const gl = gl1();
        if (!gl) return null;
        let P, meshes, inst, quad, shadow, fb, bgTex;
        const SM = SHADOW;
        const ISTRIDE = 20;
        const smooth = (wrap = gl.CLAMP_TO_EDGE) => {
          for (const k of ["MIN", "MAG"]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_".concat(k, "_FILTER")], gl.LINEAR);
          for (const k of ["S", "T"]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_WRAP_".concat(k)], wrap);
        };
        function build() {
          P = {
            block: program(gl, VS_BLOCK, FS_INK),
            ring: program(gl, VS_RING, FS_INK),
            blockS: program(gl, VS_BLOCK, "#version 300 es\nprecision highp float; void main(){}"),
            ringS: program(gl, VS_RING, "#version 300 es\nprecision highp float; void main(){}"),
            ground: program(gl, VS_GROUND, FS_GROUND),
            decal: program(gl, VS_DECAL, FS_DECAL),
            over: program(gl, VS_DECAL, FS_DECAL_OVER),
            print: program(gl, VS_FULL, FS_PRINT)
          };
          inst = gl.createBuffer();
          const instAttr = (n, stride) => {
            gl.bindBuffer(gl.ARRAY_BUFFER, inst);
            for (let i = 0; i < n; i++) {
              gl.enableVertexAttribArray(3 + i);
              gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, stride * 4, i * 16);
              gl.vertexAttribDivisor(3 + i, 1);
            }
          };
          const make = (m) => {
            const vao = gl.createVertexArray();
            gl.bindVertexArray(vao);
            const vb = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, vb);
            gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.STATIC_DRAW);
            for (const [l, n, o] of [
              [0, 4, 0],
              [1, 4, 16],
              [2, 2, 32]
            ]) {
              gl.enableVertexAttribArray(l);
              gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, o);
            }
            const ib = gl.createBuffer();
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
            instAttr(5, ISTRIDE);
            return { vao, n: m.idx.length };
          };
          meshes = { block: make(blockMesh()), ring: make(ringMesh()) };
          quad = {};
          const qb = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, qb);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
          for (const k of ["plain", "decal"]) {
            quad[k] = gl.createVertexArray();
            gl.bindVertexArray(quad[k]);
            gl.bindBuffer(gl.ARRAY_BUFFER, qb);
            gl.enableVertexAttribArray(0);
            gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
            if (k === "decal") instAttr(4, 16);
          }
          gl.bindVertexArray(null);
          const st = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, st);
          gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, SM, SM);
          smooth();
          for (const k of ["MIN", "MAG"]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_".concat(k, "_FILTER")], gl.NEAREST);
          const sf = gl.createFramebuffer();
          gl.bindFramebuffer(gl.FRAMEBUFFER, sf);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, st, 0);
          const sd = gl.createRenderbuffer();
          gl.bindRenderbuffer(gl.RENDERBUFFER, sd);
          gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, SM, SM);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, sd);
          shadow = { t: st, f: sf };
          bgTex = gl.createTexture();
          setBackground(null);
          fb = null;
        }
        let bleed = 0;
        function setBackground(src, m = 0) {
          bleed = m;
          gl.bindTexture(gl.TEXTURE_2D, bgTex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
          else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          smooth(gl.MIRRORED_REPEAT);
        }
        function target(w, h) {
          if (fb && fb.w === w && fb.h === h) return fb;
          if (fb) {
            gl.deleteFramebuffer(fb.f);
            gl.deleteRenderbuffer(fb.d);
            gl.deleteTexture(fb.t);
          }
          const t = gl.createTexture();
          const f = gl.createFramebuffer();
          const d = gl.createRenderbuffer();
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
          smooth();
          gl.bindRenderbuffer(gl.RENDERBUFFER, d);
          gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
          gl.bindFramebuffer(gl.FRAMEBUFFER, f);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
          return fb = { w, h, ms: f, d, t, f };
        }
        const light = norm([-0.5, -0.62, 1.05]);
        function render(S) {
          var _a, _b, _c, _d;
          if (gl.isContextLost()) return;
          const w = canvas.width;
          const h = canvas.height;
          const L = S.look;
          const T = target(w, h);
          const VP = S.cam.vp;
          const LM = lightMatrix(S.cam.bounds);
          const V = S.cam.view;
          const upload = (a) => {
            gl.bindBuffer(gl.ARRAY_BUFFER, inst);
            gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW);
          };
          const solids = [
            ["block", S.blocks],
            ["ring", S.rings]
          ];
          gl.disable(gl.BLEND);
          gl.enable(gl.DEPTH_TEST);
          gl.depthMask(true);
          gl.depthFunc(gl.LEQUAL);
          gl.disable(gl.CULL_FACE);
          gl.bindFramebuffer(gl.FRAMEBUFFER, shadow.f);
          gl.viewport(0, 0, SM, SM);
          gl.clearColor(1, 1, 1, 1);
          gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
          for (const [k, a] of solids)
            if (a.length) {
              const Q = P[k + "S"];
              gl.useProgram(Q.p);
              gl.uniformMatrix4fv(Q.u.uVP, false, LM);
              upload(a);
              gl.bindVertexArray(meshes[k].vao);
              gl.drawElementsInstanced(gl.TRIANGLES, meshes[k].n, gl.UNSIGNED_SHORT, 0, a.length / ISTRIDE);
            }
          gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms);
          gl.viewport(0, 0, w, h);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, shadow.t);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, bgTex);
          {
            const Q = P.ground;
            gl.useProgram(Q.p);
            gl.uniformMatrix4fv(Q.u.uVP, false, VP);
            gl.uniformMatrix4fv(Q.u.uLM, false, LM);
            gl.uniform4fv(Q.u.uRect, S.cam.ground);
            gl.uniform1f(Q.u.uZ, (_a = S.groundZ) != null ? _a : -0.9);
            gl.uniform1i(Q.u.uBg, 0);
            gl.uniform4f(
              Q.u.uBgFit,
              w / (w + 2 * bleed),
              h / (h + 2 * bleed),
              bleed / (w + 2 * bleed),
              bleed / (h + 2 * bleed)
            );
            gl.uniform1i(Q.u.uSM, 1);
            gl.uniform3fv(Q.u.uCast, (_b = S.cast) != null ? _b : L.cast);
            gl.uniform1f(Q.u.uNight, L.night ? 1 : 0);
            gl.uniformMatrix3x2fv(
              Q.u.uBgOff,
              false,
              ((_c = S.bgOff) != null ? _c : [0, 0, 0, 0, 0, 0]).map((q, i) => i % 2 ? -q * S.dpr / h : q * S.dpr / w)
            );
            gl.bindVertexArray(quad.plain);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          }
          for (const [k, a] of solids)
            if (a.length) {
              const Q = P[k];
              gl.useProgram(Q.p);
              gl.uniformMatrix4fv(Q.u.uVP, false, VP);
              gl.uniformMatrix4fv(Q.u.uLM, false, LM);
              gl.uniform3fv(Q.u.uL, light);
              gl.uniform3fv(Q.u.uV, V);
              gl.uniform3fv(Q.u.uCast, L.castTop);
              gl.uniform1i(Q.u.uSM, 1);
              upload(a);
              gl.bindVertexArray(meshes[k].vao);
              gl.drawElementsInstanced(gl.TRIANGLES, meshes[k].n, gl.UNSIGNED_SHORT, 0, a.length / ISTRIDE);
            }
          gl.enable(gl.BLEND);
          gl.depthMask(false);
          for (const [k, a] of [
            ["decal", S.decals],
            ["over", S.overs]
          ])
            if (a.length) {
              const Q = P[k];
              gl.useProgram(Q.p);
              gl.uniformMatrix4fv(Q.u.uVP, false, VP);
              gl.uniform1f(Q.u.uPx, 2 / (Math.hypot(VP[0], VP[4]) * w));
              if (k === "decal") {
                gl.blendEquation(gl.FUNC_ADD);
                gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
              } else {
                gl.blendEquation(gl.MAX);
                gl.blendFunc(gl.ONE, gl.ONE);
              }
              upload(a);
              gl.bindVertexArray(quad.decal);
              gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, a.length / 16);
            }
          gl.blendEquation(gl.FUNC_ADD);
          gl.disable(gl.BLEND);
          gl.depthMask(true);
          gl.disable(gl.DEPTH_TEST);
          gl.bindFramebuffer(gl.FRAMEBUFFER, (_d = canvas.to) != null ? _d : null);
          gl.viewport(0, 0, w, h);
          print(...again = [T.t, w, h, S.dpr, L, S.print]);
        }
        function print(tex, w, h, dpr, L, R = {}) {
          var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l;
          const Q = P.print;
          const u = Q.u;
          gl.useProgram(Q.p);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.uniform1i(u.uInk, 0);
          gl.uniform2f(u.uRes, w, h);
          gl.uniform1f(u.uDpr, dpr);
          gl.uniform3fv(u.uPaper, L.paper);
          gl.uniformMatrix3fv(u.uInks, false, [...L.inks[0], ...L.inks[1], ...L.inks[2]]);
          gl.uniform1f(u.uNight, L.night ? 1 : 0);
          gl.uniformMatrix3x2fv(u.uOff, false, (_a = R.off) != null ? _a : NONE);
          gl.uniformMatrix3x2fv(u.uDotOff, false, (_c = (_b = R.dotOff) != null ? _b : R.off) != null ? _c : NONE);
          gl.uniform3fv(u.uReveal, (_d = R.reveal) != null ? _d : [1, 1, 1]);
          gl.uniform1f(u.uFeed, (_e = R.feed) != null ? _e : 0);
          gl.uniform3fv(u.uPaperNext, (_f = R.paperNext) != null ? _f : L.paper);
          gl.uniform1f(u.uGrain, (_g = R.grain) != null ? _g : 1);
          gl.uniform1f(u.uDot, (_i = (_h = R.dot) != null ? _h : L.dot) != null ? _i : 5.2);
          gl.uniform1f(u.uCut, (_j = R.cut) != null ? _j : 2);
          gl.uniform1f(u.uLine, (_k = R.line) != null ? _k : 1);
          gl.uniform1f(u.uFlat, (_l = R.flat) != null ? _l : 0);
          gl.bindVertexArray(quad.plain);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          gl.bindVertexArray(null);
        }
        function printSheet(src, L, { dpr = 1, ...R } = {}) {
          const w = src.width;
          const h = src.height;
          const t = gl.createTexture();
          const ot = gl.createTexture();
          const f = gl.createFramebuffer();
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          smooth();
          gl.bindTexture(gl.TEXTURE_2D, ot);
          gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
          gl.bindFramebuffer(gl.FRAMEBUFFER, f);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ot, 0);
          gl.disable(gl.DEPTH_TEST);
          gl.disable(gl.BLEND);
          gl.viewport(0, 0, w, h);
          print(t, w, h, dpr, L, R);
          const px = new Uint8Array(w * h * 4);
          gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.deleteTexture(t);
          gl.deleteTexture(ot);
          gl.deleteFramebuffer(f);
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          const x = c.getContext("2d");
          const im = blank(x, w, h);
          for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
          x.putImageData(im, 0, 0);
          return c;
        }
        build();
        let again = null;
        const reprint = () => {
          gl.disable(gl.DEPTH_TEST);
          gl.disable(gl.BLEND);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.viewport(0, 0, again[1], again[2]);
          print(...again);
        };
        const api = { gl, render, reprint, setBackground, printSheet, onrestore: null };
        return api;
        function lightMatrix(b) {
          const c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, 0];
          const r = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2 + 1.6;
          const f = light;
          const up = [0, 1, 0];
          const x = norm(cross(up, f));
          const y = cross(f, x);
          const t = -1 / r;
          const d = (v) => v[0] * c[0] + v[1] * c[1] + v[2] * c[2];
          return new Float32Array([
            x[0] / r,
            y[0] / r,
            f[0] * t * 0.5,
            0,
            x[1] / r,
            y[1] / r,
            f[1] * t * 0.5,
            0,
            x[2] / r,
            y[2] / r,
            f[2] * t * 0.5,
            0,
            -d(x) / r,
            -d(y) / r,
            -d(f) * t * 0.5,
            1
          ]);
        }
      }
      const NONE = [0, 0, 0, 0, 0, 0];
      const norm = (v) => {
        const l = Math.hypot(...v);
        return v.map((x) => x / l);
      };
      const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      function camera({ cx, cy, scale, tilt, w, h, ox = 0, oy = 0 }) {
        const c = Math.cos(tilt);
        const s = Math.sin(tilt);
        const X = 2 * scale / w;
        const Y = 2 * scale / h;
        const D = 0.02;
        const m = [X, 0, 0, 0, 0, -Y * c, -D * s, 0, 0, Y * s, -D * c, 0, 0, 0, 0, 1];
        m[12] = 2 * ox / w - X * cx;
        m[13] = Y * c * cy - 2 * oy / h;
        m[14] = D * s * cy;
        const hx = w / scale * 0.75 + 3;
        const hy = h / scale / c * 0.75 + 3;
        return {
          vp: new Float32Array(m),
          view: [0, s, c],
          ground: [cx - hx, cy - hy, cx + hx, cy + hy],
          project: (x, y, z = 0) => {
            const a = m[0] * x + m[12];
            const b = m[5] * y + m[9] * z + m[13];
            return [(a * 0.5 + 0.5) * w, (0.5 - b * 0.5) * h];
          },
          scale
        };
      }
      return { createPress, camera };
    })();
    $m["core.js"] = /* @__PURE__ */ (() => {
      const DIRS = [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0]
      ];
      const MIRROR = {
        none: [0, 1, 2, 3],
        v: [2, 1, 0, 3],
        // 上下反着
        both: [2, 3, 0, 1],
        // 处处反着
        turn: [1, 2, 3, 0]
        // 整个转四分之一圈：你往上，它往右
      };
      function readIndex(f, t) {
        const n = f.delay;
        if (f.kind === "tape") return -1;
        if (f.kind === "crab") {
          const bar = Math.floor(t / n);
          return bar >= 1 ? bar * n - 1 - t % n : -1;
        }
        if (f.kind === "loop") return t < n ? -1 : t % n;
        if (t < n) return -1;
        return f.kind === "slow" && (t - n) % 2 ? -1 : t - n;
      }
      function readAt(f, i) {
        const n = f.delay;
        if (f.kind === "tape") return -1;
        if (f.kind === "crab") return (Math.floor(i / n) + 1) * n + n - 1 - i % n;
        if (f.kind === "loop") return i < n ? i + n : -1;
        return f.kind === "slow" && i % 2 ? -1 : i + n;
      }
      function heard(f, t, ear) {
        var _a, _b;
        if (f.kind === "tape") return (_a = f.map[f.keys[t]]) != null ? _a : -1;
        const d = (_b = ear[readIndex(f, t)]) != null ? _b : -1;
        return d < 0 ? -1 : f.map[d];
      }
      const GATE = { o: [2, 0], e: [2, 1], p: [3, 0], q: [3, 1], r: [3, 2] };
      function compile(L) {
        var _a, _b, _c;
        const h = L.grid.length;
        const w = Math.max(...L.grid.map((r) => r.length));
        const id = new Int16Array(w * h).fill(-1);
        const cells = [];
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            const c = (_a = L.grid[y][x]) != null ? _a : " ";
            if (c !== " ") {
              id[y * w + x] = cells.length;
              cells.push({ x, y, c });
            }
          }
        const n = cells.length;
        const next = DIRS.map(
          ([dx, dy]) => Int16Array.from(cells, ({ x, y }) => {
            const X = x + dx;
            const Y = y + dy;
            return X < 0 || Y < 0 || X >= w || Y >= h ? -1 : id[Y * w + X];
          })
        );
        const pedal = new Uint8Array(n);
        const bridge = new Uint8Array(n);
        const bow = new Int8Array(n).fill(-1);
        const segno = new Int16Array(n).fill(-1);
        const gate = [];
        const pair = [];
        cells.forEach(({ c }, i) => {
          var _a2;
          const from = (ch) => c.charCodeAt(0) - ch.charCodeAt(0);
          if (c >= "a" && c <= "d") pedal[i] = 1 << from("a");
          else if (c >= "A" && c <= "D") bridge[i] = 1 << from("A");
          else if (c >= "1" && c <= "4") bridge[i] = 16 << from("1");
          bow[i] = "^>v<".indexOf(c);
          gate[i] = (_a2 = GATE[c]) != null ? _a2 : null;
          if (c === "@") pair.push(i);
        });
        if (pair.length === 2) [segno[pair[0]], segno[pair[1]]] = [pair[1], pair[0]];
        else if (pair.length) throw Error("".concat((_b = L.id) != null ? _b : "?", ": 记号要成对"));
        const flag = (ch) => Uint8Array.from(cells, (q) => +(q.c === ch));
        const at = ([x, y]) => {
          var _a2;
          const i = id[y * w + x];
          if (!(i >= 0)) throw Error("".concat((_a2 = L.id) != null ? _a2 : "?", ": 物件不在地上 ").concat(x, ",").concat(y));
          return i;
        };
        return {
          L,
          w,
          h,
          n,
          id,
          cells,
          next,
          pedal,
          bridge,
          gate,
          bow,
          segno,
          hush: flag("_"),
          slide: flag("~"),
          swap: flag("x"),
          round: gate.reduce((m, g) => g && m % g[0] ? m * g[0] : m, 1),
          // 拍子桥几拍一轮
          start: L.start.map(at),
          mark: L.mark.map(at),
          stride: (_c = L.stride) != null ? _c : 1,
          // 你一步走几格（只有一首终曲用得上）
          voices: L.echo.map((e) => {
            var _a2;
            return { ...e, map: MIRROR[(_a2 = e.mirror) != null ? _a2 : "none"] };
          })
        };
      }
      const initial = (C) => ({ t: 0, pos: [...C.start], hist: [], ear: [] });
      const won = (C, S) => S.pos.every((p, i) => p === C.mark[i]);
      function pressed(C, pos) {
        let p = 0;
        for (const i of pos) p |= C.pedal[i];
        return p;
      }
      function open(C, i, { t, pos }, press = pressed(C, pos)) {
        if (i < 0) return false;
        const b = C.bridge[i];
        const g = C.gate[i];
        if (!b && !g) return true;
        return (g ? t % g[0] === g[1] : b < 16 ? (press & b) !== 0 : (press & b >> 4) === 0) || pos.includes(i);
      }
      function enter(C, from, d, S, press) {
        const to = C.next[d][from];
        if (to < 0) return -1;
        const back = (d + 2) % 4;
        return C.bow[from] === back || C.bow[to] === back || !open(C, to, S, press) ? -1 : to;
      }
      function travel(C, from, d, stride, S, press) {
        const way = [from];
        for (let k = 0; k < stride; k++) {
          let to = enter(C, way.at(-1), d, S, press);
          if (to < 0) break;
          way.push(to);
          while (C.slide[to] && (to = enter(C, to, d, S, press)) >= 0) way.push(to);
          if (C.segno[way.at(-1)] >= 0) break;
        }
        return way;
      }
      function step(C, S, u) {
        const hist = [...S.hist, u];
        const ear = [...S.ear, C.hush[S.pos[0]] ? -1 : u];
        const press = pressed(C, S.pos);
        const act = S.pos.map((from, v) => {
          var _a;
          const f = v ? C.voices[v - 1] : null;
          const d = v ? heard(f, S.t, ear) : u;
          if (d < 0) return { d: -1, from, to: from, way: [from], bump: false, src: -1 };
          const way = travel(C, from, d, (_a = (f != null ? f : C).stride) != null ? _a : 1, S, press);
          const end = way.at(-1);
          const to = way.length > 1 && C.segno[end] >= 0 ? C.segno[end] : end;
          return { d, from, to, way, bump: way.length < 2, src: v ? readIndex(f, S.t) : S.t };
        });
        if (act.length === 2 && act.some((a) => a.d >= 0 && !a.bump && C.swap[a.to])) {
          [act[0].to, act[1].to] = [act[1].to, act[0].to];
          act.forEach((a) => a.swap = true);
        }
        return { S: { t: S.t + 1, pos: act.map((a) => a.to), hist, ear }, act };
      }
      function trace(C, path, S = initial(C)) {
        return path.map((u) => {
          const r = step(C, S, u);
          const b = { before: S, act: r.act, after: r.S };
          S = r.S;
          return b;
        });
      }
      function memory(C, t) {
        const need = /* @__PURE__ */ new Set();
        for (const f of C.voices) {
          const n = f.delay;
          if (f.kind === "tape") continue;
          if (f.kind === "loop") for (let i = 0; i < Math.min(t, n); i++) need.add(i);
          else if (f.kind === "crab") {
            const bar = Math.floor(t / n) * n;
            for (let i = bar - 1 - t % n; bar && i >= bar - n; i--) need.add(i);
            for (let i = bar; i < t; i++) need.add(i);
          } else for (let i = Math.max(0, t - n); i < t; i++) if (readAt(f, i) >= 0) need.add(i);
        }
        return [...need].sort((a, b) => a - b);
      }
      function phase(C, t) {
        var _a;
        let p = t % C.round;
        let all = C.round;
        for (const f of C.voices) {
          const n = f.kind === "tape" ? f.keys.length : f.delay;
          const turn = (_a = { crab: n, loop: n, slow: 2 }[f.kind]) != null ? _a : 1;
          p = p * (n + turn) + (t < n ? t : n + (t - n) % turn);
          all *= n + turn;
        }
        return [p, all];
      }
      function key(C, S) {
        return [phase(C, S.t)[0], ...S.pos, memory(C, S.t).map((i) => S.ear[i] + 1).join("")].join(" ");
      }
      return { DIRS, MIRROR, readIndex, readAt, heard, compile, initial, won, pressed, open, enter, travel, step, trace, memory, phase, key };
    })();
    $m["strip.js"] = (() => {
      const { round, dash } = $m["plat.js"];
      const { readIndex, readAt } = $m["core.js"];
      const DIR = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
      const SANS = "sans-serif";
      const reach = (f) => {
        var _a;
        return (_a = { tape: 8, crab: 2 * f.delay, loop: Math.max(4, 2 * f.delay) }[f.kind]) != null ? _a : f.delay;
      };
      function createStrip(cv, redrawn = () => {
      }) {
        const x = cv.getContext("2d");
        let W = 0;
        let H = 0;
        let dpr = 1;
        let scroll = null;
        let col = 40;
        const s = {};
        s.size = (w, h, d) => {
          W = w;
          H = h;
          dpr = d;
          cv.width = Math.round(w * d);
          cv.height = Math.round(h * d);
        };
        s.draw = ({
          C,
          beats,
          look,
          frac = 1,
          perform = -1,
          skin = [0, 1, 2],
          rows = [0, 1, 2],
          names = [],
          tell = [],
          plan = [],
          pad = 96
        }) => {
          var _a, _b;
          redrawn();
          const V = C.start.length;
          const T = beats.length;
          const small = W < 640;
          const css = look.css;
          const cols = [css.a, css.b, css.c];
          const INK = css.ink;
          const dark = look.night;
          const live = perform < 0;
          col = small ? 32 : 42;
          const left = small ? 40 : 88;
          const kind = (k) => C.voices.find((f) => f.kind === k);
          const pair = (_a = kind("crab")) != null ? _a : kind("loop");
          const bar = (_b = pair == null ? void 0 : pair.delay) != null ? _b : kind("slow") ? 2 : C.round > 1 ? C.round : 0;
          const numH = bar ? 15 : 0;
          const ear = (i) => C.hush[beats[i].act[0].from] ? -1 : beats[i].act[0].d;
          const deaf = (i) => C.voices.some((f) => f.kind !== "tape") && (ear(i) < 0 || C.voices.every((f) => readAt(f, i) < 0));
          const wide = (v) => (v ? C.voices[v - 1] : C).stride > 1;
          const R = Math.min(col * 0.37, (H - numH * 2) / (V * 2 + 0.8));
          const lane = (v) => numH + (H - numH * 2) * ((rows[v] + 0.5) / V);
          const ahead = Math.max(...C.voices.map(reach));
          const now = live ? T - 1 + frac : perform;
          const room = Math.max(1, ...C.voices.map((f) => f.kind === "tape" ? Math.min(8, f.keys.length - now) : reach(f)));
          const stop = live ? Math.max(left + col, Math.min(W * 0.6, W - pad - (room + 0.5) * col)) : Math.min(W * 0.6, W - pad - col * 0.8);
          const target = Math.max(0, left + (now + 0.5) * col - stop);
          scroll = scroll === null || Math.abs(scroll - target) > col * 6 ? target : scroll + (target - scroll) * 0.3;
          if (Math.abs(scroll - target) < 0.3) scroll = target;
          const X = (t) => left + (t + 0.5) * col - scroll;
          const clef = names[0] ? R : Math.min(R * 0.72, small ? 9 : 12);
          const shore = left * 0.46 + clef * 1.3 + R + 4;
          const edge = (X0) => Math.min(1, Math.max(0, (X0 - shore) / (col * 0.3)));
          x.setTransform(dpr, 0, 0, dpr, 0, 0);
          x.clearRect(0, 0, W, H);
          x.lineCap = x.lineJoin = "round";
          x.textAlign = "center";
          x.textBaseline = "middle";
          if (dark) {
            x.globalAlpha = 0.35;
            x.fillStyle = INK;
            x.fillRect(0, 0, W, 1);
            x.globalAlpha = 1;
          }
          const at = live ? T : Math.floor(perform);
          x.fillStyle = INK;
          x.globalAlpha = dark ? 0.17 : 0.085;
          x.beginPath();
          round(x, X(live ? T : at) - col / 2 + 1.5, 4, col - 3, H - 8, 6);
          x.fill();
          x.globalAlpha = 1;
          if (bar) {
            x.strokeStyle = INK;
            x.lineWidth = 1.5;
            for (let t = 0; t <= T + Math.max(bar, ahead); t += bar) {
              const a = X(t) - col / 2;
              if (a < left - 4 || a > W - (live ? 0 : small ? 128 : 160)) continue;
              x.globalAlpha = 0.45;
              x.beginPath();
              x.moveTo(a, 5);
              x.lineTo(a, H - 5);
              x.stroke();
            }
            x.globalAlpha = 1;
          }
          const arrow = (X0, Y0, d, bump, c, q, two = false) => {
            x.save();
            x.translate(X0, Y0);
            x.rotate(DIR[d]);
            x.fillStyle = x.strokeStyle = c;
            const o = bump ? -q * 0.24 : -q * 0.06;
            const u = two ? 0.72 : 1;
            for (const w of two ? [-0.3, 0.3] : [0]) {
              x.beginPath();
              x.moveTo(q * (0.62 * u + w) + o, 0);
              x.lineTo(q * (-0.42 * u + w) + o, -q * 0.58 * u);
              x.lineTo(q * (-0.42 * u + w) + o, q * 0.58 * u);
              x.closePath();
              x.fill();
            }
            if (bump) {
              x.lineWidth = Math.max(2, q * 0.2);
              x.beginPath();
              x.moveTo(q * 0.6, -q * 0.54);
              x.lineTo(q * 0.6, q * 0.54);
              x.stroke();
            }
            x.restore();
          };
          const note = (v, t, d, bump, st, pop = 1) => {
            const X0 = X(t);
            const Y0 = lane(v);
            const a = edge(X0);
            const k = skin[v];
            const r = R * pop;
            if (a <= 0 || X0 > W + col) return;
            x.globalAlpha = a * (st === "past" ? 0.46 : 1);
            if (!v && t < T && deaf(t)) {
              x.strokeStyle = k === 2 ? INK : cols[k];
              x.lineWidth = 1.8;
              dash(x, [3, 3]);
              x.beginPath();
              x.arc(X0, Y0, r - 1, 0, Math.PI * 2);
              x.stroke();
              dash(x, []);
              arrow(X0, Y0, d, bump, k === 2 ? INK : cols[k], r * 0.9);
            } else if (k === 0) {
              x.fillStyle = cols[0];
              x.beginPath();
              x.arc(X0, Y0, r, 0, Math.PI * 2);
              x.fill();
              arrow(X0, Y0, d, bump, css.paper, r, wide(v));
              if (st === "next") {
                x.strokeStyle = INK;
                x.lineWidth = 1.6;
                x.beginPath();
                x.arc(X0, Y0, r + 1.5, 0, Math.PI * 2);
                x.stroke();
              }
            } else {
              const w = st === "next" ? 3.4 : 2.4;
              if (k === 2 || st === "next") {
                x.strokeStyle = INK;
                x.lineWidth = w + 2.2;
                x.beginPath();
                x.arc(X0, Y0, r - 1.6, 0, Math.PI * 2);
                x.stroke();
              }
              x.strokeStyle = cols[k];
              x.lineWidth = w;
              x.beginPath();
              x.arc(X0, Y0, r - 1.6, 0, Math.PI * 2);
              x.stroke();
              arrow(X0, Y0, d, bump, INK, r * 0.92, wide(v));
            }
            x.globalAlpha = 1;
          };
          const slot = (v, t, a) => {
            const X0 = X(t);
            if (X0 < left || X0 > W) return;
            x.strokeStyle = skin[v] === 2 ? INK : cols[skin[v]];
            x.globalAlpha = a;
            x.lineWidth = 1.8;
            dash(x, [3, 3.8]);
            x.beginPath();
            x.arc(X0, lane(v), R - 1, 0, Math.PI * 2);
            x.stroke();
            dash(x, []);
            x.globalAlpha = 1;
          };
          const rest = (v, t) => {
            const X0 = X(t);
            const a = edge(X0);
            if (a <= 0) return;
            x.fillStyle = INK;
            x.globalAlpha = 0.4 * a;
            x.beginPath();
            x.arc(X0, lane(v), 2.4, 0, Math.PI * 2);
            x.fill();
            x.globalAlpha = 1;
          };
          for (let t = 0; t < T; t++) {
            if (!beats[t].act[0].swap || !live && t > perform) continue;
            const a = edge(X(t));
            if (a <= 0) continue;
            x.strokeStyle = INK;
            x.globalAlpha = 0.6 * a;
            x.lineWidth = 3;
            x.beginPath();
            x.moveTo(X(t), Math.min(lane(0), lane(1)) + R + 2);
            x.lineTo(X(t), Math.max(lane(0), lane(1)) - R - 2);
            x.stroke();
            x.globalAlpha = 1;
          }
          if (live && T && ear(T - 1) >= 0)
            C.voices.forEach((f, k) => {
              const j = readAt(f, T - 1);
              if (j < 0) return;
              const a = X(T - 1);
              const b = X(j);
              const dn = rows[k + 1] > rows[0] ? 1 : -1;
              x.strokeStyle = INK;
              x.globalAlpha = 0.5 * Math.min(1, frac * 1.6);
              x.lineWidth = 1.6;
              x.beginPath();
              x.moveTo(a, lane(0) + dn * (R + 2));
              x.lineTo(
                a + (b - a) * Math.min(1, frac * 1.3),
                lane(0) + dn * (R + 2) + (lane(k + 1) - dn * (R + 3) - lane(0) - dn * (R + 2)) * Math.min(1, frac * 1.3)
              );
              x.stroke();
              x.globalAlpha = 1;
            });
          for (let t = Math.max(0, Math.floor((scroll - col) / col)); t < T; t++)
            for (let v = 0; v < V; v++) {
              const q = beats[t].act[v];
              if (!live && t > perform) continue;
              const pop = t === (live ? T - 1 : at) ? 1 + 0.28 * Math.max(0, 1 - (live ? frac : (perform - at) * 3)) : 1;
              if (q.d < 0) rest(v, t);
              else note(v, t, q.d, q.bump, live && (v || t < T - ahead) ? "past" : "done", pop);
            }
          if (live) {
            C.voices.forEach((f, k) => {
              var _a2;
              if (f.kind === "tape") {
                for (let t = T; t < Math.min(f.keys.length, T + 9) && X(t) + R < W - pad + 12; t++) {
                  const d = (_a2 = f.map[f.keys[t]]) != null ? _a2 : -1;
                  d < 0 ? rest(k + 1, t) : note(k + 1, t, d, false, t === T ? "next" : "wait");
                }
                return;
              }
              for (let t = T; t < T + reach(f); t++) {
                const i = readIndex(f, t);
                if (i < 0 || i < T && ear(i) < 0) rest(k + 1, t);
                else if (i < T) note(k + 1, t, f.map[ear(i)], false, t === T ? "next" : "wait");
              }
              const j = readAt(f, T);
              const deaf2 = C.hush[T ? beats[T - 1].act[0].to : C.start[0]];
              if (j >= 0) deaf2 ? rest(k + 1, j) : slot(k + 1, j, 0.7);
            });
            slot(0, T, 0.95);
            plan.forEach((d, i) => {
              if (X(T + i) + R > W - pad + 12) return;
              if (i) slot(0, T + i, 0.4);
              x.globalAlpha = i ? 0.5 : 1;
              arrow(X(T + i), lane(0), d, false, skin[0] === 2 ? INK : cols[skin[0]], R * 0.86, wide(0));
              x.globalAlpha = 1;
            });
            x.font = "bold ".concat(small ? 13 : 15, "px ").concat(SANS);
            x.textAlign = "left";
            x.fillStyle = INK;
            const a = X(T + ahead) + R + 12;
            const fits = tell.every((t) => a + x.measureText(t).width < W - pad + 12);
            x.globalAlpha = 0.68;
            if (fits) tell.forEach((t, v) => x.fillText(t, a, lane(v) + 1));
            x.globalAlpha = 1;
            x.textAlign = "center";
          }
          if (bar && live) {
            x.font = "bold ".concat(small ? 11 : 12, "px sans-serif");
            x.fillStyle = INK;
            for (let t = 0; t < T + Math.max(bar, ahead); t++) {
              const X0 = X(t);
              const a = edge(X0);
              if (a <= 0) continue;
              if (t <= T && !((pair == null ? void 0 : pair.kind) === "loop" && t >= bar)) {
                x.globalAlpha = a * (t < T ? 0.95 : 0.55);
                x.fillText(t % bar + 1, X0, numH - 5);
              }
              const i = pair ? readIndex(pair, t) : -1;
              if (i >= 0 && i <= T) {
                x.globalAlpha = a * (i < T ? t < T ? 0.5 : 0.95 : 0.55);
                x.fillText(i % bar + 1, X0, H - numH + 6);
              }
            }
            x.globalAlpha = 1;
          }
          for (let v = 0; v < V; v++) {
            const k = skin[v];
            const named = !!names[v];
            const q = named && k ? clef - 1.6 : clef;
            const cx = left * 0.46;
            const Y0 = lane(v);
            const thick = named ? 3.4 : q * 0.46;
            if (!k) {
              x.fillStyle = cols[0];
              x.beginPath();
              x.arc(cx, Y0, q, 0, Math.PI * 2);
              x.fill();
            } else {
              if (k === 2) {
                x.strokeStyle = INK;
                x.lineWidth = thick * 1.6;
                x.beginPath();
                x.arc(cx, Y0, q, 0, Math.PI * 2);
                x.stroke();
              }
              x.strokeStyle = cols[k];
              x.lineWidth = thick;
              x.beginPath();
              x.arc(cx, Y0, q, 0, Math.PI * 2);
              x.stroke();
            }
            if (named) {
              x.font = "bold ".concat(clef * 0.95, "px ").concat(SANS);
              x.fillStyle = k ? INK : css.paper;
              x.fillText(names[v], cx, Y0 + 0.5);
            }
          }
          if (live && V === 2 && !bar && Math.min(lane(0), lane(1)) - R > (rows[0] ? 19 : 17)) {
            x.font = "bold ".concat(small ? 10 : 11, "px ").concat(SANS);
            x.fillStyle = INK;
            x.fillText("下一拍", X(T), 11.5);
          }
          return scroll !== target;
        };
        s.reset = () => {
          scroll = null;
          x.clearRect(0, 0, W, H);
        };
        return s;
      }
      return { createStrip };
    })();
    $m["synth.js"] = (() => {
      function makeSynth() {
        const TAU = Math.PI * 2;
        const rng = (s) => () => {
          s = s + 1831565813 | 0;
          let t = Math.imul(s ^ s >>> 15, 1 | s);
          t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
          return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
        const hz2 = (m) => 440 * 2 ** ((m - 69) / 12);
        function modal(sr, f, dur, parts, {
          attack = 3e-3,
          detune = 0.5,
          spread = 0.5,
          tail = 0.22,
          trem = 0,
          tremHz = 4.6,
          noise = 0,
          noiseHz = 1800,
          noiseT = 0.012,
          seed = 1
        } = {}) {
          const n = Math.ceil(dur * sr);
          const L = new Float32Array(n);
          const R = new Float32Array(n);
          const r = rng(seed);
          for (const [ratio, amp, t60] of parts) {
            if (f * ratio > sr * 0.45) continue;
            for (const side of [-1, 1]) {
              const w = TAU * f * ratio * 2 ** (side * detune / 1200) / sr;
              const k = Math.exp(-6.9 / (t60 * sr));
              const k2 = Math.exp(-6.9 / (t60 * 3.2 * sr));
              let a = Math.sin(r() * 0.4);
              let b = Math.sin(Math.asin(a) - w);
              let c = 2 * Math.cos(w);
              let e1 = 1 - tail;
              let e2 = tail;
              const gl = amp * 0.5 * (1 - side * spread * 0.5);
              const gr = amp * 0.5 * (1 + side * spread * 0.5);
              for (let i = 0; i < n; i++) {
                const y = a;
                const e = e1 + e2;
                L[i] += y * e * gl;
                R[i] += y * e * gr;
                a = c * a - b;
                b = y;
                e1 *= k;
                e2 *= k2;
              }
            }
          }
          if (noise) {
            let lp = 0;
            let hp = 0;
            const q = 1 - Math.exp(-TAU * noiseHz / sr);
            const kk = Math.exp(-1 / (noiseT * sr));
            let e = noise;
            for (let i = 0; i < Math.min(n, sr * noiseT * 8 | 0); i++) {
              const x = r() * 2 - 1;
              lp += (x - lp) * q;
              hp += (lp - hp) * 0.06;
              const y = (lp - hp) * e;
              e *= kk;
              L[i] += y;
              R[i] += y;
            }
          }
          const A = Math.max(1, attack * sr | 0);
          const Z = n * 0.34 | 0;
          for (let i = 0; i < A; i++) {
            const g = 0.5 - 0.5 * Math.cos(Math.PI * i / A);
            L[i] *= g;
            R[i] *= g;
          }
          if (trem)
            for (let i = 0; i < n; i++) {
              const m = Math.sin(TAU * tremHz * i / sr) * trem * Math.min(1, i / (sr * 0.25));
              L[i] *= 1 - m;
              R[i] *= 1 + m;
            }
          for (let i = 0; i < Z; i++) {
            const g = 0.5 - 0.5 * Math.cos(Math.PI * i / Z);
            L[n - 1 - i] *= g;
            R[n - 1 - i] *= g;
          }
          return level([L, R]);
        }
        function level(w, to = 0.9) {
          let p = 0;
          for (const c of w)
            for (const v of c) {
              const a = v < 0 ? -v : v;
              if (a > p) p = a;
            }
          if (p) for (const c of w) for (let i = 0; i < c.length; i++) c[i] *= to / p;
          return w;
        }
        const scaleT = (f, base) => base * Math.min(1.6, Math.max(0.35, (330 / f) ** 0.55));
        const VOICES2 = {
          // 你：毡槌敲弦，暖，起音清楚
          felt(sr, m) {
            const f = hz2(m);
            const T = scaleT(f, 2.6);
            const B = 35e-5;
            const p = [];
            for (let n = 1; n <= 9; n++)
              p.push([
                n * Math.sqrt(1 + B * n * n),
                n ** -1.55 * Math.exp(-(n - 1) * 0.16 * (f / 330)),
                T / (1 + 0.42 * (n - 1))
              ]);
            return modal(sr, f, Math.min(3.4, T * 1.35), p, {
              attack: 28e-4,
              detune: 0.7,
              spread: 0.45,
              noise: 0.11,
              noiseHz: 1500,
              noiseT: 9e-3,
              seed: m
            });
          },
          // 回声：带一点颤音的铝片琴，柔，像从远处传回来
          vibe(sr, m) {
            const f = hz2(m);
            const T = scaleT(f, 3.4);
            return modal(
              sr,
              f,
              Math.min(3.8, T * 1.2),
              [
                [1, 1, T],
                [3, 0.3, T * 0.55],
                [5, 0.1, T * 0.3],
                [9.9, 0.025, T * 0.08]
              ],
              {
                attack: 0.01,
                detune: 0.35,
                spread: 0.5,
                trem: 0.16,
                tail: 0.3,
                noise: 0.035,
                noiseHz: 900,
                noiseT: 0.014,
                seed: m + 99
              }
            );
          },
          // 第三声部：钢片琴，亮而短
          celesta(sr, m) {
            const f = hz2(m);
            const T = scaleT(f, 1.7);
            return modal(
              sr,
              f,
              Math.min(2.4, T * 1.4),
              [
                [1, 1, T],
                [4, 0.32, T * 0.35],
                [9.9, 0.1, T * 0.1]
              ],
              { attack: 15e-4, detune: 0.35, spread: 0.5, noise: 0.05, noiseHz: 3200, noiseT: 5e-3, seed: m + 199 }
            );
          },
          // 撞墙：闷住的弦，加一点木头声
          mute(sr, m) {
            const f = hz2(m);
            return modal(
              sr,
              f,
              0.34,
              [
                [1, 1, 0.2],
                [2.01, 0.5, 0.11],
                [3.02, 0.25, 0.07],
                [4.1, 0.12, 0.04]
              ],
              { attack: 15e-4, detune: 0.4, spread: 0.2, tail: 0, noise: 0.55, noiseHz: 1100, noiseT: 0.01, seed: m + 299 }
            );
          },
          bass(sr, m) {
            const f = hz2(m);
            return modal(
              sr,
              f,
              3.6,
              [
                [1, 1, 2.6],
                [2, 0.38, 1.5],
                [3, 0.14, 0.8],
                [4, 0.05, 0.5]
              ],
              { attack: 0.012, tail: 0.1, detune: 0.3, spread: 0.1, seed: m + 399 }
            );
          },
          // 铺底：慢起慢落的弦乐群
          pad(sr, m, dur = 5.2) {
            const f = hz2(m);
            const n = Math.ceil(dur * sr);
            const L = new Float32Array(n);
            const R = new Float32Array(n);
            const r = rng(m + 499);
            for (let h = 1; h <= 6; h++)
              for (let k = 0; k < 3; k++) {
                const det = (r() - 0.5) * 9;
                const w = TAU * f * h * 2 ** (det / 1200) / sr;
                const amp = h ** -1.75 * 0.33 * Math.exp(-(h - 1) * f / 1500);
                const pan = r();
                if (f * h > sr * 0.45) continue;
                let a = Math.sin(r() * TAU);
                let b = Math.sin(Math.asin(a) - w);
                const c = 2 * Math.cos(w);
                const vw = TAU * (0.09 + r() * 0.21) / sr;
                const vp = r() * TAU;
                for (let i = 0; i < n; i++) {
                  const y = a;
                  const g = amp * (0.78 + 0.22 * Math.sin(vp + vw * i));
                  L[i] += y * g * Math.sqrt(1 - pan);
                  R[i] += y * g * Math.sqrt(pan);
                  a = c * a - b;
                  b = y;
                }
              }
            const A = Math.min(n, 1.1 * sr | 0);
            const Z = Math.min(n, 1.9 * sr | 0);
            for (let i = 0; i < A; i++) {
              const g = 0.5 - 0.5 * Math.cos(Math.PI * i / A);
              L[i] *= g;
              R[i] *= g;
            }
            for (let i = 0; i < Z; i++) {
              const g = 0.5 - 0.5 * Math.cos(Math.PI * i / Z);
              L[n - 1 - i] *= g;
              R[n - 1 - i] *= g;
            }
            return level([L, R], 0.6);
          }
        };
        const buf = (sr, d) => [new Float32Array(sr * d | 0), new Float32Array(sr * d | 0)];
        const FX2 = {
          // 套准的一下：压力下去、金属扣上
          register(sr) {
            const [L, R] = buf(sr, 0.9);
            const r = rng(7);
            let ph = 0;
            let lp = 0;
            for (let i = 0; i < L.length; i++) {
              const t = i / sr;
              ph += TAU * (52 + 120 * Math.exp(-t * 38)) / sr;
              lp += (r() * 2 - 1 - lp) * 0.32;
              const thump = Math.sin(ph) * Math.exp(-t * 11) * 0.9;
              const clack = lp * Math.exp(-t * 95) * 0.9 + (t > 0.024 ? lp * Math.exp(-(t - 0.024) * 120) * 0.5 : 0);
              const ring = (Math.sin(TAU * 1864 * t) * 0.1 + Math.sin(TAU * 2793 * t) * 0.06) * Math.exp(-t * 14);
              const y = (thump + clack + ring) * Math.min(1, i / 40);
              L[i] = y;
              R[i] = y * 0.96;
            }
            return level([L, R]);
          },
          // 滚筒：一块版印过去
          roller(sr) {
            const [L, R] = buf(sr, 0.62);
            const r = rng(17);
            let l1 = 0;
            let l2 = 0;
            for (let i = 0; i < L.length; i++) {
              const t = i / sr;
              const u = t / 0.62;
              const e = Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.7;
              const tick = Math.exp(-(t * 21 % 1) * 7);
              l1 += (r() * 2 - 1 - l1) * 0.1;
              l2 += (r() * 2 - 1 - l2) * 0.42;
              const y = (l1 * 1.1 + l2 * 0.28 * tick) * e;
              L[i] = y * (1 - u * 0.5);
              R[i] = y * (0.5 + u * 0.5);
            }
            return [L, R];
          },
          // 走纸
          paper(sr) {
            const [L, R] = buf(sr, 0.42);
            const r = rng(27);
            let lp = 0;
            let hp = 0;
            for (let i = 0; i < L.length; i++) {
              const t = i / sr;
              const u = t / 0.42;
              const x = r() * 2 - 1;
              const k = 0.18 + 0.5 * u;
              lp += (x - lp) * k;
              hp += (lp - hp) * 0.08;
              const e = Math.sin(Math.PI * u) ** 1.4 * (0.75 + 0.25 * Math.sin(u * 40));
              const y = (lp - hp) * e * 0.55;
              L[i] = y;
              R[i] = y * (0.7 + 0.3 * u);
            }
            return [L, R];
          },
          // 桥升起 / 落下：短促的纸板声
          up(sr) {
            return thunk(sr, 210, 330, 0.13);
          },
          down(sr) {
            return thunk(sr, 280, 150, 0.14);
          },
          tick(sr) {
            const [L, R] = buf(sr, 0.05);
            const r = rng(3);
            let lp = 0;
            for (let i = 0; i < L.length; i++) {
              const t = i / sr;
              lp += (r() * 2 - 1 - lp) * 0.5;
              L[i] = R[i] = (lp * 0.5 + Math.sin(TAU * 1250 * t) * 0.35) * Math.exp(-t * 130) * Math.min(1, i / 20);
            }
            return [L, R];
          }
        };
        function thunk(sr, f0, f1, d) {
          const [L, R] = buf(sr, d * 2);
          const r = rng(f0);
          let ph = 0;
          let lp = 0;
          for (let i = 0; i < L.length; i++) {
            const t = i / sr;
            const u = Math.min(1, t / d);
            ph += TAU * (f0 + (f1 - f0) * u) / sr;
            lp += (r() * 2 - 1 - lp) * 0.22;
            const y = (Math.sin(ph) * 0.5 + lp * 0.7) * Math.exp(-t * 26) * Math.min(1, i / 60);
            L[i] = y;
            R[i] = y;
          }
          return [L, R];
        }
        function impulse2(sr, T = 2.3) {
          const n = T * 1.15 * sr | 0;
          const out = [];
          for (const s of [41, 83]) {
            const r = rng(s);
            const y = new Float32Array(n);
            let a = 0;
            let b = 0;
            for (let i = 0; i < n; i++) {
              const t = i / sr;
              const x = r() * 2 - 1;
              a += (x - a) * 0.18;
              b += (x - b) * 0.55;
              y[i] = (a * 1.5 * Math.exp(-6.9 * t / T) + (b - a) * 0.8 * Math.exp(-6.9 * t / (T * 0.62)) + (x - b) * 0.22 * Math.exp(-6.9 * t / (T * 0.28))) * Math.min(1, t / 0.018);
            }
            for (let k = 0; k < 7; k++) {
              const i = (9e-3 + r() * 0.05) * sr | 0;
              y[i] += (r() < 0.5 ? -1 : 1) * (0.55 - k * 0.06);
            }
            let e = 0;
            for (const v of y) e += v * v;
            const g = 1 / Math.sqrt(e);
            for (let i = 0; i < n; i++) y[i] *= g;
            out.push(y);
          }
          return out;
        }
        return { hz: hz2, VOICES: VOICES2, FX: FX2, impulse: impulse2 };
      }
      const M = makeSynth();
      const hz = M.hz;
      const VOICES = M.VOICES;
      const FX = M.FX;
      const impulse = M.impulse;
      return { makeSynth, hz, VOICES, FX, impulse };
    })();
    $m["tank.js"] = /* @__PURE__ */ (() => {
      const LINES = [0.0297, 0.0331, 0.0371, 0.0411, 0.0437, 0.0483, 0.0521, 0.0573];
      const PLUGS = [21e-4, 47e-4, 83e-4, 0.0131];
      const ROOM = { low: 2.29, high: 2.95, knee: 5530, out: 0.0948, spread: 0.7, bass: 4, bassAt: 454, treble: -4.63, trebleAt: 1960, plug: 0.62 };
      function tank(ctx, o = ROOM) {
        const all = [];
        const keep = (n) => (all.push(n), n);
        const gain = (v) => {
          const g = keep(ctx.createGain());
          g.gain.value = v;
          return g;
        };
        const input = gain(1);
        const output = gain(1);
        const split = keep(ctx.createChannelSplitter(2));
        const merge = keep(ctx.createChannelMerger(2));
        const eq = [
          ["lowshelf", o.bassAt, o.bass],
          ["highshelf", o.trebleAt, o.treble]
        ].reduce((from, [type, f, db]) => {
          const q = keep(ctx.createBiquadFilter());
          q.type = type;
          q.frequency.value = f;
          q.gain.value = db;
          from.connect(q);
          return q;
        }, input);
        eq.connect(split);
        const sum = gain(-2 / LINES.length);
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
        const side = [0, 1].map((k) => PLUGS.reduce(([n, at], s) => [diffuse(n, at, s, k), 0], [split, k])[0]);
        const lines = LINES.map((s, i) => {
          const d = keep(ctx.createDelay(0.1));
          d.delayTime.value = s;
          const damp = keep(ctx.createBiquadFilter());
          damp.type = "highshelf";
          damp.frequency.value = o.knee;
          damp.gain.value = -60 * s * (1 / o.high - 1 / o.low);
          const g = gain(10 ** (-3 * s / o.low));
          side[i % 2].connect(d);
          d.connect(damp);
          damp.connect(g);
          return { d, g, i };
        });
        for (const { d, g, i } of lines) {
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
          far.connect(merge, 0, 1 - i % 2);
        }
        merge.connect(output);
        return { input, output, all };
      }
      return { ROOM, tank };
    })();
    $m["shelf.js"] = (() => {
      const SHELF = "felt69 mute74 mute72 mute64 mute67 felt72 mute76 mute69 felt60 mute62 mute55 mute57 felt62 mute60 felt64 vibe57 mute52 vibe60 vibe48 mute50 mute43 mute45 vibe50 mute48 vibe52 bass36 pad60 pad67 felt79 pad55 pad62 pad64 bass38 pad57 bass40 pad69 bass41 bass43 bass45 felt74 mute79 felt67 vibe62 vibe55 felt65 mute84 mute81 vibe67 pad50 felt76 vibe64 felt52 felt55 felt57 vibe45 mute40 vibe36 mute38 mute31 mute33 vibe38 mute36 vibe40 vibe43 celesta84 mute88 mute86 celesta86 mute91 celesta88 mute93 celesta91 mute96 celesta74 celesta76 celesta79 celesta81 celesta64 celesta67 celesta69 celesta72 felt59 pad59 pad52 felt81 vibe69 vibe72 felt86 felt84 felt91 mute98 vibe79 vibe76 vibe84 felt50 celesta62 celesta57 celesta60 vibe74 vibe33 mute26 mute28 register roller paper up down tick".split(" ");
      return { SHELF };
    })();
    $m["notes.js"] = (() => {
      const { SHELF } = $m["shelf.js"];
      const { VOICES, FX } = $m["synth.js"];
      const { ears, load, remark } = $m["plat.js"];
      const GAP = 0.06;
      const LOOK = 0.095;
      const bank = /* @__PURE__ */ new Map();
      const asked = /* @__PURE__ */ new Set();
      const queue = [];
      const packed = new Set(SHELF);
      const stat = { ms: [], lead: /* @__PURE__ */ new Set(), slow: 0, bad: 0 };
      let busy = 0;
      const has = (k) => bank.has(k);
      const note = (n, m) => bank.get(n + m);
      const lately = /* @__PURE__ */ new Set();
      function thin() {
        const keep = /* @__PURE__ */ new Set([...Object.keys(FX), ...[...lately].slice(-60)]);
        for (const k of [...bank.keys()]) if (!keep.has(k)) bank.delete(k), asked.delete(k);
        return bank.size;
      }
      function ask(n, m = "") {
        lately.delete(n + m);
        lately.add(n + m);
        if (asked.has(n + m)) return;
        asked.add(n + m);
        queue.push([n, m]);
      }
      function find(b) {
        const x = b.getChannelData(0);
        let at = 0;
        let top = 0;
        for (let i = 0, n = Math.min(x.length, Math.round(LOOK * b.sampleRate)); i < n; i++) {
          const v = x[i] < 0 ? -x[i] : x[i];
          if (v > top) [at, top] = [i, v];
        }
        stat.lead.add(Math.round((at / b.sampleRate - 0.04) * 48e3));
        return at / b.sampleRate + GAP;
      }
      const soon = (p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error("等了 6 秒没回音")), 6e3))]);
      const decode = (data) => new Promise((ok, no) => {
        var _a;
        const r = ears().decodeAudioData(data, ok, no);
        (_a = r == null ? void 0 : r.then) == null ? void 0 : _a.call(r, ok, no);
      });
      function make(n, m) {
        const c = ears();
        const t = Date.now();
        const [L, R] = VOICES[n] ? VOICES[n](c.sampleRate, m) : FX[n](c.sampleRate);
        const b = c.createBuffer(2, L.length, c.sampleRate);
        [L, R].forEach((w, i) => typeof b.copyToChannel === "function" ? b.copyToChannel(w, i, 0) : b.getChannelData(i).set(w));
        stat.slow += Date.now() - t;
        return { b, at: 0 };
      }
      function pump() {
        if (busy > 1 || !queue.length || !ears()) return;
        const [n, m] = queue.shift();
        const k = n + m;
        if (!packed.has(k)) {
          bank.set(k, make(n, m));
          return;
        }
        busy++;
        const t = Date.now();
        soon(load("snd/".concat(k, ".mp3")).then(decode)).then((b) => {
          bank.set(k, { b, at: find(b) });
          stat.ms.push(Date.now() - t);
        }).catch((e) => {
          if (!stat.bad++) remark("解不开 " + k, e);
          bank.set(k, make(n, m));
        }).then(() => busy--);
      }
      const waiting = () => queue.length + busy;
      return { stat, has, note, thin, ask, pump, waiting };
    })();
    $m["ramp.js"] = (() => {
      const { ears } = $m["plat.js"];
      function curve(first) {
        let list = [];
        const add = (e) => {
          list.push(e);
          list.sort((a, b) => a.t - b.t);
        };
        const last = () => list[list.length - 1];
        const at = (now) => {
          let v = first;
          let t0 = 0;
          let pull = null;
          const here = (t) => pull ? pull.v + (v - pull.v) * Math.exp(-(t - t0) / pull.tau) : v;
          for (const e of list) {
            if (e.k === "ramp") {
              const a = here(t0);
              if (now < e.t) return now <= t0 ? a : a * (e.v / a) ** ((now - t0) / (e.t - t0));
              [v, t0, pull] = [e.v, e.t, null];
            } else {
              if (now < e.t) break;
              v = e.k === "set" ? e.v : here(e.t);
              [t0, pull] = [e.t, e.k === "pull" ? e : null];
            }
          }
          return here(Math.max(now, t0));
        };
        return {
          at,
          done: (now) => !list.length || now > last().t && (last().k !== "pull" || now > last().t + last().tau * 9),
          setValueAtTime: (v, t) => add({ k: "set", v, t }),
          exponentialRampToValueAtTime: (v, t) => add({ k: "ramp", v, t }),
          setTargetAtTime: (v, t, tau) => add({ k: "pull", v, t, tau }),
          cancelScheduledValues: (t) => list = list.filter((e) => e.t < t)
        };
      }
      const HOW = ["setValueAtTime", "exponentialRampToValueAtTime", "setTargetAtTime", "cancelScheduledValues"];
      let trust = true;
      const distrust = () => trust = false;
      const given = (p) => HOW.every((k) => typeof p[k] === "function");
      const native = (p) => trust && given(p);
      const busy = /* @__PURE__ */ new Map();
      const hands = /* @__PURE__ */ new Map();
      let timer = 0;
      const tick = () => {
        const t = ears().currentTime;
        for (const [p, c] of busy) {
          p.value = c.at(t);
          if (c.done(t)) {
            busy.delete(p);
            hands.delete(p);
          }
        }
        if (!busy.size) {
          clearInterval(timer);
          timer = 0;
        }
      };
      function param(p) {
        if (native(p)) return p;
        let h = hands.get(p);
        if (!h) {
          const c = curve(p.value);
          h = {};
          for (const k of HOW)
            h[k] = (...a) => {
              c[k](...a);
              p.value = c.at(ears().currentTime);
              busy.set(p, c);
              if (!timer) timer = setInterval(tick, 10);
            };
          hands.set(p, h);
        }
        return h;
      }
      return { curve, distrust, given, native, param };
    })();
    $m["audio.js"] = (() => {
      const performance = { now: $m["plat.js"].now };
      const { FX } = $m["synth.js"];
      const { tank } = $m["tank.js"];
      const { ask, has, note, pump } = $m["notes.js"];
      const { param } = $m["ramp.js"];
      const { openSound, awake, calm, rouse, attempt, risky, remark } = $m["plat.js"];
      const INST = ["felt", "vibe", "celesta"];
      const endParts = (e) => [
        ["bass", e.bass],
        ...e.pad.flatMap((m) => [
          ["pad", m],
          ["felt", m + 12]
        ]),
        ...e.sus ? [
          ["felt", e.sus[0]],
          ["felt", e.sus[1]],
          ["pad", e.sus[1]]
        ] : []
      ];
      const partsOf = (s) => [
        ...s.notes.map((q) => [q.mute ? "mute" : INST[q.voice], q.midi]),
        ...s.chords.flatMap((c) => [["bass", c.bass], ...c.pad.map((m) => ["pad", m])]),
        ...endParts(s.end)
      ];
      const PAN = [-0.12, 0.2, -0.3];
      const WET = [0.3, 0.46, 0.5];
      const LEVEL = 0.66;
      function createRig(ctx, live2 = false) {
        var _a;
        const node = (v) => {
          const g = ctx.createGain();
          g.gain.value = v;
          return g;
        };
        const out = node(LEVEL);
        const comp = (_a = attempt("压限器", () => {
          const q = ctx.createDynamicsCompressor();
          q.threshold.value = -16;
          q.ratio.value = 3.2;
          q.knee.value = 12;
          q.attack.value = 6e-3;
          q.release.value = 0.22;
          return q;
        })) != null ? _a : node(1);
        const wet = node(0.85);
        const low = node(1);
        const held = [comp, wet, low];
        attempt("混响", () => {
          if (!risky("loop")) return remark("上次一接混响就闪退，这次没接");
          const cut = ctx.createBiquadFilter();
          const room = tank(ctx);
          held.push(cut, ...room.all);
          cut.type = "highpass";
          cut.frequency.value = 170;
          low.connect(cut);
          cut.connect(room.input);
          room.output.connect(wet);
        });
        wet.connect(comp);
        comp.connect(out);
        out.connect(ctx.destination);
        const bus = () => {
          const b = { dry: node(1), wet: node(1) };
          b.dry.connect(comp);
          b.wet.connect(low);
          return b;
        };
        return { ctx, out, held, music: bus(), fx: bus() };
      }
      function createAudio() {
        let ctx = null;
        let rig = null;
        let vol = { music: 0.8, fx: 0.8 };
        let perf = null;
        let pad = null;
        let woke = false;
        let wake = null;
        let poke = 3;
        let late = null;
        let foot = [0, 0];
        const drones = /* @__PURE__ */ new Map();
        const ring = [[], [], []];
        for (const k in FX) ask(k);
        function hit(R, bus, name, m, when, gain, { pan = 0, wet = 0.3, rate = 1, fade } = {}) {
          const q = note(name, m);
          if (!q) return MUTE;
          const c = R.ctx;
          const s = c.createBufferSource();
          const g = c.createGain();
          const used = [s, g];
          s.buffer = q.b;
          if (rate !== 1) s.playbackRate.value = rate;
          g.gain.value = gain;
          s.connect(g);
          g.connect(bus.dry);
          if (wet) {
            const w = c.createGain();
            w.gain.value = wet;
            g.connect(w);
            w.connect(bus.wet);
            used.push(w);
          }
          if (fade) {
            param(g.gain).setValueAtTime(gain, when + fade[0]);
            param(g.gain).exponentialRampToValueAtTime(gain * 1e-3, when + fade[1]);
          }
          live.set(used, Math.max(when, c.currentTime) + q.b.duration + 1);
          s.start(Math.max(when, c.currentTime), q.at);
          return { s: { stop: (x) => calm(() => s.stop(x)) }, g };
        }
        function stage(fade) {
          A.stop();
          A.hush();
          const c = ctx;
          const bus = { dry: c.createGain(), wet: c.createGain() };
          bus.dry.connect(rig.music.dry);
          bus.wet.connect(rig.music.wet);
          const stop = () => {
            for (const g of [bus.dry, bus.wet]) param(g.gain).setTargetAtTime(0, c.currentTime, fade);
            setTimeout(() => {
              bus.dry.disconnect();
              bus.wet.disconnect();
            }, fade * 1e4);
          };
          return { bus, stop };
        }
        const A = {
          get on() {
            return awake(ctx);
          },
          get playing() {
            return !!perf && ctx.currentTime < perf.until;
          },
          get droning() {
            return drones.size;
          },
          get time() {
            return ctx ? ctx.currentTime : 0;
          },
          get ctx() {
            return ctx;
          },
          // 打开声卡要一百多毫秒，放在页面加载时做；真正出声要等玩家第一次操作
          open() {
            var _a;
            if (ctx) return;
            ctx = (_a = attempt("开声卡", openSound)) != null ? _a : null;
            if (!ctx) return;
            rig = createRig(ctx, true);
            A.volume(vol);
            ctx.onstatechange = wake = () => {
              if (!A.on) return;
              if (late && performance.now() - late.t < 800) A.step(late.notes);
              late = null;
              A.pedal(...foot);
            };
          },
          // 玩家一动手就调。除了刚打开时的 suspended，来电、闹钟打断以后 iPhone 会停在 interrupted，也得自己叫醒
          unlock() {
            A.open();
            woke = true;
            if (ctx && (poke-- > 0 || !A.on) && ctx.state !== "closed") rouse(ctx);
          },
          volume(v) {
            vol = { ...vol, ...v };
            if (!ctx) return;
            const to = (g, x) => param(g.gain).setTargetAtTime(x, ctx.currentTime, 0.03);
            for (const k of ["music", "fx"]) for (const g of [rig[k].dry, rig[k].wet]) to(g, vol[k] ** 1.6 * 1.25);
            to(rig.out, vol.music || vol.fx ? LEVEL : 0);
          },
          // 切到后台就停。回来时不看当初停在什么状态：飞快地切来切去，那个状态不可信
          suspend(x) {
            if (!ctx) return;
            if (x) calm(() => ctx.suspend());
            else if (woke) rouse(ctx);
          },
          again() {
            if (!ctx) return;
            calm(() => ctx.close());
            ctx = rig = pad = perf = null;
            drones.clear();
            live.clear();
            for (const r of ring) r.length = 0;
            poke = 3;
            A.unlock();
          },
          // 先把会用到的音排进队里，排在前面的先算
          prepare(list) {
            for (const [n, m] of list) ask(n, m);
          },
          ready: (list) => list.every(([n, m]) => has(n + m)),
          idle() {
            pump();
            if (!ctx) return;
            if (late) wake();
            const t = ctx.currentTime;
            for (const [used, end] of live)
              if (t > end) {
                live.delete(used);
                for (const n of used) n.disconnect();
              }
          },
          fx(name, gain = 1, o = {}) {
            var _a;
            if (A.on) hit(rig, rig.fx, name, "", ctx.currentTime + ((_a = o.delay) != null ? _a : 0), gain, { wet: 0.12, ...o });
          },
          // 走一步：几个声部同时出声
          step(notes) {
            if (!A.on) {
              late = { t: performance.now(), notes };
              return;
            }
            const t = ctx.currentTime + 4e-3;
            for (const q of notes) {
              const on = t + q.voice * 0.035;
              const h = hit(
                rig,
                rig.music,
                q.mute ? "mute" : INST[q.voice],
                q.midi,
                on,
                (q.mute ? 0.3 : 0.42) * [1, 0.67, 0.92][q.voice],
                { pan: PAN[q.voice], wet: WET[q.voice] * (q.mute ? 0.5 : 1) }
              );
              if (q.mute) continue;
              const r = ring[q.voice];
              r.push(h);
              while (r.length > (drones.size ? 4 : 1)) {
                const o = r.shift();
                param(o.g.gain).cancelScheduledValues(on);
                param(o.g.gain).setTargetAtTime(0, on, 0.09);
                o.s.stop(on + 1);
              }
            }
          },
          // 过关那一声：低音和主和弦立刻落下，延留音两拍后解决
          land(e, beat = 0.28) {
            if (!A.on) return;
            const bus = rig.music;
            const t = ctx.currentTime + 0.03;
            A.hush();
            hit(rig, bus, "bass", e.bass, t, 0.34, { wet: 0.12 });
            pad = e.pad.map((m, i) => hit(rig, bus, "pad", m, t, 0.09, { pan: (i - 0.5) * 0.5, wet: 0.5 }));
            if (e.sus) {
              hit(rig, bus, "felt", e.sus[0], t + 0.1, 0.2, { pan: 0.1, wet: 0.5, fade: [2 * beat - 0.1, 2 * beat + 0.15] });
              hit(rig, bus, "felt", e.sus[1], t + 2 * beat, 0.26, { pan: 0.1, wet: 0.55 });
            }
          },
          chord(tones, bass) {
            if (!A.on || ![...tones.map((m) => "pad" + m), "bass" + bass].every(has)) return;
            const t = ctx.currentTime;
            if (pad)
              for (const h of pad) {
                param(h.g.gain).cancelScheduledValues(t);
                param(h.g.gain).setTargetAtTime(0, t, 0.5);
                h.s.stop(t + 3);
              }
            pad = tones.map((m, i) => hit(rig, rig.music, "pad", m, t, 0.055, { pan: (i - 1.5) * 0.3, wet: 0.5 }));
            if (bass) hit(rig, rig.music, "bass", bass, t, 0.16, { wet: 0.1 });
          },
          hush() {
            if (!ctx || !pad) return;
            const t = ctx.currentTime;
            for (const h of pad) param(h.g.gain).setTargetAtTime(0, t, 0.4);
            pad = null;
          },
          // 踏板 = 延音：踩着的时候一直有一个低低的持续音。a 主音、b 五度、c 高八度主音、d 高八度五度；四个调式都有纯五度
          pedal(bits, tonic) {
            foot = [bits, tonic];
            if (!ctx || bits && !A.on) return;
            const t = ctx.currentTime;
            [0, 7, 12, 19].forEach((up, i) => {
              const h = drones.get(i);
              if (bits >> i & 1) {
                if (h) return;
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                attempt("持续音的音色", () => o.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(5), new Float32Array([0, 1, 0.5, 0.35, 0.12]))));
                o.frequency.value = 440 * 2 ** ((tonic + up - 69) / 12);
                param(g.gain).setValueAtTime(0, t);
                param(g.gain).setTargetAtTime(0.05, t, 0.09);
                o.connect(g);
                g.connect(rig.music.dry);
                g.connect(rig.music.wet);
                o.start();
                drones.set(i, { o, g });
              } else if (h) {
                param(h.g.gain).cancelScheduledValues(t);
                param(h.g.gain).setTargetAtTime(0, t, 0.14);
                h.o.stop(t + 1.2);
                drones.delete(i);
              }
            });
          },
          // 演奏整份谱。返回 { t0, beat }，画面按同一个时钟走
          perform(score) {
            if (!A.on) return null;
            const { bus, stop } = stage(0.06);
            const t0 = ctx.currentTime + 0.12;
            const p = schedule(rig, bus, score, t0, hit, 0, passes(score));
            return perf = { t0, beat: p.beat, until: t0 + p.total, stop };
          },
          // 一首接一首：调用者临近时再排下一首
          chain() {
            if (!A.on) return null;
            const { bus, stop } = stage(0.12);
            perf = { until: Infinity, stop };
            return { add: (score, t0, link) => schedule(rig, bus, score, t0, hit, link) };
          },
          stop() {
            perf == null ? void 0 : perf.stop();
            perf = null;
          },
          // 换画面时全收掉：演奏、铺底和弦、踏板的持续音
          quiet() {
            A.stop();
            A.hush();
            A.pedal(0);
          }
        };
        return A;
      }
      const beatOf = (s) => 60 / s.bpm / 2;
      const lap = (s) => Math.ceil(s.beats / s.seg) * s.seg;
      const passes = (s) => s.beats <= 8 ? 3 : s.beats <= 16 ? 2 : 1;
      const length = (s, laps = 1) => ((laps - 1) * lap(s) + s.beats) * beatOf(s) + 3.2;
      function timeline(scores) {
        let t = 0;
        return scores.map((s, i) => {
          const b = beatOf(s);
          const nx = scores[i + 1];
          let link = 0;
          if (nx) {
            link = s.seg - 1 - nx.off + (nx.mode !== s.mode ? s.seg : 0);
            while (link < 1) link += s.seg;
          }
          const q = { score: s, t0: t, beat: b, link };
          t += (s.beats + link) * b;
          return q;
        });
      }
      function schedule(R, bus, s, t0, hit, link = 0, laps = 1) {
        const b = beatOf(s);
        const E = s.end;
        const H = (...a) => hit(R, bus, ...a);
        let e = t0;
        for (let p = 0; p < laps; p++) {
          const at = t0 + p * lap(s) * b;
          const left = laps - 1 - p;
          for (const q of s.notes) {
            if (left === 2 && q.who) continue;
            const arch = left ? 0.85 : 0.7 + 0.34 * Math.sin(Math.PI * Math.min(1, (q.beat + 0.5) / s.beats) ** 1.25 * 0.72);
            const human = ((q.beat * 7919 + q.voice * 104729) % 13 - 6) * 7e-4;
            H(
              q.mute ? "mute" : INST[q.voice],
              q.midi,
              at + q.beat * b + q.voice * 0.012 + human,
              q.vel * arch * (q.mute ? 0.42 : 0.5),
              { pan: PAN[q.voice], wet: WET[q.voice] }
            );
          }
          if (left) continue;
          e = at + E.beat * b;
          s.chords.forEach((c, i) => {
            var _a;
            const d2 = (((_a = s.chords[i + 1]) != null ? _a : E).beat - c.beat) * b;
            const w = at + c.beat * b;
            H("bass", c.bass, w, 0.3, { wet: 0.08, fade: [d2 * 0.9, d2 + 0.35] });
            c.pad.forEach((m, k) => H("pad", m, w - 0.05, 0.085, { pan: (k - 1) * 0.4, wet: 0.4, fade: [d2 + 0.1, d2 + 1.1] }));
          });
        }
        const d = (link + 1) * b;
        H("bass", E.bass, e, link ? 0.34 : 0.42, { wet: 0.12, ...link && { fade: [d * 0.8, d + 0.3] } });
        E.pad.forEach((m, k) => {
          H("pad", m, e - 0.1, 0.1, { pan: (k - 0.5) * 0.5, wet: 0.5, fade: link ? [d * 0.8, d + 0.8] : [1.8, 3.6] });
          H("felt", m + 12, e + 0.05 + k * 0.055, link ? 0.15 : 0.2, {
            pan: -0.2 + k * 0.15,
            wet: 0.5,
            ...link && { fade: [d, d + 1] }
          });
        });
        if (E.sus && !link) {
          H("felt", E.sus[0], e + 0.16, 0.24, { pan: 0.1, wet: 0.5, fade: [2 * b - 0.1, 2 * b + 0.15] });
          H("felt", E.sus[1], e + 2 * b, 0.3, { pan: 0.1, wet: 0.55 });
          H("pad", E.sus[1], e + 2 * b - 0.1, 0.09, { pan: 0.2, wet: 0.5, fade: [1.4, 3] });
        }
        return { beat: b, total: link ? (s.beats + link) * b : length(s, laps) };
      }
      const live = /* @__PURE__ */ new Map();
      const nop = () => {
      };
      const MUTE = { s: { stop: nop }, g: { gain: { value: 0, setValueAtTime: nop, exponentialRampToValueAtTime: nop, setTargetAtTime: nop, cancelScheduledValues: nop } } };
      return { INST, endParts, partsOf, createRig, createAudio, beatOf, lap, passes, length, timeline };
    })();
    $m["letter.js"] = /* @__PURE__ */ (() => {
      const poly = (x, p) => {
        x.beginPath();
        for (let i = 0; i < p.length; i += 2) i ? x.lineTo(p[i], p[i + 1]) : x.moveTo(p[i], p[i + 1]);
        x.closePath();
        x.fill();
      };
      const STROKES = {
        a: [
          // 又、亻
          [4, 26, 50, 26, 50, 38, 4, 38],
          [36, 38, 50, 38, 18, 94, 4, 94],
          [5, 45, 19, 45, 47, 94, 33, 94],
          [136, 6, 150, 6, 128, 44.3, 128, 46, 113, 46],
          [128, 20, 140, 23, 140, 94, 128, 94]
        ],
        b: [
          // 寸、立
          [44, 26, 96, 26, 96, 38, 44, 38],
          [72, 6, 84, 6, 84, 94, 72, 94],
          [60, 82, 72, 82, 72, 94, 60, 94],
          [150, 26, 210, 26, 210, 38, 150, 38],
          [155, 45, 167, 45, 176, 76, 164, 76],
          [193, 45, 205, 45, 196, 76, 184, 76],
          [148, 82, 212, 82, 212, 94, 148, 94]
        ]
      };
      const YOU = { x: 59, y: 62, r: 8 };
      const ECHO = { x: 180, y: 11.5, r: 11.5, hole: 6.5 };
      const letteringWidth = (size) => size * 2.12;
      function lettering(x, X, Y, size, colA, colB, pieces = true) {
        x.save();
        x.translate(X, Y);
        x.scale(size / 100, size / 100);
        x.fillStyle = colA;
        for (const p of STROKES.a) poly(x, p);
        x.fillStyle = colB;
        for (const p of STROKES.b) poly(x, p);
        if (pieces) {
          x.fillStyle = colA;
          x.beginPath();
          x.arc(YOU.x, YOU.y, YOU.r, 0, Math.PI * 2);
          x.fill();
          x.strokeStyle = colB;
          x.lineWidth = ECHO.r - ECHO.hole;
          x.beginPath();
          x.arc(ECHO.x, ECHO.y, (ECHO.r + ECHO.hole) / 2, 0, Math.PI * 2);
          x.stroke();
        }
        x.restore();
      }
      const T = 18;
      const DIGITS = [
        [
          ["A", 30, 30, 21, 180, 360],
          ["A", 30, 70, 21, 0, 180],
          ["L", 9, 29.5, 9, 70.5],
          ["L", 51, 29.5, 51, 70.5]
        ],
        [
          ["L", 38, 0, 38, 100],
          ["S", 30, 0, 10, 34.6]
        ],
        [
          ["A", 30, 30, 21, 180, 400],
          ["L", 47.4, 42, 9.5, 87.2],
          ["L", 0, 91, 60, 91]
        ],
        [
          ["A", 29, 28.5, 19.5, 190, 450],
          ["A", 30, 70, 21, 270, 530]
        ],
        [
          ["L", 44, 0, 44, 100],
          ["L", 0, 72, 60, 72],
          ["S", 34, 0, 9, 66]
        ],
        [
          ["L", 9, 9, 55, 9],
          ["L", 18, 0, 18, 52],
          ["A", 29, 68.5, 22.5, 240, 520]
        ],
        [
          ["A", 30, 70, 21, 0, 360],
          ["S", 46.2, 0, 11.8, 59.5]
        ],
        [
          ["L", 0, 9, 60, 9],
          ["S", 50, 17, 24, 100]
        ],
        [
          ["A", 30, 27.5, 18.5, 0, 360],
          ["A", 30, 70, 21, 0, 360]
        ],
        [
          ["A", 30, 30, 21, 0, 360],
          ["S", 48.2, 40.5, 13.8, 100]
        ]
      ];
      const STEP = 68;
      const numeralWidth = (text, h) => (text.length * STEP - 8) * h / 100;
      function numeral(x, text, X, Y, h, col) {
        x.save();
        x.translate(X, Y);
        x.scale(h / 100, h / 100);
        x.fillStyle = x.strokeStyle = col;
        x.lineWidth = T;
        x.lineCap = "butt";
        for (const ch of text) {
          for (const [k, a, b, c, d, e] of DIGITS[+ch]) {
            if (k === "S") {
              const w = T * Math.hypot(c - a, d - b) / Math.abs(d - b) / 2;
              poly(x, [a - w, b, a + w, b, c + w, d, c - w, d]);
              continue;
            }
            x.beginPath();
            if (k === "L") {
              x.moveTo(a, b);
              x.lineTo(c, d);
            } else x.arc(a, b, c, d * Math.PI / 180, e * Math.PI / 180);
            x.stroke();
          }
          x.translate(STEP, 0);
        }
        x.restore();
      }
      return { YOU, ECHO, letteringWidth, lettering, numeralWidth, numeral };
    })();
    $m["poster.js"] = (() => {
      const document = $m["dom.js"].document;
      const Path2D = $m["plat.js"].Path;
      const { ADD } = $m["plat.js"];
      const { lettering, numeral, numeralWidth } = $m["letter.js"];
      const TAU = Math.PI * 2;
      const ink = (a, b = 0, c = 0) => "rgb(".concat(Math.round(a * 255), ",").concat(Math.round(b * 255), ",").concat(Math.round(c * 255), ")");
      const PAPER = "#000";
      function plate(w, h) {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const x = c.getContext("2d");
        x.fillStyle = PAPER;
        x.fillRect(0, 0, w, h);
        x.globalCompositeOperation = ADD;
        return [c, x];
      }
      const FIELDS = {
        paper: {
          f: [0, 0, 0],
          s: [
            [1, 0, 0],
            [0, 0.45, 0],
            [0, 0, 1]
          ],
          o: [1, 0.45, 0],
          key: "paper"
        },
        blue: {
          f: [0, 1, 0],
          s: [
            [1, 1, 0],
            [0, 0.5, 0],
            [0.4, 1, 0]
          ],
          o: [1, 1, 0],
          no: [0, 0, 0],
          cast: [0.75, 0, 0],
          side: [0.92, 0.92, 0, 0.5],
          line: [0, 0, 0],
          key: "b"
        },
        red: {
          f: [1, 0, 0],
          s: [
            [1, 1, 0],
            [0.5, 0, 0],
            [1, 0, 1]
          ],
          o: [1, 1, 0],
          no: [1, 1, 0],
          cast: [0, 0.72, 0],
          side: [0.92, 0.92, 0, 0.5],
          line: [0, 0, 0],
          key: "a"
        },
        dark: {
          f: [1, 1, 0],
          hole: [0, 1, 0],
          // 断着的桥透出来的底色。用深底的话，和旁边的踏板一个样
          s: [
            [1, 0, 0],
            [0, 1, 0],
            [0, 0, 1]
          ],
          o: [1, 1, 0],
          no: [1, 0, 0],
          cast: [0, 0, 0],
          side: [0.62, 0.3, 0, 0.8],
          line: [0, 0, 0],
          key: "ink"
        },
        yellow: {
          f: [0, 0, 1],
          s: [
            [1, 0, 0],
            [0, 1, 0],
            [0, 0, 0.5]
          ],
          o: [1, 1, 0],
          no: [0, 1, 1],
          cast: [0.25, 0.62, 0],
          side: [0.95, 0.95, 0, 0.5],
          line: [1, 1, 1],
          key: "c"
        },
        night: {
          f: [0, 0, 0],
          s: [
            [0.5, 0, 0],
            [0, 0.5, 0],
            [0, 0, 0]
          ],
          o: [0.5, 0.5, 0],
          no: [0, 0, 1],
          key: "paper"
        }
      };
      const disc = (p, a, b, r) => {
        p.moveTo(a + r, b);
        p.arc(a, b, r, 0, TAU);
      };
      const band = (p, a, b, r, w, s = 0, e = TAU) => {
        const R = r + w / 2;
        const q = r - w / 2;
        p.moveTo(a + R * Math.cos(s), b + R * Math.sin(s));
        p.arc(a, b, R, s, e);
        p.lineTo(a + q * Math.cos(e), b + q * Math.sin(e));
        p.arc(a, b, q, e, s, true);
        p.closePath();
      };
      const poly = (p, ...q) => {
        q.forEach(([a, b], i) => i ? p.lineTo(a, b) : p.moveTo(a, b));
        p.closePath();
      };
      const moon = (p, a, b, r, c, d, q) => {
        const D = Math.hypot(c - a, d - b);
        const t = Math.atan2(d - b, c - a);
        const u = Math.acos((D * D + r * r - q * q) / (2 * D * r));
        const v = Math.acos((D * D + q * q - r * r) / (2 * D * q));
        p.moveTo(a + r * Math.cos(t + u), b + r * Math.sin(t + u));
        p.arc(a, b, r, t + u, t - u + TAU);
        p.arc(c, d, q, t + Math.PI + v, t + Math.PI - v, true);
        p.closePath();
      };
      const arch = (p, a, b, r, w, leg) => {
        const R = r + w / 2;
        const q = r - w / 2;
        p.moveTo(a - R, b + leg);
        p.lineTo(a - R, b);
        p.arc(a, b, R, W, TAU);
        p.lineTo(a + R, b + leg);
        p.lineTo(a + q, b + leg);
        p.lineTo(a + q, b);
        p.arc(a, b, q, TAU, W, true);
        p.lineTo(a - q, b + leg);
        p.closePath();
      };
      const [E, S, W, N] = [0, TAU / 4, TAU / 2, TAU * 3 / 4];
      const ARCHES = [
        [34, 5],
        [50, 7.5],
        [71, 11],
        [99, 16]
      ];
      const TEMPLATES = {
        canon: [
          (n, a, b) => {
            disc(a, 0, 12, 48);
            for (let i = 1; i <= n; i++) band(b, 18 * i, 12 - 13 * i, 43.6, 8);
          },
          // 追圆：晚几拍就有几圈
          (n, a, b) => ARCHES.forEach(([r, w]) => {
            arch(a, 80, 53, r, w, 200);
            arch(b, 80 - 12 * n, 53, r, w, 200);
          })
          // 晚进：同一排拱门，晚几拍错开几格
        ],
        inv: [
          (n, a, b) => {
            poly(a, [-44, 0], [8, -47], [8, 0]);
            poly(b, [8, 0], [60, 0], [8, 47]);
          },
          // 对折
          (n, a, b) => {
            band(a, -14, 0, 20.5, 15, W, TAU);
            disc2(a, 42, 0, 13, E, W);
            band(b, 42, 0, 20.5, 15, E, W);
            disc2(b, -14, 0, 13, W, TAU);
          }
          // S 弯
        ],
        crab: [
          (n, a, b) => {
            for (let i = 0; i < n; i++) {
              band(a, 12.7, 2, 22 + 14 * i, 3 + 3 * i, S, N);
              band(b, 15.3, 2, 22 + 14 * i, 3 + 3 * (n - 1 - i), -S, S);
            }
          },
          // 合页：一小节几步就有几道
          (n, a, b) => {
            moon(a, 10, 2, 50, 28, -6, 44);
            band(b, 34, 6, 46, 2);
          }
          // 月食
        ],
        fugue: [
          (n, a, b, c) => {
            disc(a, -8, 20, 33.2);
            band(b, 12, 0, 52.5, 5);
            disc(c, 22, -12, 42);
          },
          // 三个圆
          (n, a, b, c) => {
            a.rect(-7, -23, 32, 130);
            b.rect(22, 1, 32, 130);
            c.rect(-36, -47, 32, 160);
          }
          // 三次进门
        ]
      };
      const spin = (q, [x, y]) => [[x, y], [-y, x], [-x, -y], [y, -x]][q];
      const ARROW = [[-62, -36], [4, -36], [4, -50], [50, -20], [4, 10], [4, -4], [-62, -4]];
      const TICK = [[-52, -46], [-26, -46], [6, 0], [-26, 46], [-52, 46], [-20, 0]];
      const slide = (pts, dx) => pts.map(([x, y]) => [x + dx, y]);
      const stairs = (p, n, side) => {
        const w = 100 / n;
        const h = 84 / n;
        const q = [[side * 50, 60]];
        for (let i = 0; i < n; i++) q.push([side * (50 - i * w), 42 - (i + 1) * h], [side * (50 - (i + 1) * w), 42 - (i + 1) * h]);
        poly(p, ...q, [-side * 50, 60]);
      };
      const wave = (p, x, y, r, w, n, up) => {
        for (let i = 0; i < n; i++) (i + up) % 2 ? band(p, x + 2 * r * i, y, r, w, W, TAU) : band(p, x + 2 * r * i, y, r, w, E, W);
      };
      Object.assign(TEMPLATES, {
        contra: [
          (n, a, b) => {
            poly(a, ...ARROW);
            poly(b, ...ARROW.map((q) => spin(2, q)));
          },
          // 两支箭，对着开
          (n, a, b) => {
            disc2(a, -15, 0, 44, W, TAU);
            disc2(b, 15, 0, 44, E, W);
          }
          // 切开的圆，各往一头
        ],
        turn: [
          (n, a, b) => {
            [0, 1, 2, 3].forEach((q) => {
              const [x, y] = spin(q, [27, 0]);
              const s = q * TAU / 4;
              disc2(q % 2 ? b : a, x, y, 27, s, s + W);
            });
          },
          // 风车：四片叶子，每片都是前一片转了四分之一圈
          (n, a, b) => {
            for (let i = 0; i < 3; i++) {
              band(a, 34, 34, 28 + 17 * i, 9, W, N);
              band(b, -34, 34, 28 + 17 * i, 9, N, TAU);
            }
          }
          // 两个拐弯
        ],
        slow: [
          (n, a, b) => {
            for (let i = 0; i < 6; i++) a.rect(-57 + 20 * i, -48, 10, 46);
            for (let i = 0; i < 3; i++) b.rect(-57 + 40 * i, 2, 20, 46);
          },
          // 上面六条，下面三条，一样长
          (n, a, b) => {
            for (let i = 0; i < 4; i++) disc(a, -45 + 30 * i, -25, 14);
            for (let i = 0; i < 2; i++) disc(b, -30 + 60 * i, 20, 29);
          }
          // 四个小的，两个大的
        ],
        quick: [
          (n, a, b) => {
            poly(a, ...slide(TICK, -14));
            poly(b, ...slide(TICK, 16));
            poly(b, ...slide(TICK, 46));
          },
          // 一个箭头追两个
          (n, a, b) => {
            stairs(a, 6, -1);
            stairs(b, 3, 1);
          }
          // 你一级一级，它两级两级
        ],
        ground: [
          (n, a, b) => {
            disc(a, 0, -22, 34);
            const r = 62 / n;
            for (let i = 0; i < n; i++) disc2(b, -62 + r * (2 * i + 1), 44, r, W, TAU);
            b.rect(-62, 44, 124, 9);
          },
          // 上头是你，底下一排拱，几步就几个
          (n, a, b) => {
            disc(a, 0, 0, 27);
            const t = TAU / n;
            for (let i = 0; i < n; i++) band(b, 0, 0, 45, 15, N + i * t + 0.09, N + (i + 1) * t - 0.09);
          }
          // 一圈几段，走完又从头
        ],
        rest: [
          (n, a, b) => {
            a.rect(-32, -36, 64, 34);
            b.rect(-64, 2, 128, 10);
          },
          // 一个大大的二分休止
          (n, a, b) => {
            for (let i = 0; i < 5; i++) if (i !== 2) a.rect(-57 + 25 * i, -46, 14, 60);
            for (let i = 0; i < 5; i++) if (i !== 2) b.rect(-49 + 25 * i, -14, 14, 60);
          }
          // 五拍里空了一拍
        ],
        beat: [
          (n, a, b) => {
            disc(a, 0, 0, 14.6);
            band(b, 0, 0, 27, 3);
            band(b, 0, 0, 37, 3);
            band(b, 0, 0, 52, 13);
          },
          // 弱、弱、强
          (n, a, b) => {
            poly(a, [-17, -52], [17, -52], [36, 48], [-36, 48]);
            poly(b, [-3, 34], [3, 34], [51, -42], [40, -49]);
            disc(b, 32, -21, 11);
          }
          // 节拍器
        ],
        glide: [
          (n, a, b) => {
            wave(a, -42, -18, 21, 14, 3, 1);
            wave(b, -42, 18, 21, 14, 3, 1);
          },
          // 两道波浪
          (n, a, b) => {
            poly(a, [-64, 26], [30, -52], [54, -52], [-40, 26]);
            poly(b, [-40, 52], [54, -26], [78, -26], [-16, 52]);
          }
          // 一路滑上去
        ],
        bow: [
          (n, a, b) => {
            poly(a, [-54, -36], [-38, -36], [-23, 16], [-8, -36], [8, -36], [-15, 46], [-31, 46]);
            poly(b, [-2, -30], [58, -30], [58, 46], [44, 46], [44, -6], [12, -6], [12, 46], [-2, 46]);
          },
          // 上弓和下弓
          (n, a, b) => {
            poly(a, [-62, -23], [60, -48], [60, 2]);
            poly(b, [62, 23], [-60, -2], [-60, 48]);
          }
          // 渐强、渐弱
        ],
        segno: [
          (n, a, b) => {
            band(a, -29, -20, 24, 10);
            disc(a, 29, 20, 12);
            disc(b, -29, -20, 12);
            band(b, 29, 20, 24, 10);
          },
          // 这里就是那里
          (n, a, b) => {
            for (const [p, s] of [[a, -1], [b, 1]]) {
              p.rect(s * 52 - 7, -46, 14, 92);
              p.rect(s * 36 - 2.5, -46, 5, 92);
              disc(p, s * 20, -14, 6.8);
              disc(p, s * 20, 14, 6.8);
            }
          }
          // 反复记号
        ],
        double: [
          (n, a, b) => {
            band(a, -20, -8, 34, 13);
            band(b, 20, 8, 34, 13);
          },
          // 两个套着的环
          (n, a, b) => {
            poly(a, [-58, -46], [-34, -46], [58, 46], [34, 46]);
            poly(b, [58, -46], [34, -46], [-58, 46], [-34, 46]);
          }
          // 你到它那头，它到你那头
        ]
      });
      Object.assign(TEMPLATES, { coda: TEMPLATES.canon, coda2: TEMPLATES.quick, coda3: TEMPLATES.fugue });
      const TRIO = (ch) => ch === "fugue" || ch === "coda3";
      function disc2(p, a, b, r, s, e) {
        p.moveTo(a + r * Math.cos(s), b + r * Math.sin(s));
        p.arc(a, b, r, s, e);
        p.closePath();
      }
      function art(x, { ch, alt = 0, n = 2, field = "paper", cx, cy, unit, aside = null }) {
        const F = FIELDS[field];
        const P = [new Path2D(), new Path2D(), new Path2D()];
        const three = TRIO(ch);
        TEMPLATES[ch][alt % 2](n, ...P);
        x.save();
        x.globalCompositeOperation = "source-over";
        x.translate(cx, cy);
        x.scale(unit, unit);
        if (aside && TEMPLATES[ch] === TEMPLATES.canon && alt % 2) x.translate(...aside);
        for (const i of three ? [2, 0, 1] : [0, 1]) {
          x.fillStyle = ink(...F.s[i]);
          P[i].on(x).fill();
        }
        P[0].on(x).clip();
        x.fillStyle = ink(...F.o);
        P[1].on(x).fill();
        x.restore();
      }
      function background(w, h, { field, night, plain = false, number, ...o }) {
        const [c, x] = plate(w, h);
        const key = night ? "night" : field;
        const F = FIELDS[key];
        x.globalCompositeOperation = "source-over";
        x.fillStyle = ink(...F.f);
        x.fillRect(0, 0, w, h);
        if (!plain) art(x, { ...o, field: key });
        if (number) numeral(x, number.text, number.x, number.y, number.h, ink(...F.no));
        return c;
      }
      const PICTURE = 88;
      const CENTRE = [50, 56];
      const WIDTH = [0.16, 0.09, 0.42];
      const GOAL = [0.26, 0.37, 0.47];
      const dirOf = [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0]
      ];
      function sheet(w, p, bare = false) {
        var _a, _b, _c, _d, _e;
        const { C, beats, look, skin } = p;
        const night = look.night;
        const V = C.start.length;
        const [c, x] = plate(w, Math.round(w * 1.4));
        x.scale(w / 100, w / 100);
        x.lineCap = "round";
        x.lineJoin = "round";
        const INK = [ink(1), ink(0, 1), ink(0, 0, 1)];
        const K = INK[1];
        const order = V > 2 ? [2, 0, 1] : [0, 1];
        const solid = () => {
          x.globalCompositeOperation = "source-over";
        };
        const add = () => {
          x.globalCompositeOperation = ADD;
        };
        art(x, {
          ch: p.l.ch,
          alt: p.alt,
          n: p.delay,
          field: night ? "night" : "paper",
          cx: CENTRE[0],
          cy: CENTRE[1],
          unit: 1
        });
        solid();
        x.fillStyle = PAPER;
        x.fillRect(0, PICTURE, 100, 60);
        const xs = C.cells.map((q) => q.x);
        const ys = C.cells.map((q) => q.y);
        const cw = Math.max(...xs) + 1;
        const ch = Math.max(...ys) + 1;
        const s = Math.min(64 / cw, 50 / ch, 14);
        const ox = CENTRE[0] - cw * s / 2;
        const oy = CENTRE[1] - ch * s / 2;
        const at = (i) => [ox + (C.cells[i].x + 0.5) * s, oy + (C.cells[i].y + 0.5) * s];
        for (const q of C.cells) x.fillRect(ox + q.x * s - 0.9, oy + q.y * s - 0.9, s + 1.8, s + 1.8);
        x.fillStyle = ink(0, night ? 0.2 : 0.1);
        for (const q of C.cells) x.fillRect(ox + q.x * s + 0.3, oy + q.y * s + 0.3, s - 0.6, s - 0.6);
        if ((_a = p.log) == null ? void 0 : _a.pause) {
          const [t, sec] = p.log.pause;
          const [X, Y] = at(((_c = (_b = beats[t]) == null ? void 0 : _b.before) != null ? _c : beats[0].before).pos[0]);
          const r = s * Math.min(0.62, 0.2 + 0.09 * Math.log2(sec));
          x.fillStyle = ink(0.34, night ? 0 : 0.1);
          x.beginPath();
          for (let i = 0; i <= 40; i++) {
            const a = i / 40 * TAU;
            const q = r * (1 + 0.13 * Math.sin(a * 3 + t) + 0.08 * Math.sin(a * 7 + sec));
            x.lineTo(X + q * Math.cos(a), Y + q * Math.sin(a));
          }
          x.fill();
        }
        add();
        for (const e of (_e = (_d = p.log) == null ? void 0 : _d.tried) != null ? _e : []) {
          const v = Math.floor(e / 1e4);
          const a = Math.floor(e % 1e4 / 100);
          const b = e % 100;
          if (v >= V || a >= C.n || b >= C.n) continue;
          x.strokeStyle = INK[skin[v]];
          x.lineWidth = s * 0.028;
          const o = (v - 0.5) * s * 0.34;
          x.beginPath();
          x.moveTo(at(a)[0] + o, at(a)[1] + o);
          x.lineTo(at(b)[0] + o, at(b)[1] + o);
          x.stroke();
        }
        for (const k of order) {
          const v = skin.indexOf(k);
          const wd = WIDTH[k] * s;
          const r = GOAL[k] * s;
          x.strokeStyle = x.fillStyle = INK[k];
          x.lineWidth = wd;
          x.beginPath();
          x.moveTo(...at(C.start[v]));
          for (const b of beats) {
            const a = b.act[v];
            for (const i of a.way.slice(1)) x.lineTo(...at(i));
            if (a.to !== a.way.at(-1)) x.moveTo(...at(a.to));
          }
          x.stroke();
          for (const b of beats) {
            const a = b.act[v];
            if (a.d < 0 || !a.bump) continue;
            const i = a.way.at(-1);
            const [X, Y] = at(i);
            const [dx, dy] = dirOf[a.d];
            const e = i === C.mark[v] ? Math.max(s * 0.36, r + s * 0.07) : s * 0.36;
            const h = wd / 2 + s * 0.11;
            x.lineWidth = wd;
            x.beginPath();
            x.moveTo(X, Y);
            x.lineTo(X + dx * (e - wd / 2), Y + dy * (e - wd / 2));
            x.stroke();
            x.lineCap = "butt";
            x.lineWidth = s * 0.08;
            x.beginPath();
            x.moveTo(X + dx * e - dy * h, Y + dy * e - dx * h);
            x.lineTo(X + dx * e + dy * h, Y + dy * e + dx * h);
            x.stroke();
            x.lineCap = "round";
          }
          piece(x, k, ...at(C.mark[v]), r, INK, s * 0.05);
        }
        notation(x, p, INK, K);
        numeral(x, String(p.no).padStart(2, "0"), 5, 5, p.no > 99 ? 18 : 22, ink(1, 1));
        solid();
        if (bare) return c;
        lettering(x, 5, 122.4, 7.4, INK[0], INK[1]);
        [ink(1), ink(0, 1), ink(1, 1), ...V > 2 ? [ink(0, 0, 1)] : []].reverse().forEach((q, i) => {
          x.fillStyle = q;
          x.fillRect(91.8 - i * 3.2, 126.6, 3.2, 3.2);
        });
        return c;
      }
      function piece(x, k, X, Y, r, INK, edge) {
        if (!k) {
          x.beginPath();
          x.arc(X, Y, r, 0, TAU);
          x.fill();
          return;
        }
        const h = r * (k === 1 ? 0.57 : 0.68);
        x.strokeStyle = INK[k];
        x.lineWidth = r - h;
        x.beginPath();
        x.arc(X, Y, (r + h) / 2, 0, TAU);
        x.stroke();
        if (k === 2) {
          x.strokeStyle = INK[1];
          x.lineWidth = edge;
          for (const q of [r, h]) {
            x.beginPath();
            x.arc(X, Y, q - edge / 2, 0, TAU);
            x.stroke();
          }
        }
      }
      function notation(x, { C, beats, score, skin, rows }, INK, K) {
        var _a;
        const T = beats.length;
        const V = C.start.length;
        const base = V === 2 ? [96, 113] : [94.5, 104.5, 115];
        const amp = V === 2 ? 7 : 4.6;
        const X = (t) => 7 + 86 * (t + 0.5) / T;
        const scale = Math.min(1, 86 / T / 5.2);
        const by = new Map(score.notes.map((q) => [q.beat * 9 + q.who, q]));
        const span = C.start.map((_, v) => {
          const m = score.notes.filter((q) => q.who === v).map((q) => q.midi);
          return [Math.min(...m), Math.max(...m)];
        });
        const Y = (q) => {
          const [lo, hi] = span[q.who];
          return base[rows[q.who]] - amp * ((q.midi - lo) / Math.max(1, hi - lo) - 0.5);
        };
        x.globalCompositeOperation = "source-over";
        x.strokeStyle = K;
        x.lineWidth = 0.5 * scale;
        for (const q of score.notes) {
          if (!q.who || q.src < 0) continue;
          const from = q.who === 2 && by.get((q.src + ((_a = C.voices[0].delay) != null ? _a : 0)) * 9 + 1) || by.get(q.src * 9);
          if (!from) continue;
          x.beginPath();
          x.moveTo(X(from.beat), Y(from));
          x.lineTo(X(q.beat), Y(q));
          x.stroke();
        }
        const size = (q) => [1.7, 2.4, 2.9][skin[q.who]] * scale;
        x.fillStyle = PAPER;
        for (const q of score.notes) {
          x.beginPath();
          x.arc(X(q.beat), Y(q), size(q) + 0.7 * scale, 0, TAU);
          x.fill();
        }
        for (const q of score.notes) {
          const k = skin[q.who];
          const r = size(q);
          const a = X(q.beat);
          const b = Y(q);
          x.fillStyle = x.strokeStyle = INK[k];
          if (q.bump) knock(x, a, b, dirOf[beats[q.beat].act[q.who].d], 1.9 * scale, k === 2 ? INK[1] : INK[k]);
          else piece(x, k, a, b, r, INK, 0.3 * scale);
        }
      }
      function knock(x, a, b, [dx, dy], z, color) {
        x.save();
        x.translate(a, b);
        x.rotate(Math.atan2(dy, dx));
        x.fillStyle = color;
        x.beginPath();
        x.moveTo(z * 0.45, 0);
        x.lineTo(-z * 0.75, -z * 0.78);
        x.lineTo(-z * 0.75, z * 0.78);
        x.closePath();
        x.fill();
        x.fillRect(z * 0.5, -z * 0.85, z * 0.34, z * 1.7);
        x.restore();
      }
      function caption(canvas, p) {
        const x = canvas.getContext("2d");
        const k = canvas.width / 100;
        const F = "sans-serif";
        const { css } = p.look;
        const left = 27 * k;
        x.fillStyle = css.b;
        x.textBaseline = "alphabetic";
        x.font = "bold ".concat(5.2 * k, "px ").concat(F);
        x.fillText(p.l.name, left, 127 * k);
        x.font = "".concat(2.9 * k, "px ").concat(F);
        x.fillText(p.text.what, left, 131.9 * k);
        let at = left;
        if (p.text.gift) {
          x.fillText(p.text.gift, at, 136.1 * k);
          at += x.measureText(p.text.gift).width + 2.6 * k;
        }
        if (!p.text.pause) return;
        x.fillText(p.text.pause, at + 3 * k, 136.1 * k, 92 * k - at);
        x.fillStyle = css.a;
        x.globalAlpha = 0.45;
        x.beginPath();
        x.arc(at + 1.2 * k, 135.1 * k, 1.2 * k, 0, TAU);
        x.fill();
        x.globalAlpha = 1;
      }
      const beatAt = (t, T) => (7 + 86 * (t + 0.5) / T) / 100;
      function coverSheet(w, no, done, three) {
        const [c, x] = plate(w, Math.round(w * 1.4));
        const h = no > 9 ? 64 : 102;
        const d = (1 - done) * 7.5;
        x.scale(w / 100, w / 100);
        const X = (100 - numeralWidth(String(no), h)) / 2;
        const put = (I, a, b) => numeral(x, String(no), X + a * d, (no > 9 ? 30 : 11) + b * d, h, I);
        put(ink(1), 0.62, -0.5);
        put(ink(0, 1), -0.62, 0.5);
        if (three) put(ink(0, 0, 1), -0.9, -0.75);
        return c;
      }
      function blankSheet(w, no, open) {
        const [c, x] = plate(w, Math.round(w * 1.4));
        x.scale(w / 100, w / 100);
        x.strokeStyle = ink(0, 0.62);
        x.lineWidth = Math.max(0.5, 110 / w);
        for (const [a, b] of [
          [4, 4],
          [96, 4],
          [4, 136],
          [96, 136]
        ]) {
          const u = a < 50 ? 5 : -5;
          const v = b < 70 ? 5 : -5;
          x.beginPath();
          x.moveTo(a + u, b);
          x.lineTo(a, b);
          x.lineTo(a, b + v);
          x.stroke();
        }
        if (open) numeral(x, String(no).padStart(2, "0"), 9, 9, no > 99 ? 25 : 30, ink(0, 1));
        return c;
      }
      return { ink, plate, FIELDS, TRIO, background, sheet, caption, beatAt, coverSheet, blankSheet };
    })();
    $m["solve.js"] = (() => {
      const { readIndex, memory, phase, pressed, travel } = $m["core.js"];
      function solve(C, S0, { maxDepth = 60, maxStates = 3e6 } = {}) {
        var _a, _b;
        const { voices, n } = C;
        const V = C.start.length;
        const pack = (p2) => p2.reduce((k, i) => k * n + i, 0);
        const goal = pack(C.mark);
        const first = pack(S0.pos);
        if (first === goal) return { len: 0, path: [], states: 1, ways: 1 };
        let t = S0.t;
        let mem = memory(C, t);
        const pos = [first];
        const tail = [mem.reduce((k, i) => k * 5 + (S0.ear[i] < 0 ? 4 : S0.ear[i]), 0)];
        const from = [-1];
        const move = [-1];
        const ways = [1];
        const idle = [0];
        const seen = /* @__PURE__ */ new Map();
        let layer = [0];
        const p = new Array(V);
        const q = new Array(V);
        const own = C.start.length === 2;
        const S = { t, pos: p };
        while (layer.length && t - S0.t < maxDepth) {
          const next = [];
          const hits = [];
          const fresh = /* @__PURE__ */ new Set();
          const keep = memory(C, t + 1);
          const copy = keep.map((i) => mem.indexOf(i));
          const reads = voices.map((f) => f.kind === "tape" ? -1 : mem.indexOf(readIndex(f, t)));
          const digit = new Array(mem.length);
          const size = 5 ** keep.length;
          const [ph] = phase(C, t + 1);
          S.t = t;
          for (const node of layer) {
            let k = pos[node];
            for (let v = V - 1; v >= 0; v--) {
              p[v] = k % n;
              k = (k - p[v]) / n;
            }
            k = tail[node];
            for (let i = mem.length - 1; i >= 0; i--) {
              digit[i] = k % 5;
              k = (k - digit[i]) / 5;
            }
            const press = pressed(C, p);
            let cross = false;
            const walk = (v, d, stride) => {
              const way = d < 0 ? 0 : travel(C, p[v], d, stride, S, press);
              if (!way || way.length < 2) return p[v];
              const end = way[way.length - 1];
              if (C.swap[end]) cross = true;
              return C.segno[end] >= 0 ? C.segno[end] : end;
            };
            for (let v = 1; v < V; v++) {
              const f = voices[v - 1];
              const d = f.kind === "tape" ? (_a = f.keys[t]) != null ? _a : 4 : reads[v - 1] < 0 ? 4 : digit[reads[v - 1]];
              q[v] = walk(v, d === 4 ? -1 : f.map[d], (_b = f.stride) != null ? _b : 1);
            }
            const crossed = cross;
            const quiet = C.hush[p[0]];
            for (let u = 0; u < 4; u++) {
              cross = crossed;
              q[0] = walk(0, u, C.stride);
              let at = q[0];
              if (own && cross) at = q[1] * n + q[0];
              else for (let v = 1; v < V; v++) at = at * n + q[v];
              let h = 0;
              for (const i of copy) h = h * 5 + (i >= 0 ? digit[i] : quiet ? 4 : u);
              const id = (ph * n ** V + at) * size + h;
              const old = seen.get(id);
              const still = idle[node] + (at === pos[node] ? 1 : 0);
              if (old !== void 0) {
                if (!fresh.has(old)) continue;
                ways[old] += ways[node];
                if (still < idle[old]) {
                  idle[old] = still;
                  from[old] = node;
                  move[old] = u;
                }
                continue;
              }
              const me = pos.length;
              pos.push(at);
              tail.push(h);
              from.push(node);
              move.push(u);
              ways.push(ways[node]);
              idle.push(still);
              seen.set(id, me);
              fresh.add(me);
              next.push(me);
              if (at === goal) hits.push(me);
            }
          }
          t++;
          mem = keep;
          layer = next;
          if (hits.length) {
            const path = [];
            const best = hits.reduce((a, b) => idle[b] < idle[a] ? b : a);
            for (let i = best; from[i] >= 0; i = from[i]) path.push(move[i]);
            return { len: t - S0.t, path: path.reverse(), states: pos.length, ways: hits.reduce((s, i) => s + ways[i], 0) };
          }
          if (pos.length > maxStates) return { len: -1, states: pos.length, over: true };
        }
        return { len: -1, states: pos.length, over: layer.length > 0 };
      }
      return { solve };
    })();
    $m["guide.js"] = (() => {
      const { initial, step, won, pressed, heard, open, key } = $m["core.js"];
      const { solve } = $m["solve.js"];
      function ahead(C, S) {
        const at = S.pos[1];
        const d = heard(C.voices[0], S.t, S.ear);
        if (d < 0) return at;
        const to = C.next[d][at];
        return open(C, to, S) ? to : at;
      }
      const GUIDED = ["c1", "c2", "c3"];
      function walk(C, S, from, there, on = []) {
        const press = pressed(C, S.pos);
        const came = /* @__PURE__ */ new Map([[from, null]]);
        for (const i of came.keys())
          C.next.forEach((f, d) => {
            const to = f[i];
            if (to >= 0 && !came.has(to) && open(C, to, { t: S.t, pos: on }, press)) came.set(to, [i, d]);
          });
        const way = [];
        for (let q = came.get([...came.keys()].find(there)); q; q = came.get(q[0])) way.unshift(q);
        return way;
      }
      const route = (C, S) => walk(C, S, ahead(C, S), (i) => i === C.mark[1]);
      function arrows(id, C, S) {
        const way = route(C, S).map((q) => [...q, 1]);
        if (way.length) return way;
        const mine = (there) => walk(C, S, S.pos[0], there, S.pos).map((q) => [...q, 0]);
        if (ahead(C, S) === C.mark[1]) return mine((i) => i === C.mark[0]).slice(0, -1);
        return id === "c3" ? mine((i) => C.pedal[i]) : [];
      }
      const KEYS = "↑→↓←";
      function stray(C, S, before) {
        if (!before) return "";
        const did = "你按了 ".concat(KEYS[S.hist.at(-1)]);
        if (ahead(C, before) === C.mark[1])
          return ahead(C, S) === C.mark[1] ? "" : "".concat(did, "，回声也会照着走，就离开靶子了。先退一步。");
        const [want] = route(C, before);
        if (!want || S.hist.at(-1) === want[1] || route(C, S).length <= route(C, before).length) return "";
        return "回声要的是 ".concat(KEYS[want[1]], "，").concat(did, "，它也会照着走。先退一步。");
      }
      const BOTH = "让你们俩同时站上自己的靶子。";
      const HOME = "你也回靶子：照方框里的箭头按。";
      const OWN = {
        c1: (C, S, me) => me ? "你到了，回声还没到。照方框里的箭头再按一下，送它过去。" : BOTH,
        c2: (C, S, me) => me ? "你已经在靶子上了，先送回声：照方框里的箭头，一个个按完再回来。" : "照方框里的箭头，一个个按完，再回你自己的靶子。",
        c3: (C, S, me, was) => {
          const [p, q] = S.pos;
          const fetch = arrows("c3", C, S).length ? "先去踩住踏板，桥就通了：照方框里的箭头按。" : "桥断了，你被关在这边了。退几步再来。";
          if (q === C.start[1]) {
            if (C.pedal[p]) return "桥通了。踩着别走，照方框里的箭头按，它就从桥上过来。";
            if (C.pedal[was[0]]) return "你一走，桥就断了。照方框里的箭头按，回去踩着别走。";
            if (!route(C, S).length) return fetch;
          }
          if (C.bridge[q] && ahead(C, S) === C.mark[1] && C.pedal[p])
            return "它上桥了，桥就不会断。你可以走了：照方框里的箭头按。";
          if (route(C, S).length) return "照方框里的箭头按，把回声送上靶子。";
          return ahead(C, S) === C.mark[1] ? "回声下一拍就到靶子了。".concat(HOME) : fetch;
        }
      };
      function guide(id, C, S, before = null) {
        var _a;
        const [p, q] = S.pos;
        const [me, it] = S.pos.map((c, v) => c === C.mark[v]);
        const next = ahead(C, S);
        const oops = stray(C, S, before);
        if (oops) return oops;
        if (S.t && it && !me) {
          if (next !== q) return "回声到了，可它下一拍还会照圈里的箭头走开。";
          return arrows(id, C, S).length ? "回声到了，不会走开。".concat(HOME) : "回声到了，它前面没路，不会走开。就差你。";
        }
        if (next !== q && next === C.mark[1]) {
          if (me) return "回声下一拍就到。你撞一下墙，原地等它。";
          if (C.next.some((f) => f[p] === C.mark[0])) return "回声下一拍就到靶子了。你往哪走，能和它同时到？";
        }
        return OWN[id](C, S, me, (_a = before == null ? void 0 : before.pos) != null ? _a : C.start);
      }
      const fits = (l, C, S, left) => left > 2 && !(l.id === "c3" && S.pos[1] !== C.start[1]);
      const TIPS = {
        knock: "你撞的墙，就是回声走的路。",
        both: "你撞的那一下，回声也学了，只是它那边也没路。",
        late: "桥等大家走完这一拍才变，下一拍就能过。",
        bump: "撞墙也算一拍，回声照样会学。",
        wall: "没路的方向也能按：你不动，回声照样走。",
        stay: "桥上有人就不会断，你也能上。"
      };
      const spot = (C, S, bump) => "".concat(key(C, S)).concat(bump ? " 撞" : "");
      const known = /* @__PURE__ */ new Map();
      function lines(L, C) {
        if (known.has(L)) return known.get(L);
        const m = /* @__PURE__ */ new Map();
        for (const [list, line] of Object.entries({ ...L.say, ...L.astray }))
          for (const keys of list.split(" ")) {
            let S = initial(C);
            let bump = false;
            for (const c of keys) {
              const r = step(C, S, "URDL".indexOf(c));
              S = r.S;
              bump = r.act[0].bump;
            }
            m.set(spot(C, S, bump), line);
          }
        known.set(L, m);
        return m;
      }
      const AGAIN = "again";
      function lesson(L, C, S, bump) {
        var _a, _b, _c;
        const m = lines(L, C);
        const line = (_a = m.get(spot(C, S, bump))) != null ? _a : L.lost;
        if (Array.isArray(line)) return line;
        const left = (q) => won(C, q) ? 0 : solve(C, q).len;
        const now = left(S);
        if (now < 0) return [L.stuck, AGAIN];
        const good = [0, 1, 2, 3].map((u) => ({ u, ...step(C, S, u) })).filter((r) => left(r.S) === now - 1);
        const best = (_c = (_b = good.find((r) => Array.isArray(m.get(spot(C, r.S, r.act[0].bump))))) != null ? _b : good.find((r) => !r.act[0].bump)) != null ? _c : good[0];
        return [line, best.u];
      }
      return { GUIDED, route, arrows, stray, guide, fits, TIPS, AGAIN, lesson };
    })();
    $m["looks.js"] = (() => {
      const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
      const over = (a, b) => "#" + [1, 3, 5].map(
        (i) => Math.round(parseInt(a.slice(i, i + 2), 16) * parseInt(b.slice(i, i + 2), 16) / 255).toString(16).padStart(2, "0")
      ).join("");
      const printed = ({ paper, a, b, c, night: night2 }) => {
        const on = (q) => night2 ? q : over(q, paper);
        return { paper, a: on(a), b: on(b), c: on(c), ink: night2 ? c : on(over(a, b)) };
      };
      const look = (o) => ({
        dot: 5.2,
        ...o,
        css: printed(o),
        paper: hex(o.paper),
        inks: [hex(o.a), hex(o.b), hex(o.c)]
      });
      const LOOKS = {
        canon: look({
          paper: "#f4f7f9",
          a: "#ff4655",
          b: "#1b45d6",
          c: "#ffd21f",
          cast: [0, 0.46, 0],
          castTop: [0, 0.52, 0]
        }),
        inv: look({ paper: "#e9e4ff", a: "#ff5b1a", b: "#00666b", c: "#ffd21f", cast: [0, 0.46, 0], castTop: [0, 0.52, 0] }),
        crab: look({
          paper: "#14121c",
          a: "#ff4f78",
          b: "#12a0b4",
          c: "#eceef2",
          night: true,
          cast: [0, 0, 0],
          castTop: [0.18, 0.5, 0]
        }),
        fugue: look({
          paper: "#ffffff",
          a: "#ff2d80",
          b: "#0c4cf0",
          c: "#ffe000",
          three: true,
          // 三块彩墨都用上
          cast: [0.1, 0.46, 0],
          castTop: [0.05, 0.5, 0]
        })
      };
      const day = (paper, a, b, c = "#ffd21f") => look({ paper, a, b, c, cast: [0, 0.46, 0], castTop: [0, 0.52, 0] });
      const night = (paper, a, b, c) => look({ paper, a, b, c, night: true, cast: [0, 0, 0], castTop: [0.18, 0.5, 0] });
      Object.assign(LOOKS, {
        contra: day("#dff3e6", "#d9480f", "#23308c"),
        turn: day("#fff1cf", "#ee4a12", "#4a2aa8"),
        slow: day("#dfeaf2", "#e64a2e", "#1c4378"),
        quick: day("#ffe1e8", "#ef2a2f", "#0a4fa3"),
        ground: night("#11211d", "#ff7a45", "#2aa893", "#f1ede2"),
        rest: day("#eae8e1", "#e8481f", "#2f4680"),
        beat: day("#fde6c8", "#d1005a", "#00627a"),
        glide: day("#d9f3f7", "#ef3a7d", "#37309f"),
        bow: day("#f4ead6", "#d63c12", "#1f4a80"),
        segno: night("#1b1230", "#ff6b92", "#4f9dff", "#efeaff"),
        double: day("#ffe04a", "#df0f4c", "#0b3bc4", "#ffffff")
      });
      LOOKS.coda = LOOKS.canon;
      LOOKS.coda2 = LOOKS.quick;
      LOOKS.coda3 = { ...LOOKS.canon, three: true };
      return { LOOKS };
    })();
    $m["store.js"] = (() => {
      const localStorage = $m["plat.js"].disk;
      const KEY = "duiwei.v1";
      const fresh = () => ({
        v: 1,
        era: 0,
        // 清空过几次
        solved: {},
        seen: {},
        last: null,
        now: null,
        opts: { music: 0.8, fx: 0.8, arrows: true, clear: false, move: "auto", all: false, buzz: true }
        // move：动画 auto 跟着系统，less 少点，full 全放
      });
      const pack = (path) => path.map((u) => "URDL"[u]).join("");
      const unpack = (s) => [...s].map((c) => "URDL".indexOf(c)).filter((u) => u >= 0);
      const plain = (x) => x && typeof x === "object" && !Array.isArray(x) ? x : {};
      const text = (x) => typeof x === "string" ? x : null;
      function mend(d) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
        const f = fresh();
        f.era = Number.isInteger(d.era) ? d.era : 0;
        for (const [id, r] of Object.entries(plain(d.solved))) {
          const p = text(r == null ? void 0 : r.p);
          if (!p || unpack(p).length !== p.length) continue;
          const tape = (_a = r.l) == null ? void 0 : _a.tape;
          const think = (_c = (_b = r.l) == null ? void 0 : _b.pause) != null ? _c : null;
          const whole = Array.isArray((_d = r.l) == null ? void 0 : _d.tried) && r.l.tried.every((e) => Number.isInteger(e) && e >= 0) && (!think || Array.isArray(think) && think.length === 2 && think.every((q) => Number.isInteger(q) && q >= 0)) && (!tape || Array.isArray(tape) && tape.every((u) => [0, 1, 2, 3].includes(u)));
          f.solved[id] = { n: p.length, p, a: (_e = text(r.a)) != null ? _e : p, l: whole ? r.l : null };
        }
        for (const k in f.opts)
          if (typeof ((_f = d.opts) == null ? void 0 : _f[k]) === typeof f.opts[k] && d.opts[k] >= 0 && d.opts[k] <= 1) f.opts[k] = d.opts[k];
        if (["less", "full"].includes((_g = d.opts) == null ? void 0 : _g.move)) f.opts.move = d.opts.move;
        else if (((_h = d.opts) == null ? void 0 : _h.calm) === true) f.opts.move = "less";
        f.seen = plain(d.seen);
        f.last = text(d.last);
        if (text((_i = d.now) == null ? void 0 : _i.id) && text((_j = d.now) == null ? void 0 : _j.p)) f.now = { id: d.now.id, p: d.now.p };
        return f;
      }
      const read = () => {
        const d = JSON.parse(localStorage.getItem(KEY));
        return (d == null ? void 0 : d.v) === 1 ? mend(d) : null;
      };
      function merge() {
        var _a;
        let d = null;
        try {
          d = read();
        } catch (e) {
        }
        if (!d || d.era < store.data.era) return;
        if (d.era > store.data.era) {
          store.data = d;
          return;
        }
        for (const [id, r] of Object.entries(d.solved)) if (!(((_a = store.data.solved[id]) == null ? void 0 : _a.n) <= r.n)) store.data.solved[id] = r;
        store.data.seen = { ...d.seen, ...store.data.seen };
        if (!ok) return;
        const was = JSON.stringify(store.data.opts);
        store.data.opts = d.opts;
        if (JSON.stringify(d.opts) !== was) store.heed();
      }
      let ok = true;
      const store = {
        data: fresh(),
        get persistent() {
          return ok;
        },
        heed() {
        },
        // 另一页改了设置，这一页跟着变：音量、画面。app.js 来填
        load() {
          var _a;
          try {
            store.data = (_a = read()) != null ? _a : store.data;
          } catch (e) {
            ok = e instanceof SyntaxError;
          }
          return store.data;
        },
        save(over = false) {
          if (!over) merge();
          try {
            localStorage.setItem(KEY, JSON.stringify(store.data));
            ok = true;
          } catch (e) {
            ok = false;
          }
        },
        // 改一项设置。先跟上另一页改过的，再写自己这一项
        set(k, v) {
          merge();
          store.data.opts[k] = v;
          store.save(true);
        },
        // 留两条解：p = 最短的一条（步数相同留最新的），a = 第一次解出来的那条，终曲要用。l = p 那一局的痕迹，印在海报上
        solve(id, path, log = null) {
          var _a;
          merge();
          const old = store.data.solved[id];
          const p = pack(path);
          store.data.solved[id] = old && old.n < p.length ? old : { n: p.length, p, a: (_a = old == null ? void 0 : old.a) != null ? _a : p, l: log };
          store.data.now = null;
          store.save();
        },
        // 走到一半也存着，关掉网页再回来还在原地
        keep(id, path) {
          store.data.now = path.length ? { id, p: pack(path) } : null;
          store.save();
        },
        half: (id) => {
          var _a;
          return ((_a = store.data.now) == null ? void 0 : _a.id) === id ? unpack(store.data.now.p) : [];
        },
        log: (id) => {
          var _a, _b;
          return (_b = (_a = store.data.solved[id]) == null ? void 0 : _a.l) != null ? _b : null;
        },
        path: (id) => store.data.solved[id] ? unpack(store.data.solved[id].p) : null,
        firstPath: (id) => {
          var _a;
          return store.data.solved[id] ? unpack((_a = store.data.solved[id].a) != null ? _a : store.data.solved[id].p) : null;
        },
        reset() {
          merge();
          const { opts, era } = store.data;
          store.data = { ...fresh(), opts, era: era + 1 };
          store.save(true);
        }
      };
      return { store };
    })();
    $m["hand.js"] = (() => {
      const { fire, listenTouch, now } = $m["plat.js"];
      const { document, press, gliding } = $m["dom.js"];
      const { hit } = $m["box.js"];
      const SLOP = 12;
      const SWIPE = 24;
      const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
      const on = /* @__PURE__ */ new Map();
      const deaf = { now: false };
      const climb = (n, f) => {
        for (let q = n; q; q = q.up) if (f(q)) return q;
        return null;
      };
      const button = (n) => climb(n, (q) => q.tag === "button" || q.tag === "label" || q.tag === "input" || !!q.onclick);
      const long = (n) => climb(n, (q) => {
        var _a;
        return ((_a = q.s) == null ? void 0 : _a.sc) && q.full > q.h + 0.5;
      });
      const sink = (q, down2) => {
        if (!q.b || q.b.down === down2) return;
        q.b.down = down2;
        q.b.stain();
      };
      const turn = (n, y) => {
        const to = clamp(y, 0, Math.max(0, n.full - n.h));
        if (to === n.sc) return false;
        n.sc = to;
        n.emit("scroll");
        return true;
      };
      function pull(n, x) {
        var _a;
        const { left, width } = n.getBoundingClientRect();
        const [lo, hi, step] = ["min", "max", "step"].map((k) => +n.attr[k]);
        const v = clamp(lo + (x - left - 10) / (width - 20) * (hi - lo), lo, hi);
        const to = String(+(Math.round(v / step) * step).toFixed(2));
        if (to === String(n.value)) return;
        n.value = to;
        (_a = n.oninput) == null ? void 0 : _a.call(n, { target: n });
      }
      const board = (type, t) => fire("board " + type, { pointerId: t.id, pointerType: "touch", clientX: t.x, clientY: t.y, button: 0 });
      function down(t) {
        var _a, _b, _c;
        if (deaf.now) return;
        fire("pointerdown", { pointerType: "touch" });
        const n = hit(t.x, t.y);
        if (!n || n.id === "board") return void board("pointerdown", t);
        if (n.poke) return void n.poke(t.x, t.y);
        const q = { n, b: button(n), host: long(n), x: t.x, y: t.y, far: false, stop: false, past: [] };
        on.set(t.id, q);
        if (q.host && gliding.has(q.host)) {
          q.stop = Math.abs((_b = (_a = q.host.slide) == null ? void 0 : _a.v) != null ? _b : 1) > 0.05;
          q.host.slide = null;
          gliding.delete(q.host);
        }
        if (((_c = q.b) == null ? void 0 : _c.tag) === "input" && q.b.type === "range") {
          q.slider = q.b;
          pull(q.slider, t.x);
        } else if (!q.stop) sink(q, true);
      }
      function move(t) {
        const q = on.get(t.id);
        if (!q) return void (deaf.now || board("pointermove", t));
        if (q.slider) return void pull(q.slider, t.x);
        const far = Math.hypot(t.x - q.x, t.y - q.y);
        if (!q.far && far > SLOP) {
          q.far = true;
          sink(q, false);
          if (q.host) q.from = { y: t.y, sc: q.host.sc };
        }
        if (!q.far) return;
        if (q.host) {
          turn(q.host, q.from.sc + q.from.y - t.y);
          q.past.push([t.at, t.y]);
        } else if (far > SWIPE && !document.getElementById("board").still && !document.getElementById("play").hidden) {
          on.delete(t.id);
          board("pointerdown", { id: t.id, x: q.x, y: q.y });
          board("pointermove", t);
        }
      }
      function pace(past, real) {
        const [t1, y1] = past[past.length - 1];
        const since = t1 - 100;
        const i = past.findIndex(([at]) => at >= since);
        const [tb, yb] = past[i];
        const near = (yb - y1) / Math.max(16, t1 - tb);
        if (!i) return near;
        const [ta, ya] = past[i - 1];
        const even = (ya + (yb - ya) * (since - ta) / (tb - ta) - y1) / 100;
        return real && Math.abs(near) > Math.abs(even) ? near : even;
      }
      function up(t, lost) {
        const q = on.get(t.id);
        if (!q) deaf.now || board(lost ? "pointercancel" : "pointerup", t);
        else {
          on.delete(t.id);
          sink(q, false);
          if (q.far && q.host && !lost) {
            const v = clamp(pace([...q.past, [t.at, t.y]], t.real), -4, 4);
            if (Math.abs(v) > 0.1) {
              q.host.slide = { v, at: now() };
              gliding.add(q.host);
            }
          }
          const there = hit(q.x, q.y);
          if (!lost && !q.far && !q.slider && !q.stop && (q.b ? button(there) === q.b : there === q.n)) press(q.n, 1);
        }
        fire("pointerup", { pointerType: "touch" });
      }
      function letAllGo() {
        for (const q of on.values()) sink(q, false);
        on.clear();
      }
      function coast() {
        const t = now();
        for (const n of gliding) {
          const q = n.slide;
          if (!q) {
            gliding.delete(n);
            continue;
          }
          if (q.ms) {
            const k = Math.min(1, (t - q.at) / q.ms);
            turn(n, q.from + (q.to - q.from) * (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2));
            if (k >= 1) n.slide = null, gliding.delete(n);
            continue;
          }
          const dt = Math.min(64, t - q.at);
          if (dt < 1) continue;
          q.at = t;
          const go = q.v * dt;
          q.v *= Math.exp(-dt / 325);
          if (!turn(n, n.sc + go) || Math.abs(q.v) < 0.02) n.slide = null, gliding.delete(n);
        }
      }
      const listen = (guard) => listenTouch({ down: guard(down), move: guard(move), up: guard(up) });
      return { deaf, letAllGo, coast, listen };
    })();
    $m["leaf.js"] = /* @__PURE__ */ (() => {
      const TREE = [["div", { "id": "board", "role": "application", "tabindex": "0", "aria-label": "棋盘" }], ["main", { "id": "play", "class": "screen", "hidden": "" }, ["div", { "class": "tags", "id": "tags", "aria-hidden": "true" }], ["header", { "class": "slug", "id": "slug" }, ["h1", { "class": "nm" }, ["span", { "class": "sr", "id": "p-no" }], ["span", { "id": "p-name" }]], ["p", { "class": "rule", "id": "p-rule" }], ["p", { "class": "rule", "id": "p-sign" }]], ["p", { "class": "note", "id": "p-note", "role": "status" }], ["button", { "id": "b-dead", "class": "dead", "type": "button", "hidden": "" }], ["aside", { "class": "hint", "id": "hint", "hidden": "", "aria-live": "polite" }, ["p", { "id": "hint-text" }], ["div", { "class": "row", "id": "hint-row" }]]], ["div", { "class": "band", "id": "band", "hidden": "" }, ["canvas", { "id": "strip", "aria-hidden": "true" }], ["div", { "class": "lesson", "id": "lesson", "hidden": "" }, ["p", { "id": "x-text", "role": "status" }], ["p", { "id": "x-do" }], ["button", { "id": "x-next", "type": "button", "class": "big", "hidden": "" }]], ["div", { "class": "desk", "id": "desk" }, ["p", { "class": "count", "id": "p-count" }], ["nav", { "class": "tools", "aria-label": "操作" }, ["button", { "id": "b-undo", "type": "button" }, ["span", {}, "退一步"]], ["button", { "id": "b-restart", "type": "button" }, ["span", {}, "从头来"]], ["button", { "id": "b-hint", "type": "button" }, ["span", {}, "提示"]], ["button", { "id": "b-skip", "type": "button" }, "跳过练习"], ["button", { "id": "b-menu", "type": "button" }, ["span", {}, "菜单"]]]], ["button", { "id": "b-next", "type": "button", "class": "big", "hidden": "" }], ["button", { "id": "s-stop", "type": "button", "class": "big", "hidden": "" }, "回海报墙"]], ["section", { "id": "title", "class": "screen", "hidden": "", "aria-label": "标题" }, ["h1", { "class": "sr" }, "对位"], ["div", { "class": "tags", "id": "t-who", "aria-hidden": "true", "hidden": "" }, ["span", { "class": "who", "hidden": "" }, "你"], ["span", { "class": "who", "hidden": "" }, "回声"]], ["div", { "class": "under" }, ["p", { "class": "tag" }, "一个人的二重奏"], ["p", { "class": "lead", "id": "t-lead" }, ["span", {}, ["u", {}, "你"], "走一步，", ["u", { "class": "it" }, "回声"], "慢一拍，也走一步。"], ["span", {}, "想办法让你们俩同时站上自己的靶子。"]], ["div", { "class": "row" }, ["button", { "id": "t-go", "type": "button", "class": "big" }], ["button", { "id": "t-help", "type": "button" }, "怎么玩"], ["button", { "id": "t-wall", "type": "button" }, "海报墙"], ["button", { "id": "t-set", "type": "button" }, "设置"]]], ["p", { "class": "foot" }, ["span", { "id": "t-foot" }], ["span", { "id": "t-still", "hidden": "" }, "系统关了动画，这里也少放。", ["button", { "id": "t-lively", "type": "button" }, "全放出来"]]]], ["section", { "id": "card", "class": "screen", "hidden": "", "aria-live": "polite" }, ["div", { "class": "words" }, ["p", { "id": "c-name" }], ["p", { "id": "c-line" }], ["p", { "id": "c-tile", "aria-hidden": "true" }]], ["p", { "class": "foot", "id": "c-foot" }]], ["section", { "id": "win", "class": "screen", "hidden": "", "aria-label": "过关" }, ["div", { "class": "sheet" }, ["div", { "id": "w-sheet" }], ["i", { "id": "w-head", "hidden": "" }]], ["div", { "class": "side" }, ["h2", { "id": "w-name" }], ["p", { "id": "w-stat" }], ["div", { "class": "col" }, ["button", { "id": "w-next", "type": "button", "class": "big" }, "下一关"], ["button", { "id": "w-extra", "type": "button", "hidden": "" }], ["button", { "id": "w-wall", "type": "button", "hidden": "" }, "回海报墙"], ["button", { "id": "w-play", "type": "button" }, "再听一遍"], ["button", { "id": "w-save", "type": "button" }, "存成图片"], ["button", { "id": "w-wav", "type": "button", "hidden": "" }, "存成音频"], ["button", { "id": "w-again", "type": "button" }, "重玩这关"]]]], ["section", { "id": "suite", "class": "screen", "hidden": "", "aria-label": "整首曲子" }, ["div", { "class": "hang", "id": "s-hang" }], ["div", { "class": "coda", "id": "s-coda", "hidden": "" }, ["p", { "id": "s-text" }], ["div", { "class": "row" }, ["button", { "id": "s-next", "type": "button", "class": "big", "hidden": "" }], ["button", { "id": "s-title", "type": "button" }, "回标题"], ["button", { "id": "s-again", "type": "button" }, "再听一遍"], ["button", { "id": "s-save", "type": "button" }, "存成图片"], ["button", { "id": "s-wav", "type": "button", "hidden": "" }, "存成音频"]]]], ["section", { "id": "wall", "class": "screen", "hidden": "", "aria-label": "海报墙" }, ["header", {}, ["h2", {}, "海报墙"], ["p", { "id": "l-sum" }], ["button", { "id": "l-back", "type": "button" }, "返回"], ["nav", { "id": "l-vols", "aria-label": "跳到哪一卷" }], ["p", { "id": "l-key" }, "有", ["i", { "class": "best" }], "的，走到最短了"]], ["div", { "id": "l-grid" }]], ["div", { "id": "menu", "class": "modal", "hidden": "", "role": "dialog", "aria-modal": "true", "aria-label": "设置" }, ["form", {}, ["h2", { "id": "m-head" }, "设置"], ["p", { "id": "m-lost", "hidden": "" }, "这个浏览器不让网页存东西，关掉以后进度就没了。"], ["label", {}, "音乐", ["input", { "type": "range", "id": "o-music", "min": "0", "max": "1", "step": ".05" }]], ["label", {}, "音效", ["input", { "type": "range", "id": "o-fx", "min": "0", "max": "1", "step": ".05" }]], ["label", { "class": "chk" }, ["input", { "type": "checkbox", "id": "o-arrows" }], "在棋盘上标出回声的下一步"], ["label", { "class": "chk" }, ["input", { "type": "checkbox", "id": "o-clear" }], "看清楚点：颜色对齐，去掉网点和底图"], ["label", { "class": "chk" }, ["input", { "type": "checkbox", "id": "o-calm" }], "少点动画"], ["label", { "class": "chk", "id": "m-buzz", "hidden": "" }, ["input", { "type": "checkbox", "id": "o-buzz" }], "每走一步，手机轻轻振一下"], ["label", { "class": "chk" }, ["input", { "type": "checkbox", "id": "o-all" }], "打开全部关卡"], ["div", { "class": "row" }, ["button", { "type": "button", "id": "m-close", "class": "big" }, "继续"], ["button", { "type": "button", "id": "m-help" }, "怎么玩"], ["button", { "type": "button", "id": "m-wall" }, "海报墙"], ["button", { "type": "button", "id": "m-title" }, "回标题"], ["claude-share", { "hidden": "" }, ["button", { "type": "button", "id": "m-share" }, "分享"]]], ["button", { "type": "button", "id": "m-reset" }, "清空存档"]]], ["div", { "id": "help", "class": "modal", "hidden": "", "role": "dialog", "aria-modal": "true", "aria-label": "怎么玩" }, ["div", { "class": "book" }, ["h2", {}, "怎么玩"], ["div", { "class": "show", "aria-hidden": "true" }, ["div", { "id": "h-board" }], ["div", { "id": "h-keys", "class": "both" }]], ["div", { "class": "text" }, ["p", { "id": "h-now", "hidden": "" }], ["ul", { "id": "h-here", "hidden": "" }], ["ol", { "id": "h-rules" }, ["li", {}, ["b", { "id": "h-you" }, "实心的是你。"], ["span", { "data-by": "touch", "hidden": "" }, "手指每滑一下算一拍，走一步。不滑，谁都不动。"]], ["li", {}, ["b", { "id": "h-its" }, "圆环是你的回声。"], ["span", { "id": "h-ear" }, ["span", { "data-by": "touch", "hidden": "" }, "你往哪滑，它慢一拍也往哪走（后面几章会变花样）。"], "圈里的箭头是它的下一步，前面立着一段墙，它就走不动。"], ["span", { "id": "h-tape", "hidden": "" }]], ["li", {}, ["b", {}, "没路的方向也能", ["span", { "data-by": "touch", "hidden": "" }, "滑"], "。"], "你撞着墙不动，可这一下它照样学。你撞的墙，常常就是它走的路。"], ["li", {}, ["b", {}, "你们俩同时站上靶子，就过关。"], "只到一个不算。谁也不挡谁，两个人能站在同一格。"]], ["div", { "id": "h-more", "hidden": "" }, ["h3", {}, "遇到过的"], ["ul", { "id": "h-known" }]], ["p", { "class": "keys", "data-by": "touch", "hidden": "" }, "往哪滑，就往哪走一步。两根手指点一下，退一步。"], ["p", { "class": "keys" }, "不限时间，不限步数，随便试。"]], ["div", { "class": "row" }, ["i", { "class": "cue", "aria-hidden": "true" }, "往下还有"], ["button", { "type": "button", "id": "h-ok", "class": "big" }, "知道了"], ["button", { "type": "button", "id": "h-try" }, "从头教我一遍"]]]], ["p", { "id": "toast", "role": "status", "hidden": "" }], ["div", { "id": "live", "class": "sr", "aria-live": "polite" }]];
      return { TREE };
    })();
    $m["host.js"] = (() => {
      const { P, makeCanvas, now, finger: board, buzz, hear, trouble } = $m["plat.js"];
      const { document, plant, leaf } = $m["dom.js"];
      const { room, compose, inked } = $m["glass.js"];
      const { coast } = $m["hand.js"];
      const { TREE } = $m["leaf.js"];
      document.body.append(...TREE.map(plant));
      const $ = (id) => document.getElementById(id);
      const want = () => null;
      const finger = true;
      const calm = () => false;
      const cv = room;
      const pad = board;
      const tape = makeCanvas();
      $("strip").pic = tape;
      const hoard = 12e6;
      const size = () => [P.W, P.H];
      const ratio = () => P.dpr;
      const sharp = () => P.dpr;
      const rim = P;
      const steady = true;
      const present = compose;
      let broken = 0;
      const spent = { js: 0, frames: 0 };
      const tail = [];
      function loop(f) {
        const turn = () => {
          requestAnimationFrame(turn);
          try {
            const t = now();
            coast();
            f(t);
            for (const g of tail) g();
            spent.js += now() - t;
            spent.frames++;
            broken = 0;
          } catch (e) {
            if (++broken < 3) trouble("画面", e);
          }
        };
        requestAnimationFrame(turn);
      }
      const grab = () => {
      };
      const shakes = true;
      const feel = buzz;
      function mount(at, c) {
        at.pic = c;
        at.stain();
        return at;
      }
      function roll(box, c, ms) {
        const n = leaf(c);
        if (ms) {
          n.roll = { at: now(), ms };
          if (!box.kids.length) box.roll = { ...n.roll };
        }
        box.append(n);
        setTimeout(() => {
          if (n.up !== box) return;
          for (const k of box.children.slice(0, box.kids.indexOf(n))) k.remove();
        }, ms + 60);
      }
      function engrave(k, turn) {
        k.glyph = turn;
        k.stain();
      }
      function away(f) {
        hear("hide", () => (document.hidden = true, f(true)));
        hear("show", () => (document.hidden = false, f(false)));
      }
      const probe = {};
      const expose = (name, o) => probe[name] = o;
      return { want, finger, calm, cv, pad, tape, hoard, size, ratio, sharp, rim, steady, present, spent, tail, loop, grab, shakes, feel, mount, roll, engrave, away, probe, expose, inked };
    })();
    $m["state.js"] = (() => {
      const document = $m["dom.js"].document;
      const performance = { now: $m["plat.js"].now };
      const { LOOKS } = $m["looks.js"];
      const { store } = $m["store.js"];
      const { want, finger, calm, feel } = $m["host.js"];
      const G = {
        mode: "",
        // 现在是哪个画面：title card play win wall suite
        run: 0,
        // 每换一次纸加一；还在路上的旧动画看到它变了就自己停下
        busy: false,
        // 正在换纸或演示，不接受走步
        demo: false,
        // 正在演示解法
        swapAt: -1e9,
        // 菜单、提示框什么时候原地开关过：同一个位置换了东西
        shownAt: 0,
        // 这个画面什么时候摆出来的；旧画面正往外走时是无穷大
        // 正在玩的这一关
        L: null,
        C: null,
        S: null,
        stack: [],
        tune: null,
        scene: null,
        skin: [0, 1, 2],
        rows: [0, 1, 2],
        won: false,
        wonAt: 0,
        fresh: false,
        dropped: null,
        chord: null,
        log: null,
        pending: [],
        nextOk: 0,
        stepAt: -1e9,
        perform: -1,
        onBeat: null,
        release: null,
        // 画面
        W: 0,
        H: 0,
        dpr: 1,
        band: 112,
        field: "blue",
        look: LOOKS.canon,
        cam: null,
        dirty: 2,
        feed: 0,
        reveal: [1, 1, 1],
        paperNext: null,
        spring: [0, 1, 2].map(() => ({ x: 0, y: 0, vx: 0, vy: 0 })),
        middle: [0, 0],
        no: null,
        art: null,
        label: "",
        tell: [],
        // 谱带后面那两句说明，只在头三关
        plan: null,
        // 看过的整段演示，从开局算起的每一步
        title: null,
        paintCard: null,
        mute: false,
        lively: want("full") !== null,
        // 网址后面带 ?full：这一次动画全放
        touch: finger
        // 用的是手指还是键盘。先猜一个，等人动了手就知道
      };
      const go = {};
      const $ = (id) => document.getElementById(id);
      const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const opts = () => store.data.opts;
      const motion = () => G.lively || opts().move === "full" || opts().move === "auto" && !calm();
      const hushed = () => calm() && !motion() && opts().move === "auto";
      const thump = (kind) => opts().buzz && feel(kind);
      const touch = () => G.touch;
      const hand = (text) => G.touch ? text.replaceAll("按", "滑") : text;
      const toBoard = () => $("board").focus({ preventScroll: true });
      const early = (e) => {
        const t = performance.now() - G.shownAt;
        if (t < 0 || e.detail > 0 && performance.now() - G.swapAt < 400) return true;
        return t < 300 && (e.detail > 0 || !motion());
      };
      let odd = false;
      const say = (t) => {
        odd = !odd;
        $("live").textContent = odd ? t : t + "​";
      };
      let timer = 0;
      function toast(text, ms = 1800) {
        const e = $("toast");
        e.textContent = text;
        e.classList.toggle("low", G.mode === "wall");
        e.hidden = false;
        clearTimeout(timer);
        timer = setTimeout(() => {
          e.hidden = true;
        }, ms);
      }
      function button(text, f, big) {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = text;
        if (big) b.className = "big";
        b.onclick = (e) => {
          if (!early(e)) f(e);
        };
        return b;
      }
      return { G, go, $, clamp, sleep, opts, motion, hushed, thump, touch, hand, toBoard, early, say, toast, button };
    })();
    $m["view.js"] = (() => {
      const document = $m["dom.js"].document;
      const performance = { now: $m["plat.js"].now };
      const { createPress, camera } = $m["press.js"];
      const { createStrip } = $m["strip.js"];
      const { createAudio } = $m["audio.js"];
      const { FIELDS, background, plate, ink } = $m["poster.js"];
      const { lettering, numeralWidth } = $m["letter.js"];
      const { GUIDED } = $m["guide.js"];
      const { G, $, clamp, sleep, opts, motion, hand } = $m["state.js"];
      const { cv, tape, inked, size, ratio, sharp, rim, steady, loop, present } = $m["host.js"];
      const press = createPress(cv);
      if (!press) {
        throw Error("这台手机拿不到 WebGL");
      }
      const audio = createAudio();
      const strip = createStrip(tape, inked);
      const hooks = { layout: [], frame: [] };
      const perf = { base: 1 / 60, slow: 0, scale: 1, drew: false, fine: steady };
      const upright = () => true;
      const put = (k, v) => document.documentElement.style.setProperty(k, v + "px");
      function bands() {
        var _a;
        const talk = G.mode === "play" && ((_a = G.L) == null ? void 0 : _a.for);
        const lane = Math.round(
          !talk ? clamp(G.H * 0.15, 84, 132) : upright() ? clamp(G.H * 0.25, 150, 200) : clamp(G.H * 0.2, 112, 156)
        );
        G.band = lane + (upright() ? 58 : 0) + rim.foot;
        put("--band", G.band);
        put("--lane", lane);
        strip.size(G.W, lane, ratio());
      }
      function numberBox() {
        const text = (G.label || "").padStart(2, "0");
        const h = Math.round(clamp(G.W * 0.062, 46, 88) * (text.length > 2 ? 0.8 : 1));
        G.no = {
          x: Math.round(clamp(G.W * 0.03, 18, 44)),
          y: Math.round(Math.max(rim.top, clamp(G.W * 0.026, 16, 36))),
          h,
          w: numeralWidth(text, h)
        };
        put("--nx", G.no.x);
        put("--ny", G.no.y);
        put("--nw", G.no.w);
      }
      function layout() {
        [G.W, G.H] = size();
        G.dpr = sharp(perf.scale);
        cv.width = Math.round(G.W * G.dpr);
        cv.height = Math.round(G.H * G.dpr);
        numberBox();
        bands();
        if (G.scene) frameBoard();
        if (G.mode) paintBack();
        for (const f of hooks.layout) f();
        G.dirty = 2;
      }
      function fit(a, walls) {
        const lens2 = G.scene.fit(G.W, G.H, a);
        const cam = G.scene.camera(G.W, G.H, lens2);
        const q = walls.find((q2) => G.scene.under(cam, q2));
        if (!q) return lens2;
        const [l, t, r, b] = a;
        return [
          [l, t, Math.min(r, q.left), b],
          [Math.max(l, q.right), t, r, b],
          [l, t, r, Math.min(b, q.top)],
          [l, Math.max(t, q.bottom), r, b]
        ].filter(([l2, t2, r2, b2]) => r2 - l2 > 40 && b2 - t2 > 40).map(
          (c) => fit(
            c,
            walls.filter((w) => w !== q)
          )
        ).reduce((m, n) => n.scale > m.scale ? n : m, { ...lens2, scale: 0 });
      }
      let lens = null;
      let aim = 0;
      function frameBoard(glide = false) {
        if (!G.scene) return;
        const low = G.H <= 480 && G.W > G.H;
        const led = GUIDED.includes(G.L.id);
        const a = [
          24,
          upright() ? G.no.y + 80 : low ? 14 : 48,
          G.W - 24,
          G.H - G.band - (low || upright() && G.H <= 560 && !$("hint").hidden ? 14 : led && upright() && G.H <= 620 ? 104 : 58)
        ];
        G.middle = [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2];
        const walls = ["slug", "hint"].map($).filter((e) => e.offsetWidth).map((e) => {
          const q = e.getBoundingClientRect();
          const gap2 = e.id === "hint" ? 14 : 6;
          const left = e.id === "slug" ? G.no.x : q.left;
          return { left: left - gap2, top: q.top - gap2, right: q.right + gap2, bottom: q.bottom + gap2 };
        });
        const foot = G.H - G.band - 4;
        if (low) walls.push({ left: G.no.x - 6, top: foot - (led ? 112 : 78), right: G.no.x + 206, bottom: foot });
        let to = fit(a, walls);
        if (!to.scale) to = fit(a, []);
        const from = lens;
        const my = ++aim;
        const set = (q) => {
          lens = q;
          G.cam = G.scene.camera(G.W, G.H, q);
          G.dirty = 2;
        };
        if (!glide || !from || !motion()) set(to);
        else if (["scale", "ox", "oy"].some((k) => Math.abs(from[k] - to[k]) > 0.1))
          tween(
            260,
            (t) => my === aim && set(Object.fromEntries(Object.keys(to).map((k) => [k, from[k] + (to[k] - from[k]) * t]))),
            inOut
          );
      }
      const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
      const light = (h) => rgb(h).map((v) => v <= 10 ? v / 3295 : ((v / 255 + 0.055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0.05);
      const gap = (a, b) => Math.max(light(a) / light(b), light(b) / light(a));
      const deep = (h) => "#" + rgb(h).map((v) => (v >> 1).toString(16).padStart(2, "0")).join("");
      const inkOn = (bg, { ink: ink2, paper }) => gap(paper, bg) > gap(ink2, bg) ? paper : gap(ink2, bg) < 4.6 ? deep(ink2) : ink2;
      const vary = (k, v) => document.documentElement.style.setProperty(k, v);
      const ground = ({ css, night }, field) => night ? css.paper : css[FIELDS[field].key];
      function dress(look, field = G.field) {
        G.look = look;
        G.field = field;
        const { css, night } = look;
        const back = ground(look, field);
        vary("--paper", css.paper);
        vary("--a", css.a);
        vary("--b", css.b);
        vary("--ink", css.ink);
        vary("--blend", night ? "screen" : "multiply");
        vary("--edge", night ? "color-mix(in srgb, var(--ink) 45%, transparent)" : "transparent");
        vary("--field", back);
        vary("--rim", back);
        vary("--fg", inkOn(back, css));
        G.dirty = 2;
      }
      const fill = (f) => {
        const [c, x] = plate(64, 64);
        x.fillStyle = ink(...f);
        x.fillRect(0, 0, 64, 64);
        return c;
      };
      const DUSK = [0, 0.12, 0];
      function paintBack() {
        var _a;
        const w = cv.width;
        const h = cv.height;
        const night = G.look.night;
        if (G.mode === "title") {
          const [c, x] = plate(w, h);
          const p = G.title.place();
          const d = G.dpr;
          lettering(x, p.x * d, p.y * d, p.size * d, ink(1, 0), ink(0, 1), false);
          press.setBackground(c);
        } else if (G.mode === "card") (_a = G.paintCard) == null ? void 0 : _a.call(G);
        else if (G.mode === "play") {
          const d = G.dpr;
          const n = G.no;
          const m = Math.ceil(BACK * d);
          press.setBackground(
            background(w + 2 * m, h + 2 * m, {
              ...G.art,
              field: G.field,
              night,
              cx: G.middle[0] * d + m,
              cy: G.middle[1] * d + m,
              unit: Math.min(G.W, G.H - G.band) / 100 * d * (upright() ? 0.85 : 1),
              plain: opts().clear || !!G.L.for,
              // 练习里只有棋盘，不拿海报上的大圆大环来抢眼
              aside: G.H <= 480 && G.W > G.H ? [48, 26] : [26, 18],
              // 弧线从棋盘后面穿过去，会被人当成墙。横拿的手机上棋盘靠右，让得更远
              number: { text: G.label, x: n.x * d + m, y: n.y * d + m, h: n.h * d }
            }),
            m
          );
        } else if (G.mode === "suite") press.setBackground(fill(night ? DUSK : [1, 1]));
        else if (G.mode === "win") press.setBackground(fill(night ? DUSK : FIELDS[G.field].f));
        else press.setBackground(null);
      }
      const tweens = /* @__PURE__ */ new Set();
      const tween = (ms, f, ease = (t) => t) => new Promise((done) => {
        if (ms <= 1) {
          f(1);
          done();
          return;
        }
        const t0 = performance.now();
        const w = (now) => {
          const t = clamp((now - t0) / ms);
          f(ease(t));
          G.dirty = 2;
          if (t >= 1) {
            tweens.delete(w);
            done();
          }
        };
        tweens.add(w);
      });
      const inOut = (t) => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      const SKEW = [
        [-0.86, 0.5],
        [0.86, -0.5],
        [0.35, 0.94]
      ];
      const BACK = 8;
      const BOARD = 1.2;
      function skewOf(v) {
        if (opts().clear) return [0, 0];
        if (G.mode === "title") return G.title.skew(v);
        if (G.mode !== "play" || !G.S || G.won) return [0, 0];
        const who = G.skin.indexOf(v);
        if (who < 0 || who >= G.S.pos.length || G.S.pos[who] === G.C.mark[who]) return [0, 0];
        return SKEW[v].map((q) => q * BACK);
      }
      function springs(dt) {
        const snap = G.won || G.mode !== "play";
        const k = snap ? 620 : 240;
        const c = snap ? 30 : 25;
        G.spring.forEach((s, v) => {
          const [tx, ty] = skewOf(v);
          if (Math.abs(s.x - tx) + Math.abs(s.y - ty) + Math.abs(s.vx) + Math.abs(s.vy) < 0.02) {
            s.x = tx;
            s.y = ty;
            s.vx = s.vy = 0;
            return;
          }
          for (let i = 0; i < 2; i++) {
            const h = dt / 2;
            s.vx += ((tx - s.x) * k - s.vx * c) * h;
            s.vy += ((ty - s.y) * k - s.vy * c) * h;
            s.x += s.vx * h;
            s.y += s.vy * h;
          }
          G.dirty = 2;
        });
      }
      function cost(now) {
        const { gl } = press;
        let t = 0;
        for (let i = 0; i < 2; i++) {
          t = performance.now();
          draw(now);
          gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        }
        return (performance.now() - t) / 1e3;
      }
      const EMPTY = {
        blocks: new Float32Array(),
        rings: new Float32Array(),
        decals: new Float32Array(),
        overs: new Float32Array()
      };
      const flat = camera({ cx: 0, cy: 0, scale: 80, tilt: 0.6, w: 1280, h: 800 });
      flat.bounds = [-1, -1, 1, 1];
      flat.ground = [-60, -60, 60, 60];
      let last = 0;
      function frame(now) {
        var _a;
        const dt = Math.min(0.05, (now - last) / 1e3 || 0.016);
        last = now;
        if (document.hidden) return;
        document.documentElement.classList.toggle("still", !motion());
        audio.idle(3);
        for (const t of [...tweens]) t(now);
        for (const f of hooks.frame) f(now, dt);
        springs(dt);
        if (G.mode === "play" && G.scene) {
          (_a = G.onBeat) == null ? void 0 : _a.call(G, now);
          if (G.scene.update(now, dt)) G.dirty = 2;
        }
        if (!perf.drew) perf.base += (dt - perf.base) * 0.1;
        else if (!perf.fine && dt > Math.max(0.024, perf.base * 1.4)) {
          if (++perf.slow > 24) {
            perf.slow = 0;
            if (cost(now) < 0.014) perf.fine = true;
            else if (perf.scale > 0.55) {
              perf.scale *= 0.8;
              layout();
            }
          }
        } else perf.slow = Math.max(0, perf.slow - 0.5);
        perf.drew = G.dirty > 0 && (G.mode !== "wall" || G.feed > 0);
        if (perf.drew) {
          G.dirty--;
          draw(now);
        }
        present(press, perf.drew);
      }
      function draw(now) {
        var _a, _b;
        const { look, dpr, C, scene } = G;
        const skew = G.spring.flatMap((s) => [s.x, s.y]);
        const play = G.mode === "play" && scene;
        const clear = opts().clear;
        const print = {
          off: play ? skew.map((q) => q * BOARD / BACK) : skew,
          dotOff: skew,
          reveal: G.reveal,
          feed: G.feed,
          paperNext: (_a = G.paperNext) != null ? _a : look.paper,
          grain: clear ? 0 : 1,
          flat: clear ? 1 : 0,
          cut: play ? 1 - G.band / G.H : 2
          // 谱带那一条是白纸，底图到它的上沿为止
        };
        if (!play) {
          press.render({ ...EMPTY, cam: flat, ...G.mode === "title" && G.title.pieces(now), look, dpr, print });
          return;
        }
        if (now - G.stepAt < 170) G.dirty = Math.max(G.dirty, 1);
        const F = look.night ? {} : FIELDS[G.field];
        scene.side = F.side;
        scene.line = F.line;
        scene.base = (_b = F.hole) != null ? _b : F.f;
        press.render({
          ...scene.build(now),
          bgOff: skew.map((q) => q * (1 - BOARD / BACK)),
          cast: F.cast,
          cam: G.cam,
          look,
          dpr,
          print
        });
        if (!G.L.for && strip.draw({
          C,
          beats: G.stack.map((q) => q.b),
          look,
          frac: clamp((now - G.stepAt) / 130),
          perform: G.perform,
          skin: G.skin,
          rows: G.rows,
          names: C.start.length > 2 ? ["你", "蓝", "黄"] : ["你", "它"],
          plan: ahead(),
          tell: G.won || G.plan ? [] : G.tell.map(hand),
          // 过关了就收掉，免得和「下一关」挤在一起
          pad: upright() ? 24 : $("desk").offsetWidth + 24
        }))
          G.dirty = Math.max(G.dirty, 1);
      }
      function ahead() {
        const { plan, S } = G;
        return plan && !G.demo && !G.won && S.hist.every((u, i) => u === plan[i]) ? plan.slice(S.hist.length) : [];
      }
      const startLoop = () => loop(frame);
      function show(id) {
        for (const s of ["play", "title", "card", "win", "wall", "suite"]) $(s).hidden = s !== id;
        G.mode = id;
        G.shownAt = performance.now();
        bands();
        $("desk").inert = id !== "play";
        $("board").tabIndex = id === "play" ? 0 : -1;
        $("hint").hidden = $("b-dead").hidden = true;
        const b = $("band");
        b.hidden = id !== "play" && id !== "suite";
        b.classList.toggle("quiet", id === "suite");
        b.classList.toggle("lay", id === "suite");
        $("b-next").hidden = $("s-stop").hidden = true;
      }
      function newSheet(_0) {
        return __async(this, arguments, function* (setup, look = G.look, field = G.field) {
          var _a;
          const run = ++G.run;
          G.busy = true;
          G.demo = false;
          G.shownAt = Infinity;
          G.pending.length = 0;
          G.onBeat = null;
          (_a = G.release) == null ? void 0 : _a.call(G);
          G.release = null;
          const m = motion();
          audio.fx("paper", 0.55);
          G.paperNext = look.paper;
          const lift = (y) => vary("--feed", "".concat(y, "px"));
          lift(0);
          document.body.classList.add("leaving");
          if (G.mode && m)
            yield tween(
              340,
              (t) => {
                if (run !== G.run) return;
                G.feed = t;
                lift(-t * G.H);
              },
              inOut
            );
          if (run !== G.run) return false;
          dress(look, field);
          document.body.classList.remove("leaving");
          setup();
          G.feed = 0;
          G.dirty = 2;
          if (!m) {
            G.reveal = [1, 1, 1];
            G.busy = false;
            return true;
          }
          G.reveal = [0, 0, 0];
          vary("--rim", "transparent");
          const three = look.three || look.night;
          const order = (look.night ? [2, 1, 0] : [1, 0, 2]).slice(0, three ? 3 : 2);
          const rolls = order.map(
            (p, i) => sleep(i * 170).then(() => {
              if (run !== G.run) return;
              audio.fx("roller", 0.5, { rate: 1.1 - i * 0.08 });
              return tween(400, (t) => {
                if (run === G.run) G.reveal[p] = t;
              });
            })
          );
          yield rolls.at(-2);
          if (run !== G.run) return false;
          G.busy = false;
          yield rolls.at(-1);
          if (run !== G.run) return false;
          vary("--rim", ground(look, field));
          G.reveal = [1, 1, 1];
          return true;
        });
      }
      return { press, audio, strip, hooks, upright, numberBox, layout, frameBoard, dress, paintBack, tween, ahead, startLoop, show, newSheet };
    })();
    $m["scene.js"] = (() => {
      const { camera } = $m["press.js"];
      const { DIRS, open, readIndex } = $m["core.js"];
      const TILT = 0.6;
      const TILE_H = 0.34;
      const GAP = 0.47;
      const BURST = 640;
      const TURN = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
      const ease = (t) => 1 - (1 - t) ** 3;
      const back = (t) => {
        const c = 1.9;
        return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
      };
      const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
      const mix = (a, b, t) => a + (b - a) * t;
      const RADII = [
        [0.225, 0, 0.42, 0.14],
        [0.335, 0.25, 0.23, 0.035],
        [0.455, 0.375, 0.13, 0.025]
      ];
      function createScene(C, look, skin = [0, 1, 2]) {
        const V = C.start.length;
        const night = look.night;
        const base = night ? 1 : 0;
        const bridgeT = new Float32Array(C.n);
        const pedalT = new Float32Array(C.n);
        const homeT = new Float32Array(V);
        const actors = C.start.map((p) => ({
          way: [p],
          from: p,
          to: p,
          d: -1,
          bump: false,
          t0: -1e9,
          dur: 1,
          leap: 0,
          hop: 0,
          all: 1,
          grow: 1,
          x: 0,
          y: 0,
          z: 0,
          lift: 0,
          sx: 1,
          sz: 1
        }));
        const s = {
          C,
          state: null,
          prev: null,
          t0: -1e9,
          dur: 1,
          queue: [],
          trail: [],
          // 头三关：接下来要走的路，[从哪一格, 往哪走, 谁走]
          glow: [0, 0, 0],
          burst: -1e9,
          // 过关那一刻：几个靶子上一起荡开墨圈，看得出是同时到的
          showNext: true,
          paths: null,
          ghost: null,
          // 提示：各个声部该同时站到哪几格
          fly: [],
          // 正从你这儿飞往回声的键
          pace: 260,
          // 飞多久
          wall: 420
          // 撞墙时弹出的那段墙立多久
        };
        const cell = (i) => C.cells[i];
        s.set = (S, act, now, dur = 130, most = dur * 2.1) => {
          s.prev = act ? s.state : S;
          s.t0 = act ? now : -1e9;
          s.state = S;
          s.fly = C.voices.flatMap(
            (f, i) => act && S.ear.at(-1) >= 0 && f.delay === 1 && readIndex(f, S.t) === S.t - 1 ? [{ v: i + 1, d: act[0].d, to: f.map[act[0].d], t0: now + 50 }] : []
          );
          const plan = act == null ? void 0 : act.map((q, v) => {
            const leap = q.swap ? 2 : q.to !== q.way.at(-1) ? 1 : 0;
            return { v, leap, walk: q.d < 0 ? 1 : dur * (1 + 0.55 * Math.max(0, q.way.length - 2)), hop: leap ? dur * 1.3 : 0 };
          });
          const meet = (plan == null ? void 0 : plan[0].leap) === 2 ? Math.max(...plan.map((q) => q.walk)) : 0;
          const long = plan ? Math.max(...plan.map((q) => (meet || q.walk) + q.hop)) : 1;
          const k = Math.min(1, most / long);
          s.dur = act ? Math.max(1, long * k) : dur;
          actors.forEach((a, v) => {
            if (act) {
              const q = act[v];
              const { walk, hop, leap } = plan[v];
              Object.assign(a, { way: q.way, from: q.from, to: q.to, d: q.d, bump: q.bump, t0: now, leap });
              Object.assign(a, { dur: Math.max(1, walk * k), mid: (meet || walk) * k, hop: hop * k });
              a.all = Math.max(a.dur, a.mid + a.hop);
            } else Object.assign(a, { way: [S.pos[v]], from: S.pos[v], to: S.pos[v], d: -1, bump: false, t0: -1e9, leap: 0 });
          });
        };
        s.back = (S, act, now, dur = 90) => {
          s.prev = s.state = S;
          s.t0 = -1e9;
          s.fly = [];
          actors.forEach((a, v) => {
            const q = act[v];
            Object.assign(a, { way: [q.to, q.from], from: q.to, to: q.from, d: -1, bump: false, t0: now, dur, all: dur });
            a.leap = q.swap || q.to !== q.way.at(-1) ? 1 : 0;
            if (a.leap) Object.assign(a, { way: [q.to], mid: 0, hop: dur * 1.4, all: dur * 1.4 });
          });
        };
        s.update = (now, dt) => {
          const late = now - s.t0 < s.dur * 0.75;
          const S = late ? s.prev : s.state;
          let moving = late;
          const go = (arr, i, d) => {
            if (Math.abs(d) > 1e-4) {
              arr[i] += d;
              moving = true;
            }
          };
          s.seen = S;
          for (let i = 0; i < C.n; i++) {
            const on = (C.bridge[i] || C.gate[i]) && open(C, i, S) ? 1 : 0;
            go(bridgeT, i, clamp(on - bridgeT[i], -dt * 7, dt * 6));
            go(pedalT, i, clamp((C.pedal[i] && S.pos.includes(i) ? 1 : 0) - pedalT[i], -dt * 9, dt * 14));
          }
          for (let v = 0; v < V; v++)
            go(
              homeT,
              v,
              clamp((s.state.pos[v] === C.mark[v] && now - s.t0 > s.dur * 0.7 ? 1 : 0) - homeT[v], -dt * 8, dt * 9)
            );
          const home = s.state.pos.filter((p, v) => p === C.mark[v]).length;
          s.beat = home && home < V ? now % 1200 / 1200 : 1;
          if (s.beat < 0.34 || now < s.burst + BURST + 40 || s.fly.some((f) => now < f.t0 + s.pace + 200)) moving = true;
          const pz = (i) => 0.075 * (C.pedal[i] ? 1 - 0.72 * pedalT[i] : 0);
          for (const [v, a] of actors.entries()) {
            if (now - a.t0 < Math.max(a.all + 40, a.bump ? s.wall + 20 : 0)) moving = true;
            const t = clamp((now - a.t0) / a.dur);
            const n = a.way.length - 1;
            const e = n > 1 ? n * (1 - (1 - t) ** 2) : ease(t);
            const j = clamp(Math.floor(e), 0, Math.max(0, n - 1));
            const [i0, i1] = [a.way[j], a.way[Math.min(n, j + 1)]];
            const A = cell(i0);
            const B = cell(i1);
            let x = mix(A.x, B.x, e - j);
            let y = mix(A.y, B.y, e - j);
            let z = 0;
            let sq = 0;
            let grow = 1;
            if (a.d >= 0 && n === 1) {
              z = Math.sin(t * Math.PI) * 0.16;
              sq = Math.sin(Math.min(1, t * 1.15) * Math.PI) * 0.1 - (t > 0.8 ? Math.sin((t - 0.8) * 5 * Math.PI) * 0.1 : 0);
            } else if (a.d >= 0 && n > 1) z = C.slide[i0] ? 0 : Math.sin(clamp(e - j) * Math.PI) * 0.14;
            if (a.bump && a.d >= 0) {
              const k = Math.sin(t * Math.PI) * 0.17 * (1 - t * 0.3);
              x += DIRS[a.d][0] * k;
              y += DIRS[a.d][1] * k;
              sq = -Math.sin(t * Math.PI) * 0.12;
            }
            z += mix(pz(i0), pz(i1), n > 1 ? clamp(e - j) : t);
            const u = a.leap ? clamp((now - a.t0 - a.mid) / a.hop) : 0;
            if (u > 0) {
              const T = cell(a.to);
              if (a.leap === 1) {
                const out = u >= 0.45;
                grow = out ? Math.max(0.02, back((u - 0.45) / 0.55)) : 1 - 0.98 * (u / 0.45);
                if (out) [x, y, z] = [T.x, T.y, pz(a.to)];
              } else {
                const w = u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2;
                x = mix(x, T.x, w);
                y = mix(y, T.y, w);
                z = mix(z, pz(a.to), w) + Math.sin(u * Math.PI) * (v ? 0.06 : 0.62);
              }
            }
            a.x = x;
            a.y = y;
            a.z = z;
            a.grow = grow;
            a.sz = (1 + sq) * grow;
            a.sx = (1 - sq * 0.5) * grow;
          }
          return moving;
        };
        const blocks = [];
        const rings = [];
        const decals = [];
        const overs = [];
        const ink = (a, b, c = 0) => [a, b, night ? 1 : c, 0];
        const block = (x, y, z, hx, hy, h, r, lit, shade, bevel = 0.03, rot = 0) => blocks.push(x, y, z, rot, hx, hy, h, r, ...lit, ...shade, bevel, 1, 0, 0);
        const ring = (x, y, z, R, r, h, lit, shade, bevel) => rings.push(x, y, z, 0, R, r, h, 0, ...lit, ...shade, bevel, 1, 0, 0);
        const decal = (x, y, z, rot, ex, ey, t, r, I, alpha, kind, p1 = 0, p2 = 0) => {
          var _a;
          return decals.push(x, y, z, rot, ex, ey, t, r, I[0], I[1], night && I !== line ? 1 : (_a = I[2]) != null ? _a : 0, alpha, kind, p1, p2, 0);
        };
        const bare = (x, y, z, e, I) => decals.push(x, y, z, 0, e, e, 0, 0.05, ...I, 1, 2, 0, 0, 0);
        const over = (x, y, z, rot, ex, ey, t, r, I, alpha, kind, p1 = 0, p2 = 0) => {
          var _a;
          return overs.push(x, y, z, rot, ex, ey, t, r, I[0], I[1], (_a = I[2]) != null ? _a : 0, alpha, kind, p1, p2, 0);
        };
        const vink = [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1]
        ];
        const vlit = [ink(1, 0), ink(0, 1), [0, 0, 1, 0]];
        const vshade = [
          [1, 0.62, base, 0.35],
          [0.55, 1, base, 0.35],
          [0.55, 0.12, 1, 0.2]
        ];
        vlit[0][3] = 0.85;
        vlit[1][3] = 0.5;
        vlit[2][3] = 0.3;
        const DARK = [1, 1, 0];
        const PAPER = [0, 0, 0];
        const tint = (k) => vink[k].map((q) => q * (k === 2 ? 1 : 0.42));
        let line = DARK;
        const glyph = (i, x, y, z, I, e) => decal(x, y, z, 0, e, e, 0, 0, I, 1, 14, i);
        const beads = ([p, k], x, y, z, up) => {
          const n = ((k - s.seen.t) % p + p) % p;
          const r = up ? 0.058 : 0.085;
          if (up) decal(x, y, z, 0, 0.39, 0.39, 0.012, 0.05, DARK, 1, 4, 5.2, 0.55);
          for (let j = 0; j < n; j++) {
            const X = x + (j - (n - 1) / 2) * (up ? 0.18 : 0.26);
            const Y = y + (up ? 0.29 : 0);
            if (up) decal(X, Y, z + 1e-3, 0, r + 0.03, r + 0.03, 0, 0, PAPER, 1, 0);
            decal(X, Y, z + 2e-3, 0, r, r, 0, 0, up ? DARK : line, 1, 0);
          }
        };
        const chevrons = (d) => (x, y) => decal(x, y, 4e-3, TURN[d], 0.3, 0.33, 0.05, 0, DARK, 1, 17);
        const SIGNS = {
          _: (x, y, z = 4e-3, u = 1) => {
            decal(x, y, z, 0, 0.4 * u, 0.4 * u, 0.014, 0.05, DARK, 1, 3);
            decal(x, y, z, 0, 0.27 * u, 0.12 * u, 0.02 * u, 0, DARK, 1, 15);
          },
          "~": (x, y) => decal(x, y, 4e-3, 0, 0.42, 0.42, 0.024, 0.05, DARK, 1, 16, 0.2, 0.05),
          "^": chevrons(0),
          ">": chevrons(1),
          v: chevrons(2),
          "<": chevrons(3),
          "@": (x, y, z = 4e-3, u = 1) => {
            decal(x, y, z, 0, 0.4 * u, 0.4 * u, 0, 0, DARK, 1, 0);
            decal(x, y, z + 1e-3, 0, 0.3 * u, 0.3 * u, 0.028 * u, 0.1, PAPER, 1, 18);
          },
          x: (x, y) => {
            for (const [k, d] of [
              [0, 1],
              [1, 3]
            ]) {
              const Y = y + (k ? 0.2 : -0.2);
              const [dx] = DIRS[d];
              decal(x - dx * 0.07, Y, 4e-3, 0, 0.25, 0.045, 0.045, 0, vink[k], 1, 7, 1);
              decal(x + dx * 0.24, Y, 45e-4, TURN[d], 0.13, 0.13, 0, 0, vink[k], 1, 6);
            }
          }
        };
        const framed = (i) => "_@".includes(C.cells[i].c) && C.mark.includes(i);
        s.build = (now) => {
          var _a, _b;
          blocks.length = rings.length = decals.length = overs.length = 0;
          const top = ink(0, 0);
          const side = (_a = s.side) != null ? _a : [night ? 0.45 : 0.3, 0.78, base, 0.9];
          const G = -TILE_H;
          line = (_b = s.line) != null ? _b : [1, 1, 0];
          C.cells.forEach(({ x, y, c }, i) => {
            var _a2, _b2;
            const b = C.bridge[i];
            const g = C.gate[i];
            const z = G;
            if (b || g) {
              const t = back(clamp(bridgeT[i]));
              const bi = b < 16 ? Math.log2(b) : Math.log2(b >> 4);
              const inv = b >= 16;
              const h = TILE_H * t;
              if (h <= 0.012) bare(x, y, -0.021, 0.455, (_a2 = s.base) != null ? _a2 : [0, 0, 0]);
              if (h > 0.012) block(x, y, z, 0.43, 0.43, h, 0.06, top, side);
              else decal(x, y, -0.02, 0, 0.4, 0.4, 0.018, 0.05, line, 1, 4, 5.2, 0.55);
              const zt = h > 0.012 ? z + h + 4e-3 : -0.02;
              if (inv)
                decal(
                  x,
                  y,
                  zt,
                  0,
                  h > 0.012 ? 0.345 : 0.3,
                  h > 0.012 ? 0.345 : 0.3,
                  0.018,
                  0.03,
                  h > 0.012 ? DARK : line,
                  1,
                  3
                );
              if (g) beads(g, x, y, zt, h > 0.012);
              else glyph(bi, x, y, zt, h > 0.012 ? DARK : line, h > 0.012 ? 0.375 : 0.34);
              return;
            }
            block(x, y, z, GAP, GAP, TILE_H, 0.07, top, side);
            if (!framed(i)) (_b2 = SIGNS[c]) == null ? void 0 : _b2.call(SIGNS, x, y);
            if (C.pedal[i]) {
              const h = 0.075 * (1 - 0.72 * pedalT[i]);
              block(x, y, 0, 0.41, 0.41, h, 0.06, ink(1, 1), [1, 1, base, 0], 0.02);
              glyph(Math.log2(C.pedal[i]), x, y, h + 4e-3, [0, 0, 0], 0.355);
            }
          });
          const pins = [];
          const chips = [];
          C.mark.forEach((m, v) => {
            var _a2;
            const { x, y } = cell(m);
            const k = skin[v];
            const ped = C.pedal[m];
            const z = (ped ? 0.075 * (1 - 0.72 * pedalT[m]) : 0) + 8e-3;
            const h = homeT[v];
            const g = Math.max(s.glow[v], h);
            const p = h ? 0 : Math.sin(clamp(s.beat / 0.34) * Math.PI) * 0.05;
            const sign = framed(m) && SIGNS[C.cells[m].c];
            const r0 = sign ? 0.375 : ped && k === 1 ? 0.25 : RADII[k][0];
            const R = r0 + p;
            const I = vink[k];
            const size = ped ? Math.min(r0, 0.37) : r0;
            const lid = (a, w2) => w2 !== v && Math.hypot(a.x - x, a.y - y) < 0.5 && (ped ? h > 0 || RADII[skin[w2]][0] + 0.05 >= size : !h && RADII[skin[w2]][0] >= size);
            if (actors.some(lid) && !((_a2 = s.ghost) == null ? void 0 : _a2.includes(m))) pins.push([x, y, z, k]);
            if (ped && k < 2) decal(x, y, z - 2e-3, 0, R + 0.045, R + 0.045, 0, 0, PAPER, 1, 0);
            if (h > 0) decal(x, y, z - 3e-3, 0, 0.47 * h, 0.47 * h, 0, 0.07, tint(k), ped ? 0 : 1, 2);
            if (k === 2 && ped) {
              const Y = [0, 1, 1];
              decal(x, y, z, 0, 0.37, 0.37, 0, 0, [0, 0, 1], 1, 0);
              decal(x, y, z + 1e-3, 0, 0.37 + p, 0.37 + p, 0.018 + g * 0.01, 0, Y, 1, 1);
              decal(x, y, z + 1e-3, 0, 0.285 + p, 0.285 + p, 0.018 + g * 0.01, 0, Y, 1, 1);
              decal(x, y, z + 1e-3, 0, 0.37, 0.37, 0.015 + g * 0.012, 0, Y, 1, 5);
              return;
            }
            if (k === 2) {
              const Y = [0, 1, 1];
              const r = RADII[2][1] + p;
              if (!h) decal(x, y, z - 3e-3, 0, 0.47, 0.47, 0, 0.07, [0, 0, 1], 1, 2);
              decal(x, y, z, 0, R, R, 0.016 + g * 0.01, 0, Y, 1, 1);
              decal(x, y, z, 0, r, r, 0.016 + g * 0.01, 0, Y, 1, 1);
              decal(x, y, z, 0, 0.455, 0.455, 0.013 + g * 0.012, 0, Y, 1, 5);
              return;
            }
            const cross = () => decal(x, y, z, 0, 0.455, 0.455, 0.015 + g * 0.018, 0, I, 1, 5);
            if (sign) {
              cross();
              decal(x, y, z, 0, R, R, 0, 0, h > 0 ? tint(k) : PAPER, 1, 0);
              sign(x, y, z, 0.66);
            }
            decal(x, y, z, 0, R, R, 0.027 + g * 0.02, 0, I, 1, 1);
            if (!sign) cross();
          });
          const w = (now - s.burst) / BURST;
          if (w >= 0 && w < 1)
            C.mark.forEach((m, v) => {
              const { x, y } = cell(m);
              for (const lag of [0.24, 0]) {
                const t = clamp((w - lag) / (1 - lag));
                const R = 0.42 + 0.95 * ease(t);
                const thick = 0.085 * (1 - t);
                if (t <= 0) continue;
                decal(x, y, 0.09, 0, R + 0.02, R + 0.02, thick + 0.02, 0, PAPER, 1, 1);
                decal(x, y, 0.091, 0, R, R, thick, 0, vink[skin[v]], 1, 1);
              }
            });
          const late = [];
          const taken = (x, y) => actors.some((a) => Math.hypot(a.x - x, a.y - y) < 0.5);
          s.trail.forEach(([i, d, who], n) => {
            const A = cell(i);
            const to = C.next[d][i];
            const { x, y } = cell(to);
            const [dx, dy] = DIRS[d];
            const I = vink[skin[who]];
            const z = 0.012 + (C.pedal[to] ? 0.075 * (1 - 0.72 * pedalT[to]) : 0);
            for (const k of [0.3, 0.7]) decal(A.x + dx * k, A.y + dy * k, z, 0, 0.04, 0.04, 0, 0, I, 1, 0);
            if (n) {
              decal(x, y, z, 0, 0.17, 0.17, 0, 0, PAPER, 1, 0);
              decal(x, y, z + 1e-3, TURN[d], 0.11, 0.11, 0, 0, I, 1, 6);
              return;
            }
            const key = (X, Y, Z, u) => {
              decal(X, Y + 0.025 * u, Z, 0, 0.21 * u, 0.235 * u, 0, 0.06 * u, DARK, 1, 2);
              decal(X, Y, Z + 1e-3, 0, 0.18 * u, 0.18 * u, 0, 0.04 * u, PAPER, 1, 2);
              decal(X, Y, Z + 2e-3, TURN[d], 0.12 * u, 0.12 * u, 0, 0, DARK, 1, 6);
            };
            if (taken(x, y))
              late.push([() => {
              }, () => key(x - 0.33, y - 0.33 + 0.7 * Math.sin(TILT), z + 0.7 * Math.cos(TILT), 0.85)]);
            else key(x, y, z, 1);
          });
          if (s.paths)
            s.paths.forEach((list, v) => {
              const o = (v - (s.paths.length - 1) / 2) * 0.11;
              for (const [f, t, t0] of list) {
                const A = cell(f);
                const B = cell(t);
                const k = clamp((now - t0) / 150);
                over(
                  (A.x + B.x) / 2 + o,
                  (A.y + B.y) / 2 + o,
                  0.012,
                  Math.atan2(B.y - A.y, B.x - A.x),
                  0.5,
                  0.085,
                  0.085,
                  0,
                  vink[skin[v]],
                  0.9,
                  7,
                  k
                );
              }
            });
          for (const i of new Set(s.ghost)) {
            const { x, y } = cell(i);
            const who = skin.filter((_, v) => s.ghost[v] === i);
            const on = taken(x, y);
            const side2 = on || C.cells[i].c !== ".";
            const up = on ? 0.7 : 0;
            const z = (C.pedal[i] ? 0.075 * (1 - 0.72 * pedalT[i]) : 0) + 0.02 + up * Math.cos(TILT);
            const y1 = y + up * Math.sin(TILT);
            const hoop = () => {
              if (side2) decal(x, y1, z, 0, 0.42, 0.42, 0.04, 0, PAPER, 1, 1);
              else decal(x, y1, z, 0, 0.44, 0.44, 0, 0, PAPER, 1, 0);
              decal(x, y1, z + 1e-3, 0, 0.42, 0.42, 0.022, 0, DARK, 1, 13, 12, 0.6);
            };
            const names = () => who.forEach((k, j) => {
              const X = side2 ? x + 0.34 - j * 0.32 : x + (j - (who.length - 1) / 2) * 0.27;
              const Y = side2 ? y1 - 0.36 : y1;
              const u = side2 ? 0.62 : who.length > 1 ? 0.72 : 1;
              if (side2) decal(X, Y, z + 2e-3, 0, 0.185, 0.185, 0, 0, DARK, 1, 0);
              if (side2) decal(X, Y, z + 3e-3, 0, 0.165, 0.165, 0, 0, PAPER, 1, 0);
              if (k === 0) decal(X, Y, z + 4e-3, 0, 0.15 * u, 0.15 * u, 0, 0, vink[0], 1, 0);
              else decal(X, Y, z + 4e-3, 0, 0.2 * u, 0.2 * u, 0.034 * u, 0, vink[k], 1, 1);
              if (k === 2) decal(X, Y, z + 5e-3, 0, 0.215 * u, 0.215 * u, 8e-3, 0, DARK, 1, 1);
            });
            if (on) late.push([hoop, names]);
            else [hoop, names].forEach((f) => f());
          }
          const fence = (i, d, up) => {
            const [dx, dy] = DIRS[d];
            const { x, y } = cell(i);
            const slab = (e, h, lit, shade) => block(x + dx * 0.5, y + dy * 0.5, 0, dx ? e : 0.33 + e, dy ? e : 0.33 + e, h, 0.03, lit, shade, 0.01);
            slab(0.075, 0.02 + 0.2 * up, ink(1, 1), [1, 1, base, 0]);
            slab(0.035, 0.03 + 0.2 * up, ink(0, 0), ink(0, 0));
          };
          actors.forEach((a, v) => {
            const w2 = a.bump && a.d >= 0 ? (now - a.t0) / s.wall : 1;
            if (w2 < 1)
              fence(
                a.from,
                a.d,
                Math.sin(Math.min(1, w2 * 1.6) * Math.PI * 0.5) * (w2 > 0.55 ? 1 - ease((w2 - 0.55) / 0.45) : 1)
              );
            const k = skin[v];
            const [R0, r0, h, bev] = RADII[k];
            const [R, r] = [R0 * a.grow, r0 * a.grow];
            const z = a.z;
            const under = pedalT[a.to];
            const home = C.mark.findIndex((m, w3) => m === a.to && homeT[w3] > 0.5);
            if (under > 0.02 && k < 2) {
              const e = R + 0.05 * under;
              decal(a.x, a.y, z + 7e-3, 0, e, e, 0, 0, home < 0 ? PAPER : tint(skin[home]), 1, 0);
            }
            if (k === 0) block(a.x, a.y, z, R0 * a.sx, R0 * a.sx, h * a.sz, R0 * a.sx, vlit[0], vshade[0], bev);
            else {
              ring(a.x, a.y, z, R0 * a.sx, r0 * a.sx, h * a.sz, vlit[k], vshade[k], bev);
              if (k === 2) decal(a.x, a.y, z + 6e-3, 0, R + 0.028, R + 0.028, 0.016, 0, DARK, 1, 1);
            }
          });
          for (const [x0, y0, z0, k] of pins) {
            const x = x0 - 0.35;
            const y = y0 + 0.35 + 0.3 * Math.sin(TILT);
            const z = z0 + 0.3 * Math.cos(TILT);
            const I = k === 2 ? DARK : vink[k];
            decal(x, y, z, 0, 0.175, 0.175, 0, 0, DARK, 1, 0);
            decal(x, y, z + 1e-3, 0, 0.153, 0.153, 0, 0, k === 2 ? vink[2] : PAPER, 1, 0);
            decal(x, y, z + 2e-3, 0, 0.08, 0.08, 0.021, 0, I, 1, 1);
            decal(x, y, z + 2e-3, 0, 0.128, 0.128, 0.013, 0, I, 1, 5);
          }
          late.forEach((q) => q[0]());
          if (s.showNext)
            s.queue.forEach((q) => {
              var _a2;
              const a = actors[q.v];
              if (!a || q.d < 0 && !q.wait) return;
              const mates = actors.filter((b, w2) => w2 !== q.v && Math.hypot(b.x - a.x, b.y - a.y) < 0.5).length;
              const k = skin[q.v];
              const lone = !mates && k !== 0;
              const z = a.z + (lone ? RADII[k][2] * 0.55 : 0.47);
              const side2 = mates && V > 2 ? k === 2 ? 0.16 : -0.16 : 0;
              const x = a.x;
              const y = a.y - side2;
              const u = V > 2 && mates ? 0.8 : 1;
              const I = lone ? DARK : [0, 0, 0];
              const f = q.d >= 0 && s.fly.find((f2) => f2.v === q.v);
              const t = f ? clamp((now - f.t0) / s.pace) : 1;
              if (!lone)
                decal(x, y, z, 0, 0.165 * u, 0.165 * u, 0, 0, k === 1 ? [0.55, 1, 0] : k === 0 ? [1, 0.62, 0] : DARK, 1, 0);
              else decal(a.x, a.y, a.z + 0.012, 0, RADII[k][1] * a.sx, RADII[k][1] * a.sx, 0, 0, [0, 0, 0], 1, 0);
              const old = t < 1 && a.d >= 0 && now - a.t0 < a.dur;
              if (t < 1) {
                const me = actors[0];
                const e2 = t * t * (3 - 2 * t);
                const X = mix(me.x, x, e2);
                const Y = mix(me.y, y, e2);
                const Z = mix(me.z + RADII[skin[0]][2], z, e2) + Math.sin(t * Math.PI) * 0.3 + 0.05;
                chips.push([X, Y, Z, mix(TURN[f.d], TURN[f.to], e2)]);
                if (!old) return;
              }
              if (q.wait && !old) {
                for (const i of [-1, 0, 1]) decal(x + i * 0.092 * u, y, z + 4e-3, 0, 0.03 * u, 0.03 * u, 0, 0, I, 1, 0);
                return;
              }
              const way = old ? a.d : q.d;
              const two = ((_a2 = q.n) != null ? _a2 : 1) > 1;
              if (!old && q.stop) fence(a.to, q.d, 0.3 * (f ? clamp((now - f.t0 - s.pace) / 120) : 1));
              const rot = TURN[way];
              const pop = f && !old ? 1 + 0.5 * clamp(1 - (now - f.t0 - s.pace) / 160) : 1;
              const e = (two ? 0.084 : 0.105) * u * pop;
              const [dx, dy] = two ? DIRS[way].map((q2) => q2 * 0.07 * u) : [0, 0];
              decal(x - dx, y - dy, z + 4e-3, rot, e, e, 0, 0, I, 1, 6);
              if (two) decal(x + dx, y + dy, z + 4e-3, rot, e, e, 0, 0, I, 1, 6);
            });
          late.forEach((q) => q[1]());
          for (const [x, y, z, rot] of chips) {
            decal(x, y, z, 0, 0.2, 0.2, 0, 0, PAPER, 1, 0);
            decal(x, y, z + 2e-3, 0, 0.175, 0.175, 0, 0, vink[skin[0]], 1, 0);
            decal(x, y, z + 4e-3, rot, 0.1, 0.1, 0, 0, PAPER, 1, 6);
          }
          return {
            blocks: new Float32Array(blocks),
            rings: new Float32Array(rings),
            decals: new Float32Array(decals),
            overs: new Float32Array(overs),
            groundZ: -TILE_H
          };
        };
        s.spot = (at) => {
          if (typeof at !== "number") return at[2] ? [at[0] + 0.5, at[1], 0] : [at[0], at[1] + GAP, -TILE_H];
          const a = actors[at];
          const [R, , h] = RADII[skin[at]];
          return [a.x, a.y - R * 0.86, a.z + h];
        };
        s.fit = (w, h, [l, t, r, b]) => ({
          scale: Math.min(
            (r - l) / (C.w + 0.6),
            (b - t) / ((C.h + 0.4) * Math.cos(TILT) + 0.55),
            clamp(Math.min(h > w ? w * 1.6 : w, h * 1.6) / 11, 84, 150)
          ),
          ox: (l + r - w) / 2,
          oy: (t + b - h) / 2
        });
        s.camera = (w, h, lens) => {
          const cam = camera({ cx: (C.w - 1) / 2, cy: (C.h - 1) / 2, tilt: TILT, w, h, ...lens });
          cam.bounds = [-0.6, -0.6, C.w - 0.4, C.h - 0.4];
          return cam;
        };
        s.under = (cam, q) => C.cells.some(({ x, y }) => {
          const [l, t] = cam.project(x - GAP, y - GAP, 0.5);
          const [r, b] = cam.project(x + GAP, y + GAP, -TILE_H);
          return r > q.left && l < q.right && b > q.top && t < q.bottom;
        });
        return s;
      }
      return { RADII, createScene };
    })();
    $m["levels.js"] = (() => {
      const canon = (...late) => late.map((delay) => ({ kind: "canon", delay }));
      const inv = (delay) => [{ kind: "canon", delay, mirror: "v" }];
      const crab = (delay) => [{ kind: "crab", delay, mirror: "both" }];
      const contra = (delay) => [{ kind: "canon", delay, mirror: "both" }];
      const turn = (delay) => [{ kind: "canon", delay, mirror: "turn" }];
      const slow = (delay) => [{ kind: "slow", delay }];
      const quick = (delay) => [{ kind: "canon", delay, stride: 2 }];
      const loop = (delay) => [{ kind: "loop", delay }];
      const LEVELS = [
        // ---------- 第一章 卡农：它晚几拍，照你按的键走一遍 ----------
        {
          id: "c1",
          ch: "canon",
          name: "慢一拍",
          par: 3,
          keys: [1, 2, -3],
          echo: canon(1),
          grid: ["...", "   ", "..."],
          start: [[0, 0], [0, 2]],
          mark: [[1, 0], [2, 2]],
          hint: "你先到了也别停。再往前走一步，看回声走到哪儿。"
        },
        // →→←
        {
          id: "c2",
          ch: "canon",
          name: "隔墙",
          par: 5,
          keys: [2, 1],
          echo: canon(1),
          grid: ["   ..", ". .. ", ". .  "],
          start: [[0, 2], [2, 2]],
          mark: [[0, 2], [4, 0]],
          hint: "它要往哪走，你就往哪按。前面是墙也照按：人不动，它照样走。"
        },
        // ↑→↑→↓
        {
          id: "c3",
          ch: "canon",
          name: "放它进来",
          par: 6,
          keys: [2, 1],
          echo: canon(1),
          grid: [".  ", "A.a", " . "],
          start: [[1, 2], [0, 0]],
          mark: [[1, 2], [1, 1]],
          tags: [[[2, 1], "踏板"], [[0, 1], "桥"]],
          hint: "它要先往下，再往右。这两下你站在踏板上按：撞着墙，人不动。"
        },
        // ↑→↓→←↓
        {
          id: "c4",
          ch: "canon",
          name: "送行",
          par: 6,
          keys: [2, 1],
          echo: canon(2),
          grid: ["a.A..", "    ."],
          start: [[0, 0], [0, 0]],
          mark: [[4, 1], [0, 0]],
          note: "回声这次慢两拍。它要走的路也不画了，你自己看。",
          hint: "门关了也能敲，它在里面听得见。"
        },
        // →→→←→↓
        {
          id: "c5",
          ch: "canon",
          name: "敲门",
          par: 7,
          keys: [1, 2, -2],
          echo: canon(2),
          grid: [".  ", ".A ", "a.."],
          start: [[0, 0], [0, 0]],
          mark: [[0, 0], [2, 2]],
          hint: "路过那座桥的时候，敲一下试试。"
        },
        // ↓→↓→↑←↑
        {
          id: "c6",
          ch: "canon",
          name: "音叉",
          par: 8,
          keys: [2, 1],
          echo: canon(2),
          grid: [". .", "...", " . "],
          start: [[0, 0], [2, 0]],
          mark: [[2, 0], [0, 0]],
          hint: "三岔口下面那格不是死路。"
        },
        // ↓→↓←←↑→↑
        {
          id: "c7",
          ch: "canon",
          name: "左边那间",
          par: 11,
          keys: [2, 1],
          echo: canon(2),
          grid: [" A ", "...", " . ", " a ", " . "],
          start: [[1, 4], [1, 4]],
          mark: [[1, 4], [0, 1]],
          hint: "从右边回来也要按一次左，留给它用。"
        },
        // ↑↑↑↑↓→↑←↓↓↓
        // ---------- 第二章 倒影：上下反着走 ----------
        {
          id: "i1",
          ch: "inv",
          name: "分头走",
          par: 4,
          keys: [1, 2],
          echo: inv(1),
          grid: ["...", ". .", "..."],
          start: [[0, 1], [0, 1]],
          mark: [[2, 0], [2, 2]],
          hint: "你走上面那条，看它走哪条。"
        },
        // ↑→→↑（2 种）
        {
          id: "i2",
          ch: "inv",
          name: "锁着的门",
          par: 5,
          keys: [2, 1],
          echo: inv(1),
          grid: ["A.", ". ", ". ", "a."],
          start: [[0, 1], [0, 1]],
          mark: [[1, 0], [1, 3]],
          hint: "这块踏板该由谁去踩？"
        },
        // ↑↑→↑→
        {
          id: "i3",
          ch: "inv",
          name: "都上楼",
          par: 4,
          keys: [2, 1],
          echo: inv(1),
          grid: ["...", " . "],
          start: [[1, 1], [1, 1]],
          mark: [[0, 0], [2, 0]],
          hint: "它上楼的时候，你往哪边按？"
        },
        // ↓→↑←
        {
          id: "i4",
          ch: "inv",
          name: "踩着就断",
          par: 4,
          keys: [2, 1],
          echo: inv(1),
          grid: [".", "a", ".", "1", "."],
          start: [[0, 2], [0, 2]],
          mark: [[0, 1], [0, 4]],
          note: "双框的桥反过来：有人踩着踏板，它就断。",
          learn: ["双框的桥", "反过来：有人踩着踏板，它就断。"],
          hint: "你踩在踏板上，它的桥就没了。先走开一点。"
        },
        // ↑↑↑↓
        {
          id: "i5",
          ch: "inv",
          name: "缺个角",
          par: 7,
          keys: [2, 1],
          echo: inv(1),
          grid: ["..1", "a ."],
          start: [[0, 1], [0, 1]],
          mark: [[0, 1], [2, 1]],
          hint: "看看谁站在踏板上，桥是什么样。"
        },
        // ↓→↑→↑←↓
        {
          id: "i6",
          ch: "inv",
          name: "音叉之二",
          par: 7,
          keys: [2, 1],
          echo: inv(1),
          grid: [". .", "...", " . "],
          start: [[0, 0], [2, 0]],
          mark: [[2, 0], [0, 0]],
          note: "还是那把音叉，换了一种回声。",
          hint: "先别急着走，送它一程。"
        },
        // ↑←←↓→→↑
        {
          id: "i7",
          ch: "inv",
          name: "小坑",
          par: 10,
          keys: [1, 2],
          echo: inv(2),
          grid: ["...a", " A  "],
          start: [[0, 0], [0, 0]],
          mark: [[0, 0], [3, 0]],
          hint: "那座桥不通向哪里，但站在里面能撞墙。"
        },
        // →→→←←↓→→↑←
        // ---------- 第三章 逆行：把你上一小节倒着走回去 ----------
        {
          id: "r1",
          ch: "crab",
          name: "脚印",
          par: 4,
          keys: [1, 3],
          echo: crab(2),
          grid: [". ", ". ", "..", " ."],
          start: [[1, 3], [0, 2]],
          mark: [[0, 0], [1, 3]],
          hint: "往前走就行。看看它走的是哪条路。"
        },
        // ↑←↑↑
        {
          id: "r2",
          ch: "crab",
          name: "台阶",
          par: 5,
          keys: [1, 3, -3],
          echo: crab(2),
          grid: [". .. ", ".  ..", ".    ", ".    "],
          start: [[0, 0], [4, 1]],
          mark: [[0, 3], [2, 0]],
          hint: "一节两下，它先走你后按的那一下。"
        },
        // ↓→↓→↓
        {
          id: "r3",
          ch: "crab",
          name: "出门回家",
          par: 5,
          keys: [1, 3],
          echo: crab(2),
          grid: [". ", ". ", ". ", ". ", ".."],
          start: [[0, 2], [0, 2]],
          mark: [[0, 2], [1, 4]],
          hint: "它拐弯的那一下，要按在一节的最后。"
        },
        // ↑↑↓←↓
        {
          id: "r4",
          ch: "crab",
          name: "一进一出",
          par: 8,
          keys: [2, 1],
          echo: crab(2),
          grid: ["..   ", " A..a", "..   "],
          start: [[0, 0], [4, 1]],
          mark: [[2, 1], [0, 2]],
          hint: "它过了桥先往下拐。这一下你什么时候按？"
        },
        // →↓→→→↑←←
        {
          id: "r5",
          ch: "crab",
          name: "擦肩",
          par: 8,
          keys: [3, 1],
          echo: crab(3),
          grid: [".    ", "A...a", ".    "],
          start: [[2, 1], [0, 0]],
          mark: [[0, 2], [2, 1]],
          hint: "一节的最后一下，它马上就走。那时你还踩着踏板。"
        },
        // →→↑←←←←↓
        {
          id: "r6",
          ch: "crab",
          name: "音叉之三",
          par: 6,
          keys: [2, 1],
          echo: crab(2),
          grid: [". .", "...", " . "],
          start: [[0, 0], [2, 0]],
          mark: [[2, 0], [0, 0]],
          hint: "出发之前，先替它按好头两步。"
        },
        // →↑↓→→↑
        {
          id: "r7",
          ch: "crab",
          name: "井",
          par: 10,
          keys: [2, 1],
          echo: crab(2),
          grid: ["...", " A ", " . ", " . ", " a "],
          start: [[0, 0], [1, 4]],
          mark: [[1, 0], [2, 0]],
          hint: "桥上站着人，桥就不会收。"
        },
        // ↓→↓↑↓↓←↓↑↑
        // ---------- 第四章 赋格：两个回声 ----------
        {
          id: "f1",
          ch: "fugue",
          name: "靠拢",
          par: 4,
          keys: [2, 1, -5, 2],
          echo: canon(1, 2),
          grid: [".", ".", ".", ".", "."],
          start: [[0, 0], [0, 4], [0, 3]],
          mark: [[0, 1], [0, 2], [0, 3]],
          hint: "你一步就能到，难的是最底下那个蓝环。"
        },
        // ↓↑↑↓
        {
          id: "f2",
          ch: "fugue",
          name: "排队过桥",
          par: 7,
          keys: [3, 1, -2, 2],
          echo: canon(1, 2),
          grid: [".   ", "a   ", ".A  ", " .a."],
          start: [[0, 2], [0, 1], [0, 0]],
          mark: [[1, 3], [3, 3], [2, 3]],
          hint: "看看谁要去最里面，就让谁先过桥。"
        },
        // ↓↓→↓→→↓
        {
          id: "f3",
          ch: "fugue",
          name: "挪挪脚",
          par: 7,
          keys: [1, 3, -2, 3],
          echo: canon(1, 2),
          grid: [".  ", "1.a", ".  "],
          start: [[2, 1], [1, 1], [0, 0]],
          mark: [[2, 1], [0, 0], [1, 1]],
          hint: "有人踩着踏板，双框的桥就断着。"
        },
        // ←↓←→↑↑→
        {
          id: "f4",
          ch: "fugue",
          name: "四格三人",
          par: 6,
          keys: [3, 1, -7, 2],
          echo: canon(1, 2),
          grid: ["a.", ".A"],
          start: [[1, 0], [0, 0], [0, 1]],
          mark: [[0, 0], [0, 1], [1, 0]],
          hint: "「右」撞了桥也没白按，想想谁会听到。"
        },
        // ↓←→↑↓↑
        {
          id: "f5",
          ch: "fugue",
          name: "接力",
          par: 9,
          keys: [1, 3, -5, 3],
          echo: canon(1, 2),
          grid: [" a ", "...", " A ", " . "],
          start: [[0, 1], [1, 1], [1, 3]],
          mark: [[1, 1], [1, 3], [0, 1]],
          hint: "蓝环要过桥，得有人替它踩。那个人又怎么过来？"
        },
        // →↑↑↑←↓←↓→
        {
          id: "f6",
          ch: "fugue",
          name: "音叉之四",
          par: 9,
          keys: [2, 1],
          echo: [...inv(1), ...crab(2)],
          grid: [". .", "...", " . "],
          start: [[0, 0], [2, 0], [1, 2]],
          mark: [[2, 0], [1, 2], [0, 0]],
          hint: "蓝环要走「下、左、下」，轮到你按就是「上、左、上」。"
        },
        // ↓→↑→←↓↑→↑
        {
          id: "f7",
          ch: "fugue",
          name: "会车",
          par: 9,
          keys: [2, 1, -3, 5],
          echo: [...canon(1), ...inv(2)],
          grid: [".....", "  .  "],
          start: [[1, 0], [3, 0], [4, 0]],
          mark: [[3, 0], [4, 0], [1, 0]],
          hint: "按「下」的时候，他们两个只有一个会掉进坑里。"
        },
        // ←↓←←←↑→→→
        // ---------- 终曲 ----------
        // 棋盘就是「送行」。回声是玩家当时按下的键，你站到回声的位置上。take = 没有录音时用的那一卷
        {
          id: "end",
          ch: "coda",
          name: "二重奏",
          tape: "c4",
          take: "RRRLRD",
          rule: "它照从前的你走",
          note: "这回你是环。圆顶是从前的你，照着你解「送行」那次的走法走。",
          spare: "这回你是环。圆顶照着备好的一份「送行」的走法走。",
          hint: "它要过桥的时候，你得踩着踏板。最后你还得站回踏板上。"
        },
        // ---------- 第五章 反行：你往哪边走，它就往对面走 ----------
        {
          id: "n1",
          ch: "contra",
          name: "半路碰上",
          par: 5,
          keys: [1, 2],
          echo: contra(1),
          grid: [".  ", ".. ", " .."],
          start: [[0, 0], [2, 2]],
          mark: [[2, 2], [0, 0]],
          hint: "它头一步得往左走。这一下，在你这边是撞墙。"
        },
        // →↓→↓→
        {
          id: "n2",
          ch: "contra",
          name: "借过",
          par: 5,
          keys: [1, 3, -3],
          echo: contra(1),
          grid: [". ", "1.", " .", "a."],
          start: [[0, 0], [0, 3]],
          mark: [[1, 2], [0, 3]],
          note: "双框的桥又来了：有人踩着踏板，它反而断。",
          hint: "它踩着踏板，你的桥就断着。撞撞墙，让它走开一步再回来。"
        },
        // ←→↓→↓
        {
          id: "n3",
          ch: "contra",
          name: "跺脚",
          par: 6,
          keys: [3, 2],
          echo: contra(1),
          grid: [". ", ". ", "..", ". ", ".."],
          start: [[0, 2], [1, 4]],
          mark: [[0, 2], [0, 0]],
          hint: "它要爬四层楼，你就得往下按四下。站在哪儿按，自己才不会动？"
        },
        // →↓↓↓↓←
        {
          id: "n4",
          ch: "contra",
          name: "你先请",
          par: 8,
          keys: [1, 3],
          echo: contra(1),
          grid: ["...", ".  ", "..."],
          start: [[0, 0], [2, 0]],
          mark: [[0, 2], [2, 2]],
          hint: "往下的路只有左边那一列。你往右走，它才会走到左边来。"
        },
        // →→↑↑←←↓↓
        {
          id: "n5",
          ch: "contra",
          name: "断了一级",
          par: 9,
          keys: [2, 3],
          echo: contra(1),
          grid: [".  ", ".A ", " ..", "  a"],
          start: [[0, 0], [2, 2]],
          mark: [[2, 2], [0, 0]],
          hint: "踏板就在它下面一格。想想你往哪边按，它才会下去踩。"
        },
        // ↑↓→↓→↓→↓↑
        {
          id: "n6",
          ch: "contra",
          name: "音叉之五",
          par: 7,
          keys: [2, 1],
          echo: contra(1),
          grid: [". .", "...", " . "],
          start: [[0, 0], [2, 0]],
          mark: [[2, 0], [0, 0]],
          hint: "先别动身。在原地撞墙，把它一路叫到你脚下。"
        },
        // ↑→→↓→→↑（3 种）
        {
          id: "n7",
          ch: "contra",
          name: "顶住",
          par: 10,
          keys: [2, 1, -7],
          echo: contra(1),
          grid: ["a   ", ".   ", ".   ", "..A."],
          start: [[0, 3], [3, 3]],
          mark: [[3, 3], [0, 3]],
          hint: "你下楼的时候，它一直往上顶。让它顶在桥上，桥就断不了。"
        },
        // ↑↑↑→↓↓↓→→→
        // ---------- 第六章 转调：方向转个弯，上变右、右变下、下变左、左变上 ----------
        {
          id: "m1",
          ch: "turn",
          name: "横着走",
          par: 4,
          keys: [1, 3],
          echo: turn(1),
          grid: ["... ", " ..."],
          start: [[2, 0], [1, 1]],
          mark: [[0, 0], [3, 1]],
          hint: "它要往右，你就往上撞墙：你不动，它照样走。"
        },
        // ↑↑←←
        {
          id: "m2",
          ch: "turn",
          name: "慢走不送",
          par: 5,
          keys: [3, 1],
          echo: turn(1),
          grid: ["..  ", " .. ", "  ..", "   ."],
          start: [[0, 0], [1, 1]],
          mark: [[0, 0], [3, 3]],
          hint: "只管把它下楼的四步按完。你自己顶多挪开一格，最后正好回家。"
        },
        // ↑→↑→←
        {
          id: "m3",
          ch: "turn",
          name: "大一号",
          par: 6,
          keys: [3, 1],
          echo: turn(1),
          grid: [".. ", "...", "  .", " .."],
          start: [[0, 1], [0, 1]],
          mark: [[0, 1], [1, 3]],
          hint: "它拐的弯比你大一号。多出来的两格，要你撞着墙替它按。"
        },
        // ↑↑→→↓←
        {
          id: "m4",
          ch: "turn",
          name: "占座",
          par: 7,
          keys: [2, 3],
          echo: turn(1),
          grid: [". ", "..", "..", ". "],
          start: [[1, 2], [1, 2]],
          mark: [[0, 0], [0, 3]],
          hint: "先去它的靶子上把它叫过来。你再往上走，它只会顶着墙。"
        },
        // ←↓→→↑↑↑
        {
          id: "m5",
          ch: "turn",
          name: "家门口",
          par: 8,
          keys: [2, 1],
          echo: turn(1),
          grid: ["...", ". .", ". .", "..."],
          start: [[2, 3], [0, 0]],
          mark: [[0, 0], [2, 3]],
          hint: "离靶子还差一步先停下。站上去以后，右边就没有墙可撞了。"
        },
        // ←←↑↑→→→↑
        {
          id: "m6",
          ch: "turn",
          name: "音叉之六",
          par: 8,
          keys: [2, 1],
          echo: turn(2),
          grid: [". .", "...", " . "],
          start: [[0, 0], [2, 0]],
          mark: [[2, 0], [0, 0]],
          note: "回声这次慢两拍。",
          hint: "路上要往左按一次：它最后往上走的那一步，全靠这一下。"
        },
        // ↓→↓↓←↑→↑（3 种）
        {
          id: "m7",
          ch: "turn",
          name: "扶梯子",
          par: 9,
          keys: [2, 1],
          echo: turn(1),
          grid: [".  ", "A  ", "..a"],
          start: [[0, 2], [2, 2]],
          mark: [[0, 2], [0, 0]],
          hint: "你站在桥上，它才上得去。桥断着的时候，也能当墙撞。"
        },
        // ↑↑↓↑↓↓←←↓
        // ---------- 第七章 慢板：两拍走一步，只学你的单数步 ----------
        {
          id: "s1",
          ch: "slow",
          name: "它住二楼",
          par: 5,
          keys: [2, 1],
          echo: slow(1),
          grid: ["..", ". ", "..", ". "],
          start: [[0, 3], [0, 3]],
          mark: [[1, 0], [1, 2]],
          hint: "它上一层就该拐弯了。那时你还在半路，照样往右按。"
        },
        // ↑↑→↑→
        {
          id: "s2",
          ch: "slow",
          name: "原地踏步",
          par: 6,
          keys: [2, 1],
          echo: slow(1),
          grid: [". ", ". ", "..", " .", " ."],
          start: [[0, 1], [0, 2]],
          mark: [[0, 0], [1, 4]],
          hint: "单数步下去，双数步上来，它就只学到下去。"
        },
        // →↑↓↑↓↑
        {
          id: "s3",
          ch: "slow",
          name: "它不着急",
          par: 6,
          keys: [1, 2],
          echo: slow(1),
          grid: [" .   ", "a..A."],
          start: [[1, 1], [1, 1]],
          mark: [[4, 1], [1, 0]],
          hint: "它踩上踏板要站两拍，够你走到桥上。"
        },
        // ←→→→↑→
        {
          id: "s4",
          ch: "slow",
          name: "桥上歇脚",
          par: 7,
          keys: [1, 2, -7],
          echo: slow(1),
          grid: ["a   ", "..A.", "  . "],
          start: [[1, 1], [3, 1]],
          mark: [[2, 2], [3, 1]],
          hint: "它会在桥上歇一拍，够你从踏板赶过来。"
        },
        // ←↑←↓→→↓
        {
          id: "s5",
          ch: "slow",
          name: "错开一步",
          par: 9,
          keys: [1, 2],
          echo: slow(1),
          grid: [".    ", "...  ", ". ...", ".   ."],
          start: [[0, 3], [1, 1]],
          mark: [[4, 3], [0, 0]],
          hint: "你的路照走就行。出发前先撞一下墙，它学到的那几步就全换了。"
        },
        // ←↑↑→→↓→→↓
        {
          id: "s6",
          ch: "slow",
          name: "音叉之七",
          par: 9,
          keys: [2, 1],
          echo: slow(1),
          grid: [". .", "...", " . "],
          start: [[0, 0], [2, 0]],
          mark: [[2, 0], [0, 0]],
          hint: "「左」按在单数步给它学，「右」按在双数步留给自己。"
        },
        // ↓→←→←→↑→↑（10 种）
        {
          id: "s7",
          ch: "slow",
          name: "叫它起床",
          par: 9,
          keys: [1, 2, -7],
          echo: slow(1),
          easy: true,
          grid: ["A.", ". ", "a ", ". ", ". ", ".."],
          start: [[1, 5], [1, 0]],
          mark: [[1, 5], [0, 1]],
          hint: "站在踏板上叫它出门。回家路上你下三步，它只跟着下一步。"
        },
        // ←↑↑↑←↓↓↓→
        // ---------- 第八章 快板：一步走两格，第二格走不通就只走一格 ----------
        {
          id: "q1",
          ch: "quick",
          name: "它腿长",
          par: 3,
          keys: [2, 1],
          echo: quick(1),
          grid: [".  ", ".  ", "..."],
          start: [[0, 0], [0, 0]],
          mark: [[0, 0], [2, 2]],
          hint: "它一步能走两格：你下去一格，它就到底了。"
        },
        // ↓→↑
        {
          id: "q2",
          ch: "quick",
          name: "冲过头",
          par: 5,
          keys: [2, 3, -2],
          echo: quick(1),
          grid: [" .  ", "....", " .  ", " .  "],
          start: [[1, 0], [0, 1]],
          mark: [[1, 0], [1, 3]],
          hint: "它在路口停不住，得让它冲到头，再折回来。"
        },
        // →→←↓↑
        {
          id: "q3",
          ch: "quick",
          name: "自己开门",
          par: 5,
          keys: [2, 1],
          echo: quick(1),
          grid: ["A.", ". ", "a ", ". ", "A."],
          start: [[0, 2], [1, 0]],
          mark: [[0, 2], [1, 4]],
          hint: "下面那座桥不用你管，它踩着踏板就冲过去了。"
        },
        // ←↓↓→↑
        {
          id: "q4",
          ch: "quick",
          name: "踩刹车",
          par: 6,
          keys: [3, 2, -3],
          echo: quick(1),
          grid: [".  ", ".  ", "1.a", ".  ", ".  "],
          start: [[0, 0], [0, 0]],
          mark: [[1, 2], [0, 3]],
          note: "双框的桥又来了：有人踩着踏板，它反而断。",
          hint: "你踩着踏板，桥就断了，它往上只走得了一格。"
        },
        // ↓↓→→↑←
        {
          id: "q5",
          ch: "quick",
          name: "拐不进来",
          par: 7,
          keys: [1, 2],
          echo: quick(1),
          grid: [" . ", ".. ", " ..", " . "],
          start: [[0, 1], [0, 1]],
          mark: [[1, 3], [1, 0]],
          hint: "它一冲就过了岔口，旁边那间你拐得进，它拐不进。"
        },
        // →↓→↑↑←↓
        {
          id: "q6",
          ch: "quick",
          name: "音叉之八",
          par: 7,
          keys: [2, 1],
          echo: quick(1),
          grid: [". .", "...", " . "],
          start: [[0, 0], [2, 0]],
          mark: [[2, 0], [0, 0]],
          hint: "中间那一排，它一步就冲过去了，往左按一下就够。"
        },
        // ↓→→←↑→↑（2 种）
        {
          id: "q7",
          ch: "quick",
          name: "留它看家",
          par: 10,
          keys: [3, 2, -7],
          echo: quick(1),
          grid: [".   ", "....", "   ."],
          start: [[0, 0], [0, 0]],
          mark: [[3, 2], [0, 0]],
          hint: "它退得比你快，先到家门口。你撞一下墙，它就进去了。"
        },
        // ↓→→→←←↑→→↓
        // ---------- 第九章 固定低音：学会你头几步，一直反复 ----------
        {
          id: "g1",
          ch: "ground",
          name: "头也不回",
          par: 5,
          keys: [2, 1],
          echo: loop(2),
          grid: [".", ".", ".", ".", ".", "."],
          start: [[0, 3], [0, 0]],
          mark: [[0, 2], [0, 3]],
          hint: "它学会的两步会一直走下去。以后你掉头，它也不跟着。"
        },
        // ↓↓↑↑↑
        {
          id: "g2",
          ch: "ground",
          name: "爬楼梯",
          par: 8,
          keys: [2, 1],
          echo: loop(2),
          grid: [".   ", "..  ", " .. ", "  .."],
          start: [[0, 1], [3, 3]],
          mark: [[3, 3], [0, 0]],
          hint: "楼梯一级一级都一样。教会它上一级，它自己就爬到顶。"
        },
        // ←↑↓→↓→↓→
        {
          id: "g3",
          ch: "ground",
          name: "老是推门",
          par: 7,
          keys: [1, 3],
          echo: loop(2),
          grid: [".   ", ".   ", ".   ", "a.A."],
          start: [[0, 0], [3, 3]],
          mark: [[0, 0], [1, 3]],
          hint: "教会它往左推门，它会隔一拍推一次。你只管去踩踏板。"
        },
        // ←↓↓↓↑↑↑
        {
          id: "g4",
          ch: "ground",
          name: "来回踩",
          par: 8,
          keys: [1, 2],
          echo: loop(2),
          grid: ["A..", ".  ", "a.."],
          start: [[1, 0], [1, 2]],
          mark: [[2, 2], [1, 2]],
          hint: "桥断着，也先去撞一下。看看它学了这一下，会踩到哪儿。"
        },
        // ←→←←↓↓→→
        {
          id: "g5",
          ch: "ground",
          name: "串门",
          par: 9,
          keys: [2, 1],
          echo: loop(3),
          grid: ["..", ". ", "..", ". ", ".."],
          start: [[1, 0], [1, 2]],
          mark: [[1, 4], [1, 0]],
          hint: "它要走四步，你只能教三步。中间撞墙的那两下不碍事。"
        },
        // ←↑→←↓↓↓↓→
        {
          id: "g6",
          ch: "ground",
          name: "音叉之九",
          par: 8,
          keys: [2, 1],
          echo: loop(4),
          grid: [". .", "...", " . "],
          start: [[0, 0], [2, 0]],
          mark: [[2, 0], [0, 0]],
          hint: "前四步照它要走的路来，后四步再走自己的。"
        },
        // ↓←←↑↓→→↑
        {
          id: "g7",
          ch: "ground",
          name: "换岗",
          par: 11,
          keys: [3, 1],
          echo: loop(3),
          grid: ["a    ", "...A.", "   . "],
          start: [[2, 1], [0, 0]],
          mark: [[2, 1], [3, 2]],
          hint: "它走下踏板的那一步，到了桥上还要再用一次。"
        },
        // ↓→→←←←←↑↓→→
        // 第二首终曲：棋盘是「桥上歇脚」。那回回声慢，这回换你站到它的位置上，一步走两格
        {
          id: "coda2",
          ch: "coda2",
          name: "追上来",
          tape: "s4",
          take: "LULDRRD",
          stride: 2,
          rule: "它照从前的你走，你一步走两格",
          note: "这回你是环，一步走两格。圆顶是从前的你，照着你解「桥上歇脚」那次的走法走。",
          spare: "这回你是环，一步走两格。圆顶照着备好的一份「桥上歇脚」的走法走。",
          hint: "趁它踩着踏板，先冲过桥来。等它要过桥，就轮到你去踩。"
        },
        // ---------- 第十章 休止：站在休止格上按的键，它听不见 ----------
        {
          id: "p1",
          ch: "rest",
          name: "坐过站",
          par: 4,
          keys: [2, 1],
          echo: canon(1),
          grid: [". ", "_.", "..", " ."],
          start: [[0, 0], [0, 0]],
          mark: [[1, 3], [0, 2]],
          hint: "你在休止格上拐弯，它听不见，就不会跟着你拐。"
        },
        // ↓→↓↓
        {
          id: "p2",
          ch: "rest",
          name: "溜回家",
          par: 5,
          keys: [2, 1],
          echo: canon(1),
          grid: [".  ", "._ ", " .."],
          start: [[0, 0], [0, 1]],
          mark: [[0, 0], [2, 2]],
          hint: "把它送到半路，你就从休止格溜回来。"
        },
        // →↓→←↑
        {
          id: "p3",
          ch: "rest",
          name: "去对面喊",
          par: 6,
          keys: [2, 1],
          echo: canon(1),
          grid: [" . ", "_..", " . "],
          start: [[1, 0], [1, 2]],
          mark: [[0, 1], [1, 0]],
          hint: "站在休止格上撞墙，它听不见。换一头再撞。"
        },
        // ↓→↑↑←←
        {
          id: "p4",
          ch: "rest",
          name: "兜一圈",
          par: 6,
          keys: [1, 3],
          echo: canon(1),
          grid: [". ", "..", "._", ".."],
          start: [[1, 2], [1, 3]],
          mark: [[0, 0], [1, 3]],
          hint: "它总要走开的。别拦它，让它兜一圈转回原地。"
        },
        // ↑←↑→↓↑
        {
          id: "p5",
          ch: "rest",
          name: "别出声",
          par: 8,
          keys: [1, 3],
          echo: canon(1),
          grid: [".   ", "A   ", ".._ ", " ..a"],
          start: [[1, 2], [2, 2]],
          mark: [[0, 0], [1, 2]],
          hint: "从休止格出来那一步它没听见，会在踏板上多站一拍。"
        },
        // ↓→↑←←↑←↑
        {
          id: "p6",
          ch: "rest",
          name: "音叉之十",
          par: 9,
          keys: [2, 1],
          echo: canon(1),
          grid: [". .", "...", " _ "],
          start: [[0, 0], [2, 0]],
          mark: [[2, 0], [0, 0]],
          hint: "坑里按的，它听不见。这回换它下坑，你从上面过去。"
        },
        // ↓←↓→→↑←↑↑（3 种）
        {
          id: "p7",
          ch: "rest",
          name: "原路请回",
          par: 11,
          keys: [2, 1],
          echo: canon(1),
          grid: [" .", " _", "..", ". ", ". "],
          start: [[0, 3], [0, 3]],
          mark: [[1, 0], [0, 4]],
          hint: "从休止格往上那步它听不见。你上上下下，它只往下走。"
        },
        // ↑→↑↑↓↑←↓↑↓↑
        // ---------- 第十一章 节拍：拍子桥自己通、自己断 ----------
        {
          id: "b1",
          ch: "beat",
          name: "红灯停",
          par: 4,
          keys: [2, 1, -2],
          echo: canon(1),
          grid: [".", "o", ".", "."],
          start: [[0, 3], [0, 3]],
          mark: [[0, 2], [0, 0]],
          hint: "桥拦你一拍，它正好追上来，两个人一起上桥。"
        },
        // ↑↑↑↓
        {
          id: "b2",
          ch: "beat",
          name: "来早了",
          par: 4,
          keys: [2, 1],
          echo: canon(1),
          grid: [".  ", ".  ", "e.."],
          start: [[0, 1], [0, 1]],
          mark: [[0, 0], [2, 2]],
          hint: "你去敲，桥断着；它晚一拍去，桥就通了。"
        },
        // ↓→→↑
        {
          id: "b3",
          ch: "beat",
          name: "撑一拍",
          par: 5,
          keys: [2, 1],
          echo: canon(2),
          grid: [".  ", ".e.", "  ."],
          start: [[0, 1], [0, 1]],
          mark: [[0, 0], [2, 2]],
          hint: "桥上有人就不会断。你在桥上多站一拍，等它上来。"
        },
        // →→↓←↑
        {
          id: "b4",
          ch: "beat",
          name: "过河拆桥",
          par: 6,
          keys: [2, 1],
          echo: canon(1),
          grid: [" . ", " o ", "...", " . ", " . "],
          start: [[0, 2], [2, 2]],
          mark: [[1, 4], [1, 0]],
          hint: "先送它过桥到顶。它学你往下的那一拍，桥得正断着。"
        },
        // ←↑↑→↓↓
        {
          id: "b5",
          ch: "beat",
          name: "一路绿灯",
          par: 8,
          keys: [2, 1],
          echo: canon(1),
          grid: [".p.", " q ", ".r."],
          start: [[0, 0], [2, 0]],
          mark: [[2, 2], [0, 2]],
          hint: "三座桥轮着通。它踩准了头一座，后面两座就一路都通。"
        },
        // →↓←↓↓←↓→
        {
          id: "b6",
          ch: "beat",
          name: "音叉之十一",
          par: 8,
          keys: [2, 1],
          echo: canon(2),
          grid: [". .", "pq.", " . "],
          start: [[0, 0], [2, 0]],
          mark: [[2, 0], [0, 0]],
          hint: "你站在正中那座桥上，桥就不断。替它多撑一拍。"
        },
        // ↓→→←←↑→↑（2 种）
        {
          id: "b7",
          ch: "beat",
          name: "死胡同",
          par: 12,
          keys: [2, 1],
          echo: canon(1),
          grid: ["..  ", " ..o", "..  "],
          start: [[0, 0], [0, 0]],
          mark: [[1, 1], [0, 2]],
          hint: "尽头那座桥哪儿也不通，可它进去一趟，就和你错开了。"
        },
        // →↓→→←↑←↓→↓←←
        // ---------- 第十二章 滑音：滑音格上停不住 ----------
        {
          id: "l1",
          ch: "glide",
          name: "一步到底",
          par: 4,
          keys: [2, 1],
          echo: canon(1),
          grid: [". .", "~ .", "~ .", ". ."],
          start: [[0, 0], [2, 3]],
          mark: [[0, 3], [2, 0]],
          hint: "你一下就能滑到底，不用急。先想想它还要走几格。"
        },
        // ↑↑↑↓
        {
          id: "l2",
          ch: "glide",
          name: "急转弯",
          par: 4,
          keys: [1, 3, -3],
          echo: canon(1),
          grid: [". ", "~.", "~ ", "..", ". "],
          start: [[1, 1], [0, 0]],
          mark: [[1, 3], [0, 4]],
          hint: "前面是墙，人就停在滑音格上，这时才能拐弯。"
        },
        // ↓←↓→
        {
          id: "l3",
          ch: "glide",
          name: "抄底",
          par: 5,
          keys: [1, 2, -7],
          echo: canon(1),
          grid: [" . ", ".~.", "...", " . "],
          start: [[0, 1], [2, 1]],
          mark: [[1, 0], [1, 3]],
          hint: "从旁边踩上去，只会滑到对面。要去上面，就得从下面进。"
        },
        // ↓←↓→↑
        {
          id: "l4",
          ch: "glide",
          name: "龟兔赛跑",
          par: 6,
          keys: [2, 1, -7],
          echo: slow(1),
          grid: ["...", "~  ", "..."],
          start: [[2, 0], [0, 2]],
          mark: [[2, 2], [0, 0]],
          hint: "它只要听见一次「上」就滑到顶。这一下得按在单数步。"
        },
        // ←←↓→↑→
        {
          id: "l5",
          ch: "glide",
          name: "它坐滑梯",
          par: 7,
          keys: [1, 2],
          echo: inv(1),
          grid: [" . ", " ~ ", "...", " . ", " . "],
          start: [[0, 2], [0, 2]],
          mark: [[1, 0], [2, 2]],
          hint: "它往回滑只要一拍。就在这一拍，你往右撞一下墙，它接着就拐弯。"
        },
        // →↓↓↑→↑↑
        {
          id: "l6",
          ch: "glide",
          name: "音叉之十二",
          par: 7,
          keys: [2, 1],
          echo: canon(2),
          grid: [". .", "a~1", " . "],
          start: [[0, 0], [2, 0]],
          mark: [[2, 0], [0, 0]],
          note: "双框的桥又来了：有人踩着踏板，它反而断。",
          hint: "刚踩过踏板，对面那座桥还断着，你就停在正中。"
        },
        // ↓→↓←↑→↑
        {
          id: "l7",
          ch: "glide",
          name: "进去坐坐",
          par: 9,
          keys: [1, 2],
          echo: canon(1),
          grid: ["...", ".~ ", "..."],
          start: [[0, 0], [0, 2]],
          mark: [[2, 2], [0, 0]],
          hint: "正中那格，它横着进去停得住，竖着进去就滑过去。"
        },
        // ↑→→←↓→↑←→
        // ---------- 第十三章 弓法：弓法格不能逆着箭头走 ----------
        {
          id: "w1",
          ch: "bow",
          name: "不许倒车",
          par: 3,
          keys: [1, 3, -3],
          echo: canon(1),
          grid: ["..>."],
          start: [[1, 0], [0, 0]],
          mark: [[3, 0], [0, 0]],
          hint: "它会跟着你出来，得叫它退回去，又不能自己跟着退。"
        },
        // →←→
        {
          id: "w2",
          ch: "bow",
          name: "别跟来",
          par: 4,
          keys: [1, 3, -7],
          echo: canon(1),
          grid: [".  ", ".  ", ".. ", ".v."],
          start: [[1, 2], [2, 3]],
          mark: [[0, 0], [0, 3]],
          hint: "它想跟你上楼，脚下箭头朝下，上不来。还得叫它接着往前走。"
        },
        // ←↑←↑
        {
          id: "w3",
          ch: "bow",
          name: "单行道",
          par: 6,
          keys: [2, 1],
          echo: canon(1),
          grid: [".  ", "...", "^.v"],
          start: [[2, 1], [0, 0]],
          mark: [[2, 1], [0, 1]],
          hint: "你得绕一圈才回得来。它也要绕一圈，你在拐角先替它按两下。"
        },
        // ↓→↓←↑→
        {
          id: "w4",
          ch: "bow",
          name: "拦它一下",
          par: 7,
          keys: [2, 1],
          echo: canon(1),
          grid: ["a< ", ".. ", "..A", " . "],
          start: [[0, 2], [0, 1]],
          mark: [[1, 3], [0, 0]],
          hint: "箭头拦它一下，它多踩一拍踏板；绕过去再回来就顺了。"
        },
        // ↑→↓→↑←↓
        {
          id: "w5",
          ch: "bow",
          name: "踱步",
          par: 8,
          keys: [1, 2],
          echo: canon(1),
          grid: [".  ", ".  ", "v  ", ".  ", "..."],
          start: [[0, 0], [0, 1]],
          mark: [[0, 0], [2, 4]],
          hint: "你只在头两格里来回走，看看它退不退得回来。"
        },
        // ↓↑↓↑↓→→↑
        {
          id: "w6",
          ch: "bow",
          name: "音叉之十三",
          par: 9,
          keys: [2, 1],
          echo: turn(2),
          grid: [". .", "_v_", " . "],
          start: [[0, 0], [2, 0]],
          mark: [[2, 0], [0, 0]],
          note: "休止格又来了：站在上面按的，它听不见。",
          hint: "它只要走四步。你多按的那几下，都站在休止格上按，它就听不见。"
        },
        // →↓↑↓→←→→↑
        {
          id: "w7",
          ch: "bow",
          name: "电话亭",
          par: 11,
          keys: [1, 3],
          echo: canon(1),
          grid: [". ", ". ", ".>", ".."],
          start: [[0, 0], [0, 3]],
          mark: [[0, 3], [0, 0]],
          hint: "站在弓法格上，左右和上面都走不动，正好替它按。"
        },
        // ↓↓→←↑↑↑↓←↑↓
        // ---------- 第十四章 反复：两个记号格是通的 ----------
        {
          id: "d1",
          ch: "segno",
          name: "脚下有门",
          par: 4,
          keys: [3, 1],
          echo: canon(1),
          grid: [". ", "@ ", ".@"],
          start: [[0, 0], [0, 2]],
          mark: [[0, 2], [0, 0]],
          hint: "你站在记号格上别走开。它一踩过来，就从上面那个出去。"
        },
        // ↓→↑←
        {
          id: "d2",
          ch: "segno",
          name: "去去就回",
          par: 5,
          keys: [1, 2],
          echo: canon(1),
          grid: [". . ", "@ @.", ". . "],
          start: [[2, 0], [3, 1]],
          mark: [[2, 0], [2, 2]],
          hint: "记号格挡在路上，穿不过去。先陪它去对面，再一起回来。"
        },
        // ←↓↑↓↑
        {
          id: "d3",
          ch: "segno",
          name: "白走一步",
          par: 6,
          keys: [1, 2],
          echo: canon(1),
          grid: [".  ", ". .", ".@@"],
          start: [[2, 1], [0, 0]],
          mark: [[0, 0], [2, 1]],
          hint: "两个记号格挨着：从这个走到那个，人还在原地。"
        },
        // ↓↓→←↑↑
        {
          id: "d4",
          ch: "segno",
          name: "地下通道",
          par: 6,
          keys: [1, 3],
          echo: canon(1),
          grid: [" a ", " @ ", ".A.", " @ ", " . "],
          start: [[1, 4], [0, 2]],
          mark: [[1, 4], [2, 2]],
          hint: "两个记号格是条地道：你从桥底下钻到对面，替它踩住踏板。"
        },
        // ↑↑→→↓↓
        {
          id: "d5",
          ch: "segno",
          name: "换行",
          par: 10,
          keys: [3, 1, -2],
          echo: canon(1),
          grid: [".  ", "..@", "@..", "  ."],
          start: [[0, 0], [2, 3]],
          mark: [[2, 3], [0, 0]],
          hint: "它一路往上就能到家。找个往上走不动的地方，替它往上按。"
        },
        // ↓→↑↑↑↑→→→↓
        {
          id: "d6",
          ch: "segno",
          name: "音叉之十四",
          par: 6,
          keys: [2, 1],
          echo: canon(1),
          grid: [". .", "@..", " @ "],
          start: [[0, 0], [2, 0]],
          mark: [[2, 0], [0, 0]],
          hint: "坑里的记号格通到左边。它想往左，就让它掉下去。"
        },
        // ↓←↓↑→↑
        {
          id: "d7",
          ch: "segno",
          name: "环岛",
          par: 9,
          keys: [2, 1],
          echo: canon(1),
          grid: [".   ", "@1a@", ".   "],
          start: [[0, 0], [0, 0]],
          mark: [[0, 0], [0, 2]],
          note: "加演。双框的桥又来了：有人踩着踏板，它反而断。",
          hint: "往右走到头，又从左边出来。别急着回家，陪它多绕一圈。"
        },
        // ↓←→→→→↓→↑
        // ---------- 第十五章 复对位：踩上换位格，你和它当场对调 ----------
        {
          id: "z1",
          ch: "double",
          name: "走错门",
          par: 3,
          keys: [3, 1, -2],
          echo: canon(1),
          grid: [". .", "x .", ".  ", ".  "],
          start: [[0, 0], [2, 1]],
          mark: [[2, 0], [0, 3]],
          hint: "你的靶子在它那边，它的靶子在你这边，先换过来再说。"
        },
        // ↓↓↑
        {
          id: "z2",
          ch: "double",
          name: "来接我",
          par: 5,
          keys: [2, 1],
          echo: canon(1),
          grid: [".  .", ". x.", ".  ."],
          start: [[0, 0], [3, 2]],
          mark: [[3, 0], [0, 2]],
          hint: "你这边没有换位格，可它踩上去也算。"
        },
        // ↑←↓→↑
        {
          id: "z3",
          ch: "double",
          name: "挤一挤",
          par: 5,
          keys: [2, 1],
          echo: canon(1),
          grid: [".x.", " . ", " . ", " . "],
          start: [[0, 0], [2, 0]],
          mark: [[1, 3], [2, 0]],
          hint: "两个人同一拍踩上换位格，换了也等于没换。"
        },
        // ←→↓↓↓
        {
          id: "z4",
          ch: "double",
          name: "留个话",
          par: 5,
          keys: [2, 1],
          echo: canon(2),
          grid: ["  .", "  .", " x.", " . ", ".. "],
          start: [[1, 3], [1, 4]],
          mark: [[0, 4], [2, 0]],
          hint: "它慢两拍：你踩换位格之前按的那一下，它换过去才走。"
        },
        // →↑↑↓←
        {
          id: "z5",
          ch: "double",
          name: "里应外合",
          par: 8,
          keys: [2, 1],
          echo: canon(1),
          grid: ["x  ", ".  ", "A  ", ".a.", " . "],
          start: [[1, 4], [0, 1]],
          mark: [[1, 4], [2, 3]],
          hint: "它踩上换位格的那一拍，你该站在哪儿？"
        },
        // ↑↑↓↓↓↑→↓
        {
          id: "z6",
          ch: "double",
          name: "音叉之十五",
          par: 9,
          keys: [2, 1],
          echo: loop(1),
          grid: [". .", ".x.", " x "],
          start: [[0, 0], [2, 0]],
          mark: [[2, 0], [0, 0]],
          hint: "它只学你第 1 步。教会它往上，横着走就全靠换位格。"
        },
        // ↑↓→↓←↓←→↑
        {
          id: "z7",
          ch: "double",
          name: "回马枪",
          par: 11,
          keys: [2, 1],
          echo: canon(1),
          grid: ["..   ", " .x. ", "   .."],
          start: [[0, 0], [0, 0]],
          mark: [[4, 2], [0, 0]],
          hint: "它回家要往左走，你得从右边踩上换位格。"
        },
        // →↓→←→↓→←↑←→
        // 第三首终曲：棋盘是「反复」章的音叉。黄环是从前的你，蓝环是你的回声，三个人都要踩一回记号格
        {
          id: "coda3",
          ch: "coda3",
          name: "对位",
          tape: "d6",
          take: "DLDURU",
          rule: "蓝环慢你 1 拍；黄环照从前的你走",
          start: [[2, 0], [2, 1]],
          mark: [[0, 1], [2, 1]],
          echo: canon(1),
          note: "最后一把音叉。黄环是从前的你，照着你解这张棋盘那次的走法走。",
          spare: "最后一把音叉。黄环照着备好的一份走法走。",
          hint: "你要停在左边的记号格上，得从坑里那个踩进去。"
        }
      ];
      return { LEVELS };
    })();
    $m["course.js"] = (() => {
      const { LEVELS } = $m["levels.js"];
      const { compile, initial, step, won, key } = $m["core.js"];
      const { solve } = $m["solve.js"];
      const { store } = $m["store.js"];
      const { GUIDED } = $m["guide.js"];
      const VOLUMES = [
        { no: "第一卷", name: "回声" },
        { no: "第二卷", name: "变奏" },
        { no: "第三卷", name: "记号" }
      ];
      const CHAPTERS = {
        canon: { vol: 0, no: "第一章", name: "卡农", line: "刚才你先走，它慢一拍照着走。\n音乐里，这叫卡农。" },
        inv: { vol: 0, no: "第二章", name: "倒影", line: "你往上，它往下。" },
        crab: { vol: 0, no: "第三章", name: "逆行", line: "你走几步，它再把这几步倒着走回去。" },
        fugue: { vol: 0, no: "第四章", name: "赋格", line: "又来了一个回声。" },
        coda: { vol: 0, no: "终曲", name: "二重奏", line: "这一次，你是回声。" },
        contra: { vol: 1, no: "第五章", name: "反行", line: "你往哪边走，它就往对面走。" },
        turn: { vol: 1, no: "第六章", name: "转调", line: "你往上，它往右。\n它的方向，整个转了四分之一圈。" },
        slow: { vol: 1, no: "第七章", name: "慢板", line: "你走两步，它才走一步。" },
        quick: { vol: 1, no: "第八章", name: "快板", line: "你走一步，它一口气走两步。" },
        ground: { vol: 1, no: "第九章", name: "固定低音", line: "你开头的几步，它学会了，\n就一直反复走下去。" },
        coda2: { vol: 1, no: "第二卷终曲", name: "追上来", line: "这一次，你也是回声。" },
        rest: { vol: 2, no: "第十章", name: "休止", line: "你站在休止格上，它就听不见。" },
        beat: { vol: 2, no: "第十一章", name: "节拍", line: "桥跟着拍子，通一下，断一下。" },
        glide: { vol: 2, no: "第十二章", name: "滑音", line: "踩上去就一直滑，\n滑到平地或者撞墙才停。" },
        bow: { vol: 2, no: "第十三章", name: "弓法", line: "格子上画着箭头：\n能顺着走，不能逆着来。" },
        segno: { vol: 2, no: "第十四章", name: "反复", line: "踩上一个记号格，\n人就从另一个出来。" },
        double: { vol: 2, no: "第十五章", name: "复对位", line: "不管谁踩上换位格，\n你和它都当场对调。" },
        coda3: { vol: 2, no: "第三卷终曲", name: "对位", line: "你、回声，和从前的你。" }
      };
      const NEED = 4;
      const levelOf = (id) => LEVELS.find((l) => l.id === id);
      const chapterOf = (l) => CHAPTERS[l.ch];
      const isCoda = (ch) => ch.startsWith("coda");
      const modeOf = (l) => {
        var _a;
        return (_a = { coda: "canon", coda2: "quick", coda3: "fugue" }[l.ch]) != null ? _a : l.ch;
      };
      const chaptersIn = (vol) => Object.keys(CHAPTERS).filter((ch) => CHAPTERS[ch].vol === vol && !isCoda(ch));
      const codaOf = (vol) => LEVELS.find((l) => isCoda(l.ch) && CHAPTERS[l.ch].vol === vol);
      const inVolume = (vol) => LEVELS.filter((l) => CHAPTERS[l.ch].vol === vol);
      const numberOf = (l) => LEVELS.indexOf(l) + 1;
      const two = (l) => String(numberOf(l)).padStart(2, "0");
      const inChapter = (ch) => LEVELS.filter((l) => l.ch === ch);
      const solved = (l) => !!store.data.solved[l.id];
      const led = (l) => GUIDED.includes(l.id) && !solved(l);
      const fork = (ch) => inChapter(ch).find((l) => l.name.startsWith("音叉"));
      function isExtra(l) {
        const all = inChapter(l.ch);
        const at = all.indexOf(fork(l.ch));
        return at >= 0 && all.indexOf(l) > at;
      }
      const encoreOf = (l) => l === fork(l.ch) && inChapter(l.ch).find((q) => isExtra(q) && !solved(q)) || null;
      const PATHWAY = Object.keys(CHAPTERS).filter((ch) => !isCoda(ch));
      const chapterNo = (ch) => PATHWAY.indexOf(ch) + 1;
      function chapterOpen(ch) {
        if (isCoda(ch)) {
          const { vol } = CHAPTERS[ch];
          return chaptersIn(vol).every((c) => solved(fork(c))) && solved(levelOf(codaOf(vol).tape));
        }
        const i = PATHWAY.indexOf(ch);
        return i === 0 || chapterOpen(PATHWAY[i - 1]) && inChapter(PATHWAY[i - 1]).filter(solved).length >= NEED;
      }
      const unlocked = (l) => store.data.opts.all || solved(l) || chapterOpen(l.ch);
      function lockOf(l) {
        if (isCoda(l.ch)) {
          const { name } = levelOf(l.tape);
          return "这一卷各章的「音叉」".concat(name.startsWith("音叉") ? "" : "和「".concat(name, "」"), "都解开才开");
        }
        const c = PATHWAY.find((c2) => inChapter(c2).filter(solved).length < NEED);
        return "先在「".concat(CHAPTERS[c].name, "」里再解开 ").concat(NEED - inChapter(c).filter(solved).length, " 关");
      }
      function nextAfter(l, again = false) {
        var _a, _b, _c;
        const beside = LEVELS[numberOf(l)];
        if (again && beside && unlocked(beside)) return beside;
        const free = LEVELS.filter((q) => q !== l && !solved(q) && unlocked(q));
        const main = free.filter((q) => !isExtra(q));
        const near = main.filter((q) => chapterOf(q).vol === chapterOf(l).vol);
        const pool = (_a = [near, main, free].find((a) => a.length)) != null ? _a : [];
        return (_c = (_b = pool.find((q) => numberOf(q) > numberOf(l))) != null ? _b : pool[0]) != null ? _c : null;
      }
      const LONGEST = 16;
      function trim(C, path) {
        const states = [initial(C)];
        const out = [];
        for (const u of path) {
          const { S } = step(C, states.at(-1), u);
          const back = states.findIndex((q) => key(C, q) === key(C, S));
          if (back >= 0) {
            states.length = back + 1;
            out.length = back;
          } else {
            states.push(S);
            out.push(u);
          }
        }
        return out;
      }
      const swap = ([a, b]) => [b, a];
      function stage(l, keys) {
        const { grid, start, mark } = levelOf(l.tape);
        const tape = { kind: "tape", keys };
        if (!l.echo) return { ...l, grid, start: swap(start), mark: swap(mark), echo: [tape] };
        return { ...l, grid, start: [...l.start, start[0]], mark: [...l.mark, mark[0]], echo: [...l.echo, tape] };
      }
      const parFor = (l, keys) => {
        const C = compile(stage(l, keys));
        return solve(C, initial(C)).len;
      };
      function idle(l, keys) {
        const C = compile(stage(l, keys));
        let S = initial(C);
        while (S.t < keys.length && !won(C, S)) S = step(C, S, 0).S;
        return won(C, S);
      }
      function recording(l) {
        var _a, _b;
        const kept = (_a = store.log(l.id)) == null ? void 0 : _a.tape;
        if (kept) return kept;
        const C = compile(levelOf(l.tape));
        const mine = [store.firstPath(l.tape), store.path(l.tape)].filter(Boolean).map((path) => trim(C, path));
        const fits = (path) => path.length <= LONGEST && !idle(l, path) && parFor(l, path) > 0;
        return (_b = mine.find(fits)) != null ? _b : [...l.take].map((c) => "URDL".indexOf(c));
      }
      let dealt = null;
      function deal(l) {
        if (!l.tape) return { L: l, C: compile(l), skin: [0, 1, 2], rows: [0, 1, 2] };
        const from = levelOf(l.tape);
        const keys = recording(l);
        const same = (p) => p && trim(compile(from), p).join("") === keys.join("");
        const spare = keys.map((d) => "URDL"[d]).join("") === l.take && ![store.firstPath(l.tape), store.path(l.tape)].some(same);
        const id = l.id + keys.join("") + spare;
        if ((dealt == null ? void 0 : dealt.id) === id) return dealt;
        const L = stage(l, keys);
        if (spare) Object.assign(L, { lent: true, note: l.spare, rule: l.rule.replace("从前的你", "备好的走法") });
        L.par = parFor(l, keys);
        const duo = { skin: [1, 0], rows: [1, 0], origin: compile(from), late: from.echo[0].delay };
        dealt = { id, L, C: compile(L), ...l.echo ? { skin: [0, 1, 2], rows: [0, 1, 2] } : duo };
        return dealt;
      }
      const parOf = (l) => deal(l).L.par;
      function checkSave() {
        let fixed = false;
        for (const l of LEVELS) {
          if (!solved(l)) continue;
          const { C } = deal(l);
          const wins = (path) => {
            let S = initial(C);
            for (const u of path) S = step(C, S, u).S;
            return won(C, S);
          };
          const kept = store.data.solved[l.id];
          if (!wins(store.path(l.id))) delete store.data.solved[l.id];
          else if (!wins(store.firstPath(l.id))) kept.a = kept.p;
          else continue;
          fixed = true;
        }
        if (fixed) store.save(true);
      }
      const TURNED = { v: "，上下反着走", both: "，方向全反", turn: "，方向右转" };
      const how = (f) => {
        var _a, _b;
        if (f.kind === "crab") return "".concat(f.delay, " 拍一节，倒着走回去");
        if (f.kind === "loop") return "学完你".concat(f.delay > 1 ? "前 ".concat(f.delay) : "第 1", " 步，就一直反复").concat((_a = TURNED[f.mirror]) != null ? _a : "");
        return "慢 ".concat(f.delay, " 拍").concat(f.kind === "slow" ? "，两拍走一步" : f.stride > 1 ? "，一步走两格" : "").concat((_b = TURNED[f.mirror]) != null ? _b : "");
      };
      function ruleOf(l) {
        if (l.rule) return l.rule;
        const [f, g] = l.echo;
        const say = (who, f2) => who + (f2.kind === "crab" ? " " : "") + how(f2);
        if (g) return say("蓝环", f) + ([f, g].some((q) => q.mirror || q.kind !== "canon" || q.stride) ? "；" : "，") + say("黄环", g);
        if (f.kind === "crab") return "".concat(f.delay, " 拍一节，回声把上一节倒着走回去");
        if (f.kind === "loop") return "回声".concat(how(f));
        const more = f.kind === "slow" ? "；只学你的单数步" : f.mirror === "turn" ? "；你往上，它往右" : "";
        return "回声慢你".concat(how(f).slice(1)).concat(more);
      }
      const SIGN = {
        rest: "你站在休止格上，它就听不见",
        beat: "拍子桥自己通，自己断",
        glide: "滑音格上，前面没墙就停不住",
        bow: "弓法格不能逆着走",
        segno: "两个记号格是通的",
        double: "谁踩上换位格，你俩都对调"
      };
      const signOf = (l) => {
        var _a;
        return (_a = SIGN[l.ch]) != null ? _a : "";
      };
      const noteOf = (l) => {
        var _a;
        return (_a = l.note) != null ? _a : !isExtra(l) ? "" : l.easy ? "加演，跳过也行。" : "加演。难一点，跳过也行。";
      };
      return { VOLUMES, CHAPTERS, levelOf, chapterOf, isCoda, modeOf, chaptersIn, codaOf, inVolume, numberOf, two, inChapter, solved, led, isExtra, encoreOf, chapterNo, chapterOpen, unlocked, lockOf, nextAfter, trim, deal, parOf, checkSave, ruleOf, signOf, noteOf, LEVELS };
    })();
    $m["music.js"] = (() => {
      const { trace } = $m["core.js"];
      const mod = (a, n) => (a % n + n) % n;
      const pc = (m) => mod(m, 12);
      const MODES = {
        canon: {
          name: "宫",
          tonic: 60,
          semis: [0, 2, 4, 7, 9],
          bpm: 116,
          gong: 0,
          home: "C",
          land: [0, 2, 3],
          pre: { G: 2, F: 1.5, Dm: 0.6, Am: 0, Em: -0.5, C: -3 },
          end: [0, 7],
          sus: [5, 4]
        },
        inv: {
          name: "商",
          tonic: 62,
          semis: [0, 2, 5, 7, 10],
          bpm: 104,
          gong: 10,
          home: "Dm",
          land: [0, 3],
          pre: { C: 2, Am: 1.6, G: 1.4, F: 0.4, Em: 0, Dm: -3 },
          end: [2, 9],
          sus: [4, 2]
        },
        crab: {
          name: "羽",
          tonic: 57,
          semis: [0, 3, 5, 7, 10],
          bpm: 92,
          gong: 3,
          home: "Am",
          land: [0, 1, 3],
          pre: { G: 2, Em: 1.8, Dm: 1.2, F: 0.9, C: 0.2, Am: -3 },
          end: [9, 4],
          sus: [2, 0]
        },
        fugue: {
          name: "徵",
          tonic: 55,
          semis: [0, 2, 5, 7, 9],
          bpm: 124,
          gong: 5,
          home: "G",
          land: [0, 3],
          pre: { Dm: 2, C: 1.8, F: 1.6, Am: 0.6, Em: -0.3, G: -3 },
          end: [7, 2],
          sus: [0, 11]
        }
      };
      const like = (mode, bpm) => ({ ...MODES[mode], bpm });
      const JUE = {
        name: "角",
        tonic: 64,
        semis: [0, 3, 5, 8, 10],
        bpm: 108,
        gong: 8,
        home: "Em",
        land: [0, 1, 3],
        pre: { Am: 2, F: 1.8, G: 1.6, Dm: 1.2, C: 0.6, Em: -3 },
        end: [4, 7],
        sus: [9, 7]
      };
      Object.assign(MODES, {
        contra: JUE,
        turn: like("fugue", 112),
        slow: like("crab", 88),
        quick: like("canon", 138),
        ground: like("inv", 100),
        rest: like("crab", 96),
        beat: like("canon", 126),
        glide: like("fugue", 106),
        bow: like("inv", 116),
        segno: { ...JUE, bpm: 118 },
        double: like("canon", 120)
      });
      const CHORDS = {
        C: { i: 0, b: 0, p: [4, 7, 2], fit: [3, 1, 3, 3, 1.5] },
        Dm: { i: 1, b: 2, p: [9, 0, 7], fit: [2, 3, 1, 1, 3] },
        Em: { i: 2, b: 4, p: [7, 2, 9], fit: [-1, 2, 3, 3, 0] },
        F: { i: 3, b: 5, p: [9, 0, 4], fit: [3, 1, 1.5, 1.5, 3] },
        G: { i: 4, b: 7, p: [2, 9, 0], fit: [0.5, 3, 1, 3, 1] },
        Am: { i: 5, b: 9, p: [0, 4, 7], fit: [3, 0, 3, 2, 3] }
      };
      for (const m of Object.values(MODES)) m.chords = CHORDS;
      const NAMES = Object.keys(CHORDS);
      const PENTA = [0, 2, 4, 7, 9];
      const MOVE = [-1.2, 0.6, 0.2, 1, 0.4, 0.7, 0.1];
      const gongOf = (M) => pc(M.tonic + M.gong);
      const fitOf = (M, midi, c) => CHORDS[c].fit[PENTA.indexOf(pc(midi - gongOf(M)))];
      const INV = /* @__PURE__ */ new Set(["v", "both"]);
      const DROP = (V) => V > 2 ? [0, -7, 5] : [0, -5];
      const keyboard = (f, step) => {
        const k = [];
        const s = INV.has(f == null ? void 0 : f.mirror) ? -1 : 1;
        for (let d = 0; d < 4; d++) k[f ? f.map[d] : d] = s * step[d];
        return k;
      };
      function cadence(M, finals, lands) {
        const g = gongOf(M);
        const last = finals.map((m) => pc(m - g));
        const tones = [...M.end];
        let sus = M.sus;
        if (last.includes(pc(sus[1])) && pc(sus[0] - sus[1]) === 1) sus = [2, 0];
        if (!lands) {
          for (const p of last)
            if (!tones.includes(p)) {
              tones.push(p);
              sus = null;
            }
        }
        const goal = sus && near(64, pc(g + sus[1]));
        return {
          name: M.home,
          tones: tones.map((x) => pc(g + x)),
          bass: near(40, pc(g + CHORDS[M.home].b)),
          pad: tones.map((x, i) => {
            var _a;
            return near((_a = [55, 62, 66][i]) != null ? _a : 60, pc(g + x));
          }),
          sus: sus && [goal + pc(sus[0] - sus[1]), goal]
        };
      }
      function tuning(C, mode, [up, right, ...shift] = ((_a) => (_a = C.L.keys) != null ? _a : [2, 1])()) {
        const step = [up, right, -up, -right];
        const M = MODES[mode];
        const c = C.cells;
        const keys = [null, ...C.voices].map((f) => keyboard(f, step));
        const kb = (k, i, o) => k[1] * (c[i].x - c[o].x) + k[0] * (c[o].y - c[i].y);
        const semi = (d) => 12 * Math.floor(d / 5) + M.semis[mod(d, 5)];
        const lead = c.map((_, i) => kb(step, i, C.mark[0]));
        const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
        const drop = shift.length ? [0, ...shift] : DROP(C.start.length);
        const degs = [lead];
        let strict = null;
        C.voices.forEach((f, k) => {
          const v = k + 1;
          if (keys[v].every((x, d2) => x === step[d2])) {
            degs.push(lead.map((d2) => d2 + drop[v]));
            return;
          }
          const own = c.map((_, i) => kb(keys[v], i, C.start[v]));
          const base = (INV.has(f.mirror) ? -1 : 1) * lead[C.start[0]];
          const q = Math.round((avg(lead) + drop[v] - avg(own) - base) / 5);
          const d = own.map((x) => x + base + 5 * q);
          const fix = [0, 1, -1, 2, -2].find((j) => M.land.includes(mod(d[C.mark[v]] + j, 5)));
          strict = fix === 0;
          degs.push(d.map((x) => x + fix));
        });
        const mids = lead.map(semi);
        const m = avg(mids);
        let oct = Math.round((67 - (M.tonic + m)) / 12) * 12;
        while (M.tonic + oct + Math.min(...mids) < 50) oct += 12;
        while (M.tonic + oct + Math.max(...mids) > 91) oct -= 12;
        const T = M.tonic + oct;
        const table = degs.map((a) => a.map((d) => T + semi(d)));
        const lands = C.mark.every((p, v) => !v || M.land.includes(mod(degs[v][p], 5)));
        return {
          mode,
          tonic: T,
          strict,
          lands,
          midi: table[0],
          table,
          degs,
          at: (v, i) => table[v][i],
          ghost: (v, i, d) => T + semi(degs[v][i] + keys[v][d]),
          end: cadence(
            M,
            C.mark.slice(1).map((p, k) => table[k + 1][p]),
            lands
          )
        };
      }
      function bars(T, seg, crab) {
        const Z = T - 1;
        const out = [];
        if (crab) for (let s = 0; s < Z; s += seg) out.push([s, Math.min(s + seg, Z)]);
        else {
          for (let e = Z, k = 0; e > 0; k++) {
            const w = seg === 4 && k < 2 ? 2 : seg;
            const s = Math.max(0, e - w);
            out.unshift([s, e, w]);
            e = s;
          }
          if (out.length > 1 && out[0][1] - out[0][0] < out[0][2]) out.shift();
        }
        out.push([Z, T]);
        return out;
      }
      function harmonise(notes, T, mode, seg, crab = false) {
        const M = MODES[mode];
        const S = bars(T, seg, crab);
        const n = S.length;
        const W = [1, 0.7, 0.6];
        const loc = S.map(
          ([s, e]) => NAMES.map((c) => {
            let a = 0;
            let d = 0;
            for (const q of notes)
              if (q.beat >= s && q.beat < e) {
                const w = W[q.voice] * (q.bump ? 0.5 : 1) * (q.beat === s ? 1.5 : 1);
                a += w * fitOf(M, q.stand, c);
                d += w;
              }
            return d ? a / d : 1;
          })
        );
        const go = (k, p, c) => k === n - 1 ? M.pre[NAMES[p]] : MOVE[mod(c - p, 7)];
        const home = NAMES.indexOf(M.home);
        const grow = (row, move, here) => NAMES.map((_, c) => {
          const b = row.map((r, p) => ({ s: r.s + move(p, c), p: r.p })).reduce((x, y) => y.s > x.s ? y : x);
          return { s: b.s + here(c), p: [...b.p, c] };
        });
        const top = (row) => row.reduce((a, b) => b.s > a.s ? b : a).p;
        let path;
        if (crab) {
          const half = Math.ceil(n / 2);
          const both = (j, c) => loc[j][c] + (2 * j === n - 1 ? 0 : loc[n - 1 - j][c]);
          let row = NAMES.map((_, c) => ({ s: c === home ? both(0, c) : -1e9, p: [c] }));
          for (let j = 1; j < half; j++)
            row = grow(
              row,
              (p, c) => go(j, p, c) + go(n - j, c, p),
              (c) => both(j, c)
            );
          if (n % 2 === 0) row.forEach((r, c) => r.s += go(n / 2, c, c));
          const first = top(row);
          path = S.map((_, k) => first[Math.min(k, n - 1 - k)]);
        } else {
          let row = NAMES.map((_, c) => ({ s: loc[0][c] + (c === home ? 1.5 : c === 2 ? -1 : 0), p: [c] }));
          for (let k = 1; k < n; k++)
            row = grow(
              row,
              (p, c) => go(k, p, c),
              (c) => k === n - 1 && c !== home ? -1e9 : loc[k][c]
            );
          path = top(row);
        }
        return S.map(([s], k) => ({ beat: s, name: NAMES[path[k]] }));
      }
      const near = (p, t) => {
        let b = t;
        for (let m = t; m < 90; m += 12) if (Math.abs(m - p) < Math.abs(b - p)) b = m;
        return b;
      };
      function lay(ch, g, prev = [55, 60, 65]) {
        const o = CHORDS[ch].p.map((x) => {
          const t = pc(g + x);
          return [48, 60].map((b) => b + t).filter((m) => m >= 52 && m <= 70);
        });
        let best;
        let bc = 1e9;
        for (const a of o[0])
          for (const b of o[1])
            for (const c of o[2]) {
              const v = [a, b, c].sort((x, y) => x - y);
              let k = v.reduce((s, m, i) => s + Math.abs(m - prev[i]), 0);
              if (v[1] - v[0] < 3) k += v[0] < 60 ? 30 : 2;
              if (v[2] - v[1] < 3) k += v[1] < 60 ? 30 : 2;
              if (v[2] - v[0] > 14) k += 4;
              if (k < bc) {
                bc = k;
                best = v;
              }
            }
        return best;
      }
      function pickChord(mode, midis, prev) {
        const M = MODES[mode];
        const g = gongOf(M);
        let best = null;
        NAMES.forEach((c, j) => {
          let s = prev ? MOVE[mod(j - NAMES.indexOf(prev), 7)] * 0.5 : 0;
          midis.forEach((m, i) => {
            s += fitOf(M, m, c) * (0.5 + 0.5 * (i + 1) / midis.length) / midis.length;
          });
          if (!best || s > best.s) best = { s, name: c };
        });
        return { name: best.name, bass: near(40, pc(g + CHORDS[best.name].b)), pad: lay(best.name, g) };
      }
      function voicing(mode, name) {
        const g = gongOf(MODES[mode]);
        return { bass: near(40, pc(g + CHORDS[name].b)), pad: lay(name, g) };
      }
      const consonant = (a, b) => [0, 3, 4, 5, 7, 8, 9].includes(pc(Math.abs(a - b)));
      function compose(C, path, mode, tune = tuning(C, mode), skin = [0, 1, 2]) {
        var _a;
        const M = MODES[mode];
        const bt = trace(C, path);
        const T = path.length;
        const Z = T - 1;
        const notes = [];
        const crabs = C.voices.find((f2) => f2.kind === "crab");
        const crab = !!crabs;
        const f = (_a = crabs != null ? crabs : C.voices.find((f2) => f2.delay)) != null ? _a : {};
        const g = gongOf(M);
        const seg = crab ? f.delay : f.delay === 3 ? 3 : T <= 9 ? 2 : 4;
        const off = crab ? 0 : Z % seg;
        bt.forEach(
          (b, t) => b.act.forEach((a, v) => {
            if (a.d < 0) return;
            const mute = a.bump && t < Z;
            const stand = tune.at(v, a.to);
            notes.push({
              beat: t,
              who: v,
              voice: skin[v],
              midi: mute ? tune.ghost(v, a.from, a.d) : stand,
              stand,
              bump: a.bump,
              mute,
              d: a.d,
              src: a.src,
              vel: (mute ? 0.5 : 0.82) * (mod(t - off, seg) === 0 ? 1.12 : 1) * [1, 0.7, 0.96][skin[v]] * (t === Z ? 1.1 : 1)
            });
          })
        );
        for (let v = 0; v < C.start.length; v++) {
          let run = 0;
          for (const q of notes.filter((q2) => q2.who === v)) {
            run = q.mute ? run + 1 : 0;
            if (run > 1) q.vel *= Math.max(0.45, 1 - 0.22 * (run - 1));
          }
        }
        const list = harmonise(notes, T, mode, seg, crab);
        let prev;
        const chords = list.map((c) => {
          const h = CHORDS[c.name];
          prev = lay(c.name, g, prev);
          return { ...c, tones: h.p.map((x) => pc(g + x)), bass: near(40, pc(g + h.b)), pad: prev };
        });
        chords.pop();
        const end = { ...tune.end, beat: Z };
        let ok = 0;
        let all = 0;
        for (let t = 0; t < T; t++) {
          const h = notes.filter((q) => q.beat === t);
          for (let i = 0; i < h.length; i++)
            for (let j = i + 1; j < h.length; j++) {
              all++;
              if (consonant(h[i].stand, h[j].stand)) ok++;
            }
        }
        const gift = notes.filter((q) => q.who && q.src >= 0 && !q.bump && bt[q.src].act[0].bump).length;
        return { mode, tune, gift, beats: T, bpm: M.bpm, notes, chords, end, off, seg, consonance: all ? ok / all : 1 };
      }
      return { MODES, CHORDS, tuning, harmonise, pickChord, voicing, consonant, compose };
    })();
    $m["piece.js"] = (() => {
      const document = $m["dom.js"].document;
      const { LOOKS } = $m["looks.js"];
      const { trace } = $m["core.js"];
      const { compose, tuning } = $m["music.js"];
      const { sheet, blankSheet, coverSheet, caption, TRIO } = $m["poster.js"];
      const { store } = $m["store.js"];
      const { deal, chapterOf, modeOf, numberOf, inChapter, isCoda, levelOf, unlocked, solved } = $m["course.js"];
      const { press } = $m["view.js"];
      const { hoard } = $m["host.js"];
      const place = (l) => Math.max(
        0,
        inChapter(l.ch).findIndex((q) => q.id === l.id)
      );
      const FIELD = {
        canon: ["blue", "red", "dark"],
        inv: ["blue", "dark", "red"],
        fugue: ["yellow", "blue", "dark", "red"],
        coda: ["dark"],
        crab: ["blue"],
        // 黑纸的几章底色固定，写什么都一样
        contra: ["blue", "red", "dark"],
        turn: ["blue", "dark", "red"],
        slow: ["blue", "red", "dark"],
        quick: ["red", "blue", "dark"],
        ground: ["blue"],
        coda2: ["dark"],
        rest: ["blue", "dark", "red"],
        beat: ["red", "blue", "dark"],
        glide: ["blue", "red", "dark"],
        bow: ["blue", "dark", "red"],
        segno: ["blue"],
        double: ["blue", "red", "dark"],
        coda3: ["blue"]
        // 黄环停在黄靶子上，底色再是黄的就看不清了
      };
      const legs = (a, v) => a.way.slice(1).map((to, i) => v * 1e4 + a.way[i] * 100 + to);
      const lookOf = (l) => LOOKS[l.ch];
      const fieldOf = (l) => {
        var _a;
        return (_a = l.field) != null ? _a : FIELD[l.ch][place(l) % FIELD[l.ch].length];
      };
      const artOf = (l, d = deal(l)) => {
        var _a, _b, _c;
        return { ch: l.ch, alt: place(l), n: (_c = (_b = d.late) != null ? _b : (_a = d.L.echo[0]) == null ? void 0 : _a.delay) != null ? _c : 1 };
      };
      function tuneOf(l, d) {
        if (!d.origin) return tuning(d.C, modeOf(l));
        const t = tuning(d.origin, levelOf(l.tape).ch);
        return {
          ...t,
          table: [t.table[1], t.table[0]],
          at: (v, i) => t.at(1 - v, i),
          ghost: (v, i, u) => t.ghost(1 - v, i, u)
        };
      }
      function manner(echo) {
        var _a;
        if (echo.length === 1) return (_a = { crab: "".concat(echo[0].delay, " 拍一节"), loop: "".concat(echo[0].delay, " 步反复") }[echo[0].kind]) != null ? _a : "慢 ".concat(echo[0].delay, " 拍");
        if (echo.every((f) => f.kind === "canon" && !f.mirror)) return "慢 ".concat(echo.map((f) => f.delay).join("、"), " 拍");
        return echo.map((f) => f.kind === "crab" ? "".concat(f.delay, " 拍逆行") : "慢 ".concat(f.delay, " 拍").concat(f.mirror ? "倒影" : "")).join("、");
      }
      function words(l, d, beats, score, log) {
        var _a;
        const kind = !isCoda(l.ch) ? manner(d.L.echo) : d.L.lent ? "和一份备好的走法" : "和从前的自己";
        const bump = beats.filter((b) => b.act[0].bump).length;
        const [t, sec] = (_a = log == null ? void 0 : log.pause) != null ? _a : [];
        return {
          what: "".concat(chapterOf(l).name, "，").concat(kind, "　").concat(beats.length, " 步"),
          gift: score.gift ? "你撞墙 ".concat(bump, " 次，它走通了 ").concat(score.gift, " 次") : "",
          pause: sec ? "第 ".concat(t + 1, " 步想了 ").concat(sec > 99 ? "".concat(Math.round(sec / 60), " 分钟") : "".concat(sec, " 秒")) : ""
        };
      }
      function pieceOf(l, path = store.path(l.id)) {
        const d = deal(l);
        const tune = tuneOf(l, d);
        const beats = trace(d.C, path);
        const score = compose(d.C, path, modeOf(l), tune, d.skin);
        const log = store.log(l.id);
        const art = artOf(l, d);
        return {
          l,
          ...d,
          path,
          tune,
          beats,
          score,
          log,
          look: lookOf(l),
          no: numberOf(l),
          text: words(l, d, beats, score, log),
          alt: art.alt,
          delay: art.n
        };
      }
      function print(p, w, { reveal = [1, 1, 1], dpr = 1.25, bare = false } = {}) {
        const c = press.printSheet(sheet(w, p, bare), p.look, { dpr, reveal, dot: 4.4, line: 0 });
        if (reveal[1] && !bare) caption(c, p);
        return c;
      }
      const kept = /* @__PURE__ */ new Map();
      let held = 0;
      const forgetThumbs = () => (kept.clear(), held = 0);
      function keep(key, make) {
        const old = kept.get(key);
        const c = old != null ? old : make();
        if (old) kept.delete(key);
        else held += c.width * c.height;
        kept.set(key, c);
        for (const [k, q] of kept) {
          if (held <= hoard || k === key) break;
          held -= q.width * q.height;
          kept.delete(k);
        }
        return c;
      }
      function thumb(l, w = 420, { reveal = [1, 1, 1], bare = false } = {}) {
        const path = store.path(l.id);
        const o = { dpr: w / 210, reveal, bare };
        return keep(
          [l.id, w, path == null ? void 0 : path.join(""), JSON.stringify(store.log(l.id)), unlocked(l), reveal, bare].join("|"),
          () => path ? print(pieceOf(l, path), w, o) : press.printSheet(blankSheet(w, numberOf(l), unlocked(l)), lookOf(l), { ...o, dot: 4.4, line: 0 })
        );
      }
      function cover(ch, no, w) {
        const ls = inChapter(ch);
        const done = ls.filter(solved).length / ls.length;
        return keep(
          [ch, w, done].join("|"),
          () => press.printSheet(coverSheet(w, no, done, TRIO(ch)), LOOKS[ch], { dpr: w / 210, dot: 4.4, line: 0 })
        );
      }
      const copyOf = (c) => {
        const d = document.createElement("canvas");
        d.width = c.width;
        d.height = c.height;
        d.getContext("2d").drawImage(c, 0, 0);
        return d;
      };
      return { legs, lookOf, fieldOf, artOf, tuneOf, pieceOf, print, forgetThumbs, thumb, cover, copyOf };
    })();
    $m["bench.js"] = (() => {
      var _a;
      const { P, now, attempt } = $m["plat.js"];
      const { fine, aside, drop } = $m["glass.js"];
      const { press } = $m["view.js"];
      const { createScene } = $m["scene.js"];
      const { initial, step } = $m["core.js"];
      const { FIELDS, background } = $m["poster.js"];
      const { LEVELS, two } = $m["course.js"];
      const { pieceOf, print, lookOf, fieldOf, artOf } = $m["piece.js"];
      const { gl } = press;
      const pixel = new Uint8Array(4);
      const drain = () => (gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel), pixel);
      function stage(L, C, S, { W, H, dpr, area: a, number, band = 0 }) {
        var _a2;
        const look = lookOf(L);
        const field = fieldOf(L);
        const scene = createScene(C, look);
        scene.set(S);
        const cam = scene.camera(W, H, scene.fit(W, H, a));
        const m = Math.ceil(8 * dpr);
        const bg = background(Math.round(W * dpr) + 2 * m, Math.round(H * dpr) + 2 * m, {
          ...artOf(L),
          field,
          night: look.night,
          cx: (a[0] + a[2]) / 2 * dpr + m,
          cy: (a[1] + a[3]) / 2 * dpr + m,
          unit: Math.min(W, H - band) / 100 * dpr * 0.85,
          plain: false,
          aside: [26, 18],
          number: number && { text: two(L), x: number[0] * dpr + m, y: number[1] * dpr + m, h: number[2] * dpr }
        });
        press.setBackground(bg, m);
        drop(bg);
        const F = FIELDS[field];
        Object.assign(scene, { side: F.side, line: F.line, base: (_a2 = F.hole) != null ? _a2 : F.f });
        return { look, field, scene, cam };
      }
      const flat = [0, 0, 0, 0, 0, 0];
      const draw = ({ scene, cam, look, field }, t, dpr, cut) => press.render({ ...scene.build(t), bgOff: flat, cast: FIELDS[field].cast, cam, look, dpr, print: { off: flat, dotOff: flat, reveal: [1, 1, 1], feed: 0, paperNext: look.paper, grain: 1, flat: 0, cut } });
      function cost(dpr, times = 6) {
        const L = LEVELS[2];
        const { C } = pieceOf(L, []);
        const band = 170;
        return aside(press, Math.round(P.W * dpr), Math.round(P.H * dpr), () => {
          const s = stage(L, C, initial(C), { W: P.W, H: P.H, dpr, area: [20, P.under + 26, P.W - 20, P.H - band - 104], band });
          s.scene.update(1e6, 0.016);
          const once = (i) => draw(s, 1e6 + i * 16, dpr, 1 - band / P.H);
          once(0);
          drain();
          const t = now();
          for (let i = 1; i <= times; i++) once(i);
          drain();
          return (now() - t) / times;
        });
      }
      const scales = () => [.../* @__PURE__ */ new Set([Math.min(3, P.ratio), 2.5, 2, 1.5])].filter((d) => d <= P.ratio && d <= 3);
      const gauge = { ms: 0 };
      function still(id, path, dpr = 1) {
        const [w, h] = [360, 640];
        const [W, H] = [w * dpr, h * dpr];
        const L = LEVELS.find((l) => l.id === id);
        const { C } = pieceOf(L, []);
        let S = initial(C);
        for (const u of path) ({ S } = step(C, S, u));
        return aside(press, W, H, () => {
          const s = stage(L, C, S, { W: w, H: h, dpr, area: [20, 70, 340, 500], number: [18, 30, 46] });
          s.scene.update(1e6, 0.016);
          draw(s, 1e6, dpr, 2);
          const px = new Uint8Array(W * H * 4);
          gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
          return { px, W, H };
        });
      }
      function sheet() {
        const c = print(pieceOf(LEVELS[2], [0, 1, 2, 1, 3, 2]), 360, { dpr: 0.8, bare: true });
        const [W, H] = [c.width, c.height];
        const { data } = c.getContext("2d").getImageData(0, 0, W, H);
        drop(c);
        return { px: data, W, H };
      }
      {
        const base = Math.min(2, P.ratio);
        gauge.ms = attempt("量显卡", () => cost(base), 8);
        const list = scales();
        fine((_a = list.find((d) => gauge.ms * (d / base) ** 2 <= 11)) != null ? _a : list[list.length - 1]);
        console.log("量完显卡：一帧 ".concat(gauge.ms, " 毫秒，画成 ").concat(P.dpr, " 倍"));
      }
      return { drain, cost, scales, gauge, still, sheet };
    })();
    $m["input.js"] = (() => {
      const performance = { now: $m["plat.js"].now };
      const addEventListener = $m["plat.js"].hear;
      const navigator = { getGamepads: $m["plat.js"].pads };
      const MOVE = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 };
      const ACT = {
        KeyZ: "undo",
        Backspace: "undo",
        KeyU: "undo",
        KeyR: "restart",
        KeyH: "hint",
        Escape: "menu",
        Enter: "ok",
        NumpadEnter: "ok",
        Space: "ok",
        KeyM: "mute",
        KeyB: "board",
        KeyN: "echo"
      };
      const DULL = /^(Shift|Control|Alt|Meta|OS|Fn|Caps|Tab|F\d|Print|Scroll|Pause|NumLock|Context|Audio|Volume|Media|Launch|Browser)/;
      const FIRST = 260;
      const NEXT = 150;
      const undoGap = (n) => n < 8 ? 110 : 45;
      function createInput(target, fire) {
        const held = [];
        let timer = 0;
        let run = 0;
        const stop = () => {
          clearTimeout(timer);
          timer = 0;
          run = 0;
        };
        const repeat = (code, first) => {
          clearTimeout(timer);
          timer = setTimeout(
            () => {
              if (held.at(-1) !== code) return;
              run++;
              emit(code, true);
              repeat(code, false);
            },
            code in MOVE ? first ? FIRST : NEXT : first ? 320 : undoGap(run)
          );
        };
        const emit = (code, again) => code in MOVE ? fire("move", MOVE[code], again) : fire(ACT[code], null, again);
        const typing = (e) => {
          var _a, _b;
          return (_b = (_a = e.target) == null ? void 0 : _a.closest) == null ? void 0 : _b.call(_a, "input,select,textarea");
        };
        addEventListener("keydown", (e) => {
          var _a, _b;
          if (e.ctrlKey || e.metaKey || e.altKey) {
            if ((e.ctrlKey || e.metaKey) && e.code === "KeyZ") {
              e.preventDefault();
              fire("undo");
            }
            return;
          }
          if (typing(e) && e.code !== "Escape") return;
          if (!(e.code in MOVE) && !(e.code in ACT)) {
            if (!e.repeat && !DULL.test(e.code)) fire("any");
            return;
          }
          if (((_b = (_a = e.target) == null ? void 0 : _a.closest) == null ? void 0 : _b.call(_a, "button,a,summary")) && /Enter|Space/.test(e.code)) {
            if (e.repeat) e.preventDefault();
            return;
          }
          e.preventDefault();
          if (e.repeat || held.includes(e.code)) return;
          held.push(e.code);
          stop();
          emit(e.code, false);
          if (e.code in MOVE || ACT[e.code] === "undo") repeat(e.code, true);
        });
        addEventListener("keyup", (e) => {
          const i = held.indexOf(e.code);
          if (i >= 0) {
            held.splice(i, 1);
            stop();
            const top = held.at(-1);
            if (top && top in MOVE) repeat(top, true);
          }
        });
        addEventListener("blur", () => {
          held.length = 0;
          at.clear();
          stop();
          drop();
        });
        let p = null;
        const at = /* @__PURE__ */ new Map();
        let most = 0;
        let hold = 0;
        const drop = () => {
          clearTimeout(hold);
          p = null;
        };
        const linger = (ms) => {
          clearTimeout(hold);
          hold = setTimeout(() => {
            if (!p || p.dir < 0) return;
            fire("move", p.dir, true);
            linger(NEXT);
          }, ms);
        };
        target.addEventListener("pointerdown", (e) => {
          if (e.pointerType === "mouse") return;
          const now = performance.now();
          for (const [id, o] of at) if (!o.far && now - o.t > 500) at.delete(id);
          if (!at.size) most = 0;
          const clear = [...at.values()].every((o) => o.far);
          at.set(e.pointerId, { x: e.clientX, y: e.clientY, t: now, far: false });
          most = Math.max(most, at.size);
          try {
            target.setPointerCapture(e.pointerId);
          } catch (e2) {
          }
          drop();
          if (clear) p = { x: e.clientX, y: e.clientY, id: e.pointerId, t: now, dir: -1 };
        });
        target.addEventListener("pointermove", (e) => {
          const o = at.get(e.pointerId);
          if (o && Math.hypot(e.clientX - o.x, e.clientY - o.y) > 24) {
            o.far = true;
            most = 9;
          }
          if (!p || e.pointerId !== p.id) return;
          const dx = e.clientX - p.x;
          const dy = e.clientY - p.y;
          const a = Math.abs(dx);
          const b = Math.abs(dy);
          const far = Math.max(a, b);
          const dir = a > b ? dx > 0 ? 1 : 3 : dy > 0 ? 2 : 0;
          if (dir === p.dir) {
            if (far > 6) {
              p.x = e.clientX;
              p.y = e.clientY;
              linger(300);
            }
            return;
          }
          if (far < 24 || far < Math.min(a, b) * 1.25) return;
          p.dir = dir;
          p.x = e.clientX;
          p.y = e.clientY;
          fire("move", dir, false);
          linger(300);
        });
        target.addEventListener("pointerup", (e) => {
          if (e.pointerType === "mouse") {
            if (e.button === 0) fire("tap", null, false, [e.clientX, e.clientY]);
            return;
          }
          if (at.delete(e.pointerId) && !at.size && most === 2) fire("undo");
          if ((p == null ? void 0 : p.id) !== e.pointerId) return;
          if (p.dir < 0 && performance.now() - p.t < 800)
            fire("tap", null, false, e.pointerType === "pen" ? [e.clientX, e.clientY] : void 0);
          drop();
        });
        target.addEventListener("pointercancel", (e) => {
          if (e.pointerType === "mouse") return;
          at.delete(e.pointerId);
          most = 9;
          drop();
        });
        target.addEventListener("contextmenu", (e) => e.preventDefault());
        let gp = {};
        let raf = 0;
        let stick = -1;
        const poll = () => {
          var _a, _b;
          const g = [...(_b = (_a = navigator.getGamepads) == null ? void 0 : _a.call(navigator)) != null ? _b : []].find(Boolean);
          if (!g) {
            raf = 0;
            return;
          }
          raf = requestAnimationFrame(poll);
          const [x = 0, y = 0] = g.axes;
          const B = (i) => {
            var _a2;
            return (_a2 = g.buttons[i]) == null ? void 0 : _a2.pressed;
          };
          const now = performance.now();
          const a = Math.abs(x);
          const b = Math.abs(y);
          if (Math.max(a, b) < 0.35) stick = -1;
          else if (Math.max(a, b) > 0.6 && Math.max(a, b) > Math.min(a, b) * 1.3)
            stick = a > b ? x > 0 ? 1 : 3 : y > 0 ? 2 : 0;
          const st = {
            0: B(12) || stick === 0,
            1: B(15) || stick === 1,
            2: B(13) || stick === 2,
            3: B(14) || stick === 3,
            undo: B(1) || B(2),
            restart: B(3),
            ok: B(0),
            menu: B(9),
            hint: B(8)
          };
          for (const k in st) {
            const mv = k < 4;
            if (st[k] && !gp[k]) {
              gp[k] = now + (mv ? FIRST : 320);
              mv ? fire("move", +k, false) : fire(k);
            } else if (st[k] && now > gp[k] && (mv || k === "undo")) {
              gp[k] = now + (mv ? NEXT : 110);
              mv ? fire("move", +k, true) : fire(k, null, true);
            } else if (!st[k]) gp[k] = 0;
          }
        };
        addEventListener("gamepadconnected", () => {
          if (!raf) raf = requestAnimationFrame(poll);
          fire("pad");
        });
        return {
          buzz(ms = 40, k = 0.35) {
            var _a, _b, _c, _d, _e, _f;
            const g = [...(_b = (_a = navigator.getGamepads) == null ? void 0 : _a.call(navigator)) != null ? _b : []].find(Boolean);
            (_f = (_d = (_c = g == null ? void 0 : g.vibrationActuator) == null ? void 0 : _c.playEffect) == null ? void 0 : (_e = _d.call(_c, "dual-rumble", { duration: ms, strongMagnitude: k, weakMagnitude: k })).catch) == null ? void 0 : _f.call(_e, () => {
            });
          }
        };
      }
      return { createInput };
    })();
    $m["files.js"] = (() => {
      const { share } = $m["plat.js"];
      const { drop } = $m["glass.js"];
      const FINE = { poster: 1080, wall: 420, side: 2900 };
      const hosted = false;
      const openVault = () => {
      };
      const savePicture = (c) => share(c, () => drop(c));
      const saveWave = () => {
      };
      return { FINE, hosted, openVault, savePicture, saveWave };
    })();
    $m["say.js"] = (() => {
      const { heard, open, readIndex, readAt } = $m["core.js"];
      const WAY = ["上", "右", "下", "左"];
      const SIGN = ["菱形", "双竖", "双横", "斜杠"];
      const signs = (m) => SIGN.filter((_, i) => m >> i & 1);
      const bridgeName = (b) => SIGN[Math.log2(b < 16 ? b : b >> 4)] + (b < 16 ? "桥" : "反桥");
      const doorName = (C, i) => C.bridge[i] ? bridgeName(C.bridge[i]) : "".concat(C.gate[i][0], " 拍一轮的拍子桥");
      const waitFor = (C, i, t) => {
        const [p, k] = C.gate[i];
        return ((k - t) % p + p) % p;
      };
      const floor = (C, i) => {
        const { c } = C.cells[i];
        if (c === "_") return "休止格";
        if (c === "~") return "滑音格";
        if (c === "x") return "换位格";
        if (c === "@") return "记号格，通到".concat(place(C, C.segno[i]));
        return C.bow[i] < 0 ? "" : "弓法格，箭头朝".concat(WAY[C.bow[i]]);
      };
      const place = (C, i) => "第 ".concat(C.cells[i].y + 1, " 行第 ").concat(C.cells[i].x + 1, " 列");
      function names(C) {
        const live = C.voices.filter((f) => f.kind !== "tape").length;
        const tape = !C.L.lent ? "从前的你" : live ? "黄环" : "圆顶";
        return ["你", ...C.voices.map((f, k) => f.kind === "tape" ? tape : live < 2 ? "回声" : ["蓝环", "黄环"][k])];
      }
      function sayStep(C, before, S, act) {
        const N = names(C);
        const out = [];
        const doors = /* @__PURE__ */ new Set();
        act.forEach((a, v) => {
          if (a.d < 0) {
            if (v) out.push("".concat(N[v], "没动"));
            return;
          }
          const far = a.way.length - 1;
          out.push("".concat(N[v], "往").concat(WAY[a.d]).concat(a.bump ? "，走不通" : far > 1 ? "走了 ".concat(far, " 格") : ""));
          if (!a.swap && a.to !== a.way.at(-1)) out.push("从记号到了".concat(place(C, a.to)));
        });
        if (act[0].swap) out.push(act[0].to === act[1].to ? "两人一起踩上换位格，等于没换" : "两人对调了位置");
        if (C.hush[act[0].from]) out.push("这一下回声听不见");
        C.cells.forEach((_, i) => {
          if (!C.bridge[i] && !C.gate[i]) return;
          const now = open(C, i, S);
          if (now !== open(C, i, before)) doors.add(doorName(C, i) + (now ? "通了" : "断了"));
        });
        out.push(...doors);
        S.pos.forEach((p, v) => {
          if (p === C.mark[v] && before.pos[v] !== p) out.push("".concat(N[v], "到位了"));
        });
        return out.join("，") + "。";
      }
      function sayBoard(C, S) {
        const N = names(C);
        const rows = [];
        for (let y = 0; y < C.h; y++) {
          const cs = C.cells.map((c, i) => ({ ...c, i })).filter((c) => c.y === y);
          if (!cs.length) continue;
          rows.push(
            "第 ".concat(y + 1, " 行：") + cs.map((c) => {
              const e = [];
              if (C.pedal[c.i]) e.push(signs(C.pedal[c.i])[0] + "踏板");
              if (C.bridge[c.i]) e.push(bridgeName(C.bridge[c.i]) + (open(C, c.i, S) ? "通着" : "断着"));
              if (C.gate[c.i]) {
                const n = open(C, c.i, S) ? 0 : waitFor(C, c.i, S.t);
                e.push("".concat(doorName(C, c.i), "，").concat(n ? "".concat(n, " 拍以后通") : "现在通着"));
              }
              if (floor(C, c.i)) e.push(floor(C, c.i));
              return "".concat(c.x + 1, " 列").concat(e.length ? e.join("、") : "空地");
            }).join("，")
          );
        }
        return S.pos.map((p, v) => "".concat(N[v], "在").concat(place(C, p)).concat(p === C.mark[v] ? "，已到位" : "，要去".concat(place(C, C.mark[v])))).join("；") + "。" + rows.join("。") + "。";
      }
      function sayEcho(C, S) {
        const N = names(C);
        return C.voices.map((f, k) => {
          var _a;
          const next = (_a = [0, 1].map((i) => readAt(f, S.t + i)).find((t) => t >= 0)) != null ? _a : -1;
          const end = f.kind === "tape" ? Math.min(f.keys.length, S.t + 12) : next < 0 ? S.t + f.delay : next + 1;
          const list = [];
          for (let t = S.t; t < end; t++) {
            const d = heard(f, t, S.ear);
            const i = readIndex(f, t);
            list.push(d >= 0 ? WAY[d] + (f.stride > 1 ? "两格" : "") : i < 0 || i < S.t || i === S.t && C.hush[S.pos[0]] ? "停" : "照你第 ".concat(i + 1, " 步"));
          }
          return "".concat(N[k + 1], "接下来：").concat(list.join("、") || "不动");
        }).join("；") + "。";
      }
      return { WAY, SIGN, waitFor, place, names, sayStep, sayBoard, sayEcho };
    })();
    $m["tags.js"] = (() => {
      const document = $m["dom.js"].document;
      const { G, $ } = $m["state.js"];
      const { hooks } = $m["view.js"];
      let list = [];
      const dry = () => Math.min(...G.reveal) > 0.9;
      function pin(tags = []) {
        list = tags.map(([at, text, from = 0, till = Infinity]) => {
          const el = document.createElement("span");
          el.textContent = text;
          el.hidden = true;
          el.className = typeof at === "number" ? "who" : at[2] ? "what side" : "what";
          return { el, at, from, till };
        });
        $("tags").replaceChildren(...list.map((q) => q.el));
      }
      hooks.frame.push(() => {
        if (G.mode !== "play" || !G.scene) return;
        for (const q of list) {
          q.el.hidden = !dry() || G.S.t < q.from || G.S.t >= q.till;
          const [x, y] = G.cam.project(...G.scene.spot(q.at));
          const to = "translate(".concat(x.toFixed(1), "px,").concat(y.toFixed(1), "px)");
          if (to !== q.to) q.el.style.transform = q.to = to;
        }
      });
      return { dry, pin };
    })();
    $m["lessons.js"] = (() => {
      const canon = (...late) => late.map((delay) => ({ kind: "canon", delay }));
      const [UP, RIGHT, DOWN, LEFT] = [0, 1, 2, 3];
      const LESSONS = [
        // ---------- 基本功：同一个键连按三下，慢一拍、撞墙也算、同时到才算，三件事正好演完 ----------
        {
          id: "t1",
          for: "c1",
          ch: "canon",
          name: "先练一下",
          echo: canon(1),
          grid: [".. ", "   ", "..."],
          start: [[0, 0], [0, 2]],
          mark: [[1, 0], [2, 2]],
          tags: [[0, "你"], [[1, 0, 1], "你的靶子"], [1, "回声", 1], [[2, 2], "它的靶子", 1]],
          say: {
            "": ["红的是你。先走到红靶子上去。", RIGHT],
            R: ["你到了，可回声还没到。它总慢你一拍：\n圈里的箭头是你刚按的，你再按一下，它才走。", RIGHT],
            RR: ["没格子的地方都算墙，你没动。\n撞墙也算一拍，回声照样走。再来！", RIGHT]
          },
          astray: {
            "RU RD": "你到了，回声还差一格。\n要它往右，就往右按。",
            RRLR: "你到了，回声下一拍也到。\n再按一下：撞墙也算一拍。",
            RRL: "回声刚到，可你又往左按了一下：\n它下一拍也会往左走。"
          },
          lost: "你往哪按，回声下一拍就往哪走。\n两个靶子都在右边。",
          done: "你们俩同时站上了自己的靶子：过关！\n回声走的和你按的一样，只是慢一拍。"
        },
        // ---------- 后面每来一样新东西，先练一张 ----------
        {
          id: "t4",
          for: "c3",
          ch: "canon",
          name: "新东西：踏板和桥",
          echo: canon(1),
          grid: [".a ", "   ", ".A."],
          start: [[0, 0], [0, 2]],
          mark: [[0, 0], [2, 2]],
          tags: [[[1, 0], "踏板"], [[1, 2], "桥"]],
          say: {
            "": ["回声要过桥，可桥断着。\n你去踩住踏板，桥就通了。", RIGHT],
            R: ["桥通了，回声下一拍就上去。\n它要往右走两格，你才按了一下：再往右撞墙。", RIGHT],
            RR: ["它上桥了。桥上有人就不会断，\n你可以回自己的靶子了。", LEFT]
          },
          astray: {
            "RU RD": "它上桥了，还要往右走。\n在踏板上往右按：人不动，它下一拍就往右。",
            RL: "你走早了，它会学你退回去。\n再踩上踏板，往右多撞一下。",
            "RRU RRR RRD": "回声到了，就差你。\n回到自己的靶子上。"
          },
          lost: "有人踩着踏板，桥才通；桥通着，回声才过得去。",
          done: "练好了！\n你离开踏板的那一拍，桥还通着，下一拍才断。",
          learn: ["踏板和桥", "有人踩着花纹一样的踏板，桥就通；人走开了，下一拍才断。桥上有人就不会断。"]
        },
        {
          id: "t5",
          for: "i1",
          ch: "inv",
          name: "新的回声：上下反着",
          echo: [{ kind: "canon", delay: 1, mirror: "v" }],
          grid: [". .", ". .", ".  "],
          start: [[0, 2], [2, 0]],
          mark: [[0, 0], [2, 1]],
          tags: [[0, "你", 0, 1], [1, "回声", 0, 1]],
          // 走起来就揭掉，不然挡住靶子
          say: {
            "": ["这一章，回声的上下是反的：\n你往上，它往下。左右不变。", UP],
            U: ["看它圈里：你按的是上，到它那儿变成了下。", UP]
          },
          astray: { "UR UL": "回声到了，就差你。\n再往上一步。" },
          lost: "回声上下反着走：要让它往下，你就往上。",
          done: "练好了！\n你往上，它往下；左右不变。",
          learn: ["上下反着的回声", "你往上，它往下。左右不变。"]
        },
        {
          id: "t6",
          for: "r1",
          ch: "crab",
          name: "新的回声：倒着走回去",
          echo: [{ kind: "crab", delay: 2, mirror: "both" }],
          grid: [" .  .", ".. .."],
          start: [[0, 1], [4, 0]],
          mark: [[1, 0], [3, 1]],
          tags: [[0, "你"], [1, "回声"]],
          say: {
            "": ["这一章，两拍算一节。\n你先走两步，回声在那头看着。", RIGHT],
            R: ["再走一步，凑满一节。", UP],
            RU: ["轮到回声了：它把你这两步倒着走回去。\n你撞着墙，等它两拍。", UP],
            RUU: ["它先倒着走了你的第 2 步。\n再等一拍，就是第 1 步。", UP]
          },
          lost: "两拍一节：你走完两步，回声再把这两步倒着走回去。",
          done: "练好了！\n你怎么走过去，它就怎么走回来。",
          learn: ["倒着走的回声", "你走完一节，它把这一节倒着走回去：先走你最后按的那一下，方向也反过来。"]
        },
        {
          id: "t7",
          for: "f1",
          ch: "fugue",
          name: "又来一个回声",
          echo: canon(1, 2),
          grid: ["....", "    ", "....", "    ", "...."],
          start: [[0, 0], [0, 2], [0, 4]],
          mark: [[3, 0], [2, 2], [1, 4]],
          tags: [[0, "你"], [1, "慢 1 拍"], [2, "慢 2 拍"]],
          say: {
            "": ["现在有两个回声：蓝环慢你 1 拍，黄环慢你 2 拍。\n三个人同时站上靶子，才算过关。", RIGHT],
            R: ["下一拍蓝环动，再下一拍黄环动。", RIGHT],
            RR: ["轮到黄环了。", RIGHT]
          },
          lost: "蓝环走你上一下按的，黄环走你再上一下按的。",
          done: "练好了！\n三个人，同一拍到齐，才算过关。",
          learn: ["两个回声", "蓝环和黄环各走各的。三个人同时站上靶子，才算过关。"]
        },
        // ---------- 第二卷：每一章换一种学法 ----------
        {
          id: "t8",
          for: "n1",
          ch: "contra",
          name: "新的回声：对着走",
          echo: [{ kind: "canon", delay: 1, mirror: "both" }],
          grid: [" . ..", ".. . "],
          start: [[0, 1], [4, 0]],
          mark: [[1, 0], [3, 1]],
          tags: [[0, "你", 0, 1], [1, "回声", 0, 1]],
          say: {
            "": ["这一章，回声跟你对着走：\n你往右，它就往左。先往右走一步。", RIGHT],
            R: ["看它圈里：你按的是右，到它那儿变成了左。\n你再往上，走到自己的靶子上。", UP],
            RU: ["你到了，它还差一步：你刚按的是上，它要往下。\n再往上撞一下墙，等它走完。", UP]
          },
          lost: "你往哪边走，它就往对面走：\n要它往左，你就往右；要它往下，你就往上。",
          done: "练好了！\n你往哪边走，它就往对面走。",
          learn: ["对着走的回声", "你往上，它往下；你往右，它往左。"]
        },
        {
          id: "t9",
          for: "m1",
          ch: "turn",
          name: "新的回声：转个弯",
          echo: [{ kind: "canon", delay: 1, mirror: "turn" }],
          grid: [".. ..", ".   ."],
          start: [[0, 1], [3, 0]],
          mark: [[1, 0], [4, 1]],
          tags: [[0, "你", 0, 1], [1, "回声", 0, 1]],
          say: {
            "": ["这一章，回声的方向要转个弯：\n你往上，它往右。先往上走一步。", UP],
            U: ["看它圈里：你按的是上，到它那儿变成了右。\n你再往右，走到自己的靶子上。", RIGHT],
            UR: ["你到了，它还差一步：你刚按的是右，它要往下。\n再往右撞一下墙，等它走完。", RIGHT]
          },
          lost: "你往上，它往右；你往右，它往下。\n看圈里的箭头，就是它的下一步。",
          done: "练好了！\n上变右，右变下，下变左，左变上。",
          learn: ["转个弯的回声", "你往上，它往右；你往右，它往下；你往下，它往左；你往左，它往上。"]
        },
        {
          id: "t10",
          for: "s1",
          ch: "slow",
          name: "新的回声：慢吞吞",
          echo: [{ kind: "slow", delay: 1 }],
          grid: ["  .", " ..", "..."],
          start: [[0, 2], [0, 2]],
          mark: [[2, 0], [2, 2]],
          say: {
            "": ["这一章，回声两拍才走一步。\n你先往右走一步，它在原地看着。", RIGHT],
            R: ["它下一拍走的，就是你刚按的右。\n你自己往上爬。", UP],
            RU: ["它走了一步。可你第 2 步按的上，它不学：\n圈里是三个点，下一拍它歇着。再往右。", RIGHT],
            RUR: ["它歇完了，你第 3 步按的右，它又学了。\n再往上，你们正好一起到。", UP]
          },
          lost: "它只学你单数步按的：\n要它往右，就在单数步上按右。",
          done: "练好了！\n你走两步，它才走一步：只学你的单数步。",
          learn: ["慢吞吞的回声", "你走两步，它才走一步。它只学你第 1、3、5… 步，第 2、4、6… 步它不学。"]
        },
        {
          id: "t11",
          for: "q1",
          ch: "quick",
          name: "新的回声：步子大",
          echo: [{ kind: "canon", delay: 1, stride: 2 }],
          grid: ["... ", "    ", "...."],
          start: [[0, 0], [0, 2]],
          mark: [[2, 0], [3, 2]],
          say: {
            "": ["这一章，回声步子大：\n你走一格，它一口气走两格。先往右走。", RIGHT],
            R: ["它还是慢你一拍，这会儿还没动。\n你再走一格，看它一步走多远。", RIGHT],
            RR: ["它一步就追上了你。前面只剩一格：\n你往右撞一下墙，它就把这一格走完。", RIGHT]
          },
          lost: "它一步走两格；第二格走不通，就只走一格。",
          done: "练好了！\n它一步走两格；第二格不通，就走一格。",
          learn: ["步子大的回声", "你走一格，它朝同一个方向走两格。第二格走不通，就只走一格。"]
        },
        {
          id: "t12",
          for: "g1",
          ch: "ground",
          name: "新的回声：一直反复",
          echo: [{ kind: "loop", delay: 1 }],
          grid: ["....", "    ", "...."],
          start: [[2, 0], [0, 2]],
          mark: [[0, 0], [3, 2]],
          say: {
            "": ["回声只学你开头几步，学会了就一直反复。\n这回它只学第 1 步：要它往右，你先往右。", RIGHT],
            R: ["它学会了「往右」。以后你按什么它都不管，\n只顾往右走。你可以掉头了，往左。", LEFT],
            RL: ["你往左，它往右：它走的是你的第 1 步。\n再往左。", LEFT],
            RLL: ["它会的就这一步，走完又走一遍。\n再往左，你们一起到。", LEFT]
          },
          lost: "它学会了就不再听你的，一直往右走。\n你去自己的靶子就行。",
          stuck: "它学的第 1 步不是往右，以后一直那么走，\n改不了了。从头来，先往右。",
          done: "练好了！\n下一关起，它先学完你前两步，再一直反复。",
          learn: ["一直反复的回声", "它只学你开头几步，学完就一直反复，后面你按什么它都不管。"]
        },
        // ---------- 第三卷：每一章多一种格子 ----------
        {
          id: "t13",
          for: "p1",
          ch: "rest",
          name: "新的格子：休止",
          echo: canon(1),
          grid: ["._...", "     ", "....."],
          start: [[0, 0], [0, 2]],
          mark: [[4, 0], [2, 2]],
          tags: [[[1, 0], "休止格"]],
          say: {
            "": ["你要走四步，它只要走两步。\n右边那格是休止格：站在那儿按的，它听不见。", RIGHT],
            R: ["你踩上来的这一步它听见了，下一拍就走。\n可现在再往右，它就听不见了。", RIGHT],
            RR: ["它刚走的是你的第一步。第二步它没听见，\n下一拍只好歇着。再往右。", RIGHT],
            RRR: ["看，它歇了一拍。你离开了休止格，\n刚才这一步它又听见了。再往右，一起到。", RIGHT]
          },
          lost: "站在休止格上按的，它听不见：\n想让它少走一步，就在那儿按。",
          done: "练好了！\n站在休止格上按的那一下，它听不见。",
          learn: ["休止格", "站在上面按的，回声听不见，撞墙的也一样。踩上来的那一下，它听得见。"]
        },
        {
          id: "t14",
          for: "b1",
          ch: "beat",
          name: "新的格子：拍子桥",
          echo: canon(1),
          grid: [".e.", "   ", "..."],
          start: [[0, 0], [0, 2]],
          mark: [[2, 0], [2, 2]],
          tags: [[[1, 0], "拍子桥"]],
          say: {
            "": ["这是拍子桥，自己会动：断一拍，通一拍。\n桥上一个点，是还要等一拍：往右撞一下。", RIGHT],
            R: ["你没动，这一拍过去，桥就通了。\n再往右，上桥。", RIGHT],
            RR: ["桥上有人就不会断。\n再往右，正好和回声同时到。", RIGHT]
          },
          astray: {
            "U D L": "你没动，也算等了一拍：桥通了。\n往右，上桥。",
            "UR DR LR": "桥上有人就不会断。\n再往右，走到靶子上。",
            "URR DRR LRR": "你到了，回声还差一格。\n撞一下墙，等它走完。"
          },
          lost: "桥通着就走；断着就撞一下墙，\n上面有几个点，就等几拍。",
          done: "练好了！\n断着的桥上有几个点，就还要等几拍。",
          learn: ["拍子桥", "自己通，自己断，不用人踩。断着的时候，上面有几个点，就还要等几拍；有人站着就不会断。"]
        },
        {
          id: "t15",
          for: "l1",
          ch: "glide",
          name: "新的格子：滑音",
          echo: canon(1),
          grid: [".~~.", "    ", "... "],
          start: [[0, 0], [0, 2]],
          mark: [[3, 0], [2, 2]],
          tags: [[[1, 0], "滑音格"]],
          say: {
            "": ["中间两格是滑音格：踩上去停不住，\n一直滑到平地。往右走一步看看。", RIGHT],
            R: ["你一步就滑了过去。回声学的是「往右」，\n不是你滑了多远。再往右。", RIGHT],
            RR: ["你撞着墙，它在平地上走了一格。\n再往右撞一下，它就到了。", RIGHT]
          },
          lost: "滑音格上停不住，一直滑到平地才停。\n回声只学你往哪边走。",
          done: "练好了！\n滑到平地才停；前面要是墙，就停在墙跟前。",
          learn: ["滑音格", "踩上去停不住，朝同一个方向一直滑，滑出去了或者前面是墙才停。回声学的只是方向。"]
        },
        {
          id: "t16",
          for: "w1",
          ch: "bow",
          name: "新的格子：弓法",
          echo: canon(1),
          grid: [".>..", "    ", "..< "],
          start: [[0, 0], [0, 2]],
          mark: [[3, 0], [1, 2]],
          tags: [[[1, 0], "弓法格"]],
          say: {
            "": ["弓法格上画着箭头：顺着走得通，\n逆着走不通。往右，正好顺着。", RIGHT],
            R: ["你踏上去了。往回是逆着箭头，走不通，\n只能往右出去。", RIGHT],
            RR: ["你出来了，再往右就是靶子。\n它前面那个箭头朝左，看它过不过得去。", RIGHT]
          },
          lost: "弓法格不能逆着箭头走：\n进不去，也出不来。从侧面穿过去没事。",
          done: "练好了！\n逆着箭头走不动，从侧面穿过去没事。",
          learn: ["弓法格", "不能逆着箭头走，走进来、走出去都算。从侧面穿过去没事。"]
        },
        {
          id: "t17",
          for: "d1",
          ch: "segno",
          name: "新的格子：反复",
          echo: canon(1),
          grid: [".@.", "   ", ".@."],
          start: [[0, 0], [0, 2]],
          mark: [[2, 2], [2, 0]],
          tags: [[[1, 0], "记号格"]],
          say: {
            "": ["两个记号格是通的：踩上这一个，\n人就到了那一个。往右踩上去。", RIGHT],
            R: ["你从下面那个出来了。\n回声慢一拍，下一拍轮到它踩。再往右。", RIGHT],
            RR: ["你到了，它从上面那个出来，还差一格。\n再往右撞一下墙，等它走完。", RIGHT]
          },
          lost: "踩上一个记号格，人就从另一个出来。",
          done: "练好了！\n踩上一个，就从另一个出来；站着不走，不会再跳。",
          learn: ["记号格", "踩上一个，人就到了另一个那里。站在上面撞墙不会再跳，要走开再踩回来。"]
        },
        {
          id: "t18",
          for: "z1",
          ch: "double",
          name: "新的格子：换位",
          echo: canon(1),
          grid: [".x..."],
          start: [[0, 0], [4, 0]],
          mark: [[4, 0], [3, 0]],
          tags: [[[1, 0], "换位格"]],
          say: {
            "": ["你的靶子在最右边，回声正站在上面。\n你旁边是换位格，踩上去试试。", RIGHT],
            R: ["你俩当场对调了：你上了靶子，它到了换位格上。\n它还差两格。你往右撞墙，它照样走。", RIGHT],
            RR: ["它刚走的，是你踩换位格时按的那一下。\n撞墙那下它还没走，再撞一次。", RIGHT]
          },
          lost: "踩上换位格，你和它当场对调；\n你按过的，它照样接着走。",
          done: "练好了！\n不管谁踩上换位格，你俩都当场对调。",
          learn: ["换位格", "不管谁踩上去，你和它都当场对调位置。你按过的，它照样接着走。"]
        }
      ];
      return { LESSONS };
    })();
    $m["rows.js"] = (() => {
      const document = $m["dom.js"].document;
      const { WAY } = $m["say.js"];
      const { engrave } = $m["host.js"];
      const TURN = [-90, 0, 90, 180];
      function cap(d) {
        const k = document.createElement("kbd");
        k.className = "keycap";
        k.setAttribute("aria-label", WAY[d]);
        engrave(k, TURN[d]);
        return k;
      }
      function rows(path, list) {
        return list.map(([name, late]) => {
          const div = document.createElement("div");
          const cells = path.map(
            (_, t) => t < late ? Object.assign(document.createElement("i"), { textContent: "·" }) : cap(path[t - late])
          );
          div.append(Object.assign(document.createElement("b"), { textContent: name }), ...cells.slice(-6));
          return div;
        });
      }
      return { cap, rows };
    })();
    $m["lesson.js"] = (() => {
      const document = $m["dom.js"].document;
      const performance = { now: $m["plat.js"].now };
      const { LESSONS } = $m["lessons.js"];
      const { lesson, AGAIN } = $m["guide.js"];
      const { WAY } = $m["say.js"];
      const { G, go, $, touch, hand, motion } = $m["state.js"];
      const { store } = $m["store.js"];
      const { LEVELS, solved, numberOf } = $m["course.js"];
      const { cap, rows } = $m["rows.js"];
      const { audio } = $m["view.js"];
      const FIRST = LESSONS[0];
      const met = (q) => !!store.data.seen["x" + q.for];
      const due = (l) => LESSONS.filter((q) => !met(q) && (q.for === l.id ? !solved(l) : q === FIRST && LEVELS.filter(solved).length < 4));
      let out = null;
      let label = "";
      function practise(list, to) {
        return __async(this, null, function* () {
          for (const [i, q] of list.entries()) {
            label = list[i + 1] ? "继续" : "".concat(store.half(to.id).length ? "回" : "开始", "第 ").concat(numberOf(to), " 关");
            yield new Promise((done) => {
              out = done;
              go.sheet(q);
            });
            store.data.seen["x" + q.for] = 1;
            store.save();
          }
        });
      }
      function onward() {
        const f = out;
        out = null;
        f == null ? void 0 : f();
      }
      function speak(text, next) {
        $("x-text").textContent = hand(text);
        $("x-next").hidden = true;
        if (next === AGAIN) {
          const k = document.createElement("kbd");
          k.className = "keycap word";
          k.textContent = touch() ? "从头来" : "R";
          k.onclick = () => go.again();
          $("x-do").replaceChildren(...touch() ? [k] : ["按", k, "从头来"]);
        } else if (typeof next === "number") {
          const k = cap(next);
          k.onclick = () => go.press(next);
          $("x-do").replaceChildren(touch() ? "往".concat(WAY[next], "滑") : "按方向键", k);
        } else $("x-do").replaceChildren(...[next != null ? next : []].flat());
      }
      function tell() {
        var _a;
        const { C, L, S, stack } = G;
        $("x-do").classList.remove("both");
        $("band").classList.remove("passed");
        speak(...lesson(L, C, S, !!((_a = stack.at(-1)) == null ? void 0 : _a.b.act[0].bump)));
      }
      function pass() {
        const { C, S, L, tune, scene } = G;
        G.won = true;
        G.wonAt = performance.now();
        G.pending.length = 0;
        audio.pedal(0);
        audio.land(tune.end);
        audio.fx("register", 0.7, { delay: 0.1 });
        scene.glow = C.mark.map(() => 1);
        if (motion()) scene.burst = performance.now() + 110;
        scene.queue = [];
        G.dirty = 2;
        const both = L === FIRST && rows(S.hist, [
          [hand("你按的"), 0],
          ["回声走的", 1]
        ]);
        speak(L.done, both || "");
        $("x-do").classList.toggle("both", !!both);
        $("band").classList.add("passed");
        $("x-next").textContent = label;
        $("x-next").hidden = false;
        $("x-next").focus({ preventScroll: true });
      }
      return { FIRST, met, due, practise, onward, tell, pass };
    })();
    $m["hint.js"] = (() => {
      const { initial, key, open, pressed, step, trace } = $m["core.js"];
      const { solve } = $m["solve.js"];
      const { WAY } = $m["say.js"];
      const LIMIT = { maxDepth: 80, maxStates: 12e5 };
      const ask = (C, S, o = LIMIT) => solve(C, S, o);
      function honest(C, S, pos) {
        const seen = /* @__PURE__ */ new Set([key(C, S)]);
        for (let now = [S]; now.length; ) {
          const there = now.filter((q) => q.pos.every((p, v) => p === pos[v]));
          if (there.length) return there.every((q) => solve(C, q, LIMIT).len >= 0);
          now = now.flatMap((q) => [0, 1, 2, 3].map((u) => step(C, q, u).S)).filter((q) => !seen.has(key(C, q)) && seen.add(key(C, q)));
        }
        return false;
      }
      function keyBeat(C, S, path) {
        var _a;
        const beats = trace(C, path, S);
        const lead = [...trace(C, S.hist), ...beats].map((b) => b.act[0]);
        const still = (t2) => beats[t2].before.pos.every((p, v) => p === S.pos[v]);
        const last = path.length - 1;
        const near = last > 6 ? 3 : last > 2 ? 2 : 1;
        const list = still(last) ? [] : [{ w: 0.5, t: last }];
        beats.forEach((b, t2) => {
          if (t2 < near || t2 === last || still(t2)) return;
          const press = b.before.pos.map((p) => C.pedal[p]);
          let w = b.act[0].swap ? 3 : 0;
          b.act.forEach((a, v) => {
            var _a2;
            if (a.d < 0) return;
            const over = (_a2 = a.way.slice(1).map((i) => C.bridge[i]).find((q) => q && q < 16)) != null ? _a2 : 0;
            if (over && press.some((p, i) => i !== v && p & over)) w = Math.max(w, 3);
            if (!a.swap && a.to !== a.way.at(-1)) w = Math.max(w, 2.5);
            if (v && a.way.slice(1).some((i) => C.gate[i])) w = Math.max(w, 1.5);
            if (v && lead[a.src]) {
              if (lead[a.src].bump && !a.bump) w = Math.max(w, 2);
              if (!lead[a.src].bump && a.bump) w = Math.max(w, 1);
            }
          });
          list.push({ w, t: t2 });
        });
        list.sort((a, b) => b.w - a.w || a.t - b.t);
        const { t } = (_a = list.find((q) => honest(C, S, beats[q.t].before.pos))) != null ? _a : { t: 0 };
        return { t, pos: beats[t].before.pos };
      }
      function why(C, S, u, path) {
        const beats = trace(C, path, S);
        const act = beats[0].act;
        const me = act[0];
        const dir = "往".concat(WAY[u], "。");
        const say = (text) => dir + text;
        const door = (i) => i >= 0 && (C.bridge[i] || C.gate[i]) && !open(C, i, S);
        const used = (t) => {
          var _a;
          return (_a = beats[t]) == null ? void 0 : _a.act.some((a, v) => v && a.src === S.t && !a.bump);
        };
        if (me.swap && me.to === act[1].to) return say("你们俩同一拍踩上换位格，换了等于没换。");
        if (act.some((a) => a.swap)) return say(C.swap[me.way.at(-1)] && !me.bump ? "踩上换位格，你们俩对调。" : "它这一拍踩上换位格，你们俩对调。");
        if (C.hush[S.pos[0]]) return say(me.bump ? "站在休止格上按的，它听不见，正好等一拍。" : "在休止格上按的，它听不见，不会跟着你走。");
        if (me.bump) {
          const j = beats.findIndex((_, t) => t && used(t));
          if (j > 0) return say("你走不动，可 ".concat(j, " 拍以后它走得动。"));
          if (C.pedal[S.pos[0]]) return say("你站着不动，踏板就一直踩着。");
          if (door(C.next[u][S.pos[0]])) return say("桥还断着。撞一下，等它通。");
          return say("撞一下，等它一拍。");
        }
        if (me.to === me.from) return say("踩上旁边的记号格，又从脚下这个出来：人没动，这一步它照样学。");
        if (me.to !== me.way.at(-1)) return say("踩上记号，你就到另一头了。");
        if (me.way.slice(1).some((i) => C.bridge[i] || C.gate[i])) return say("桥正通着，趁现在过。");
        if (C.pedal[me.to]) return say("去踩踏板。");
        if (beats.every((b) => b.after.pos[0] === C.mark[0])) return say("站上你的靶子。");
        if (me.way.length > 2) return say("会一直滑到头。");
        const k = beats.findIndex((b, t) => t && b.act.some((a, v) => v && a.src === S.t && !a.bump && C.pedal[a.to]));
        if (k > 0) return say("".concat(k, " 拍以后，它会照着这一步踩上踏板。"));
        const ped = C.pedal[S.pos[0]] & ~pressed(C, beats[0].after.pos);
        if (ped) return say("这里踩够了，可以走了。");
        const loop = C.voices.length === 1 && C.voices[0].kind === "loop" ? C.voices[0].delay : 0;
        return loop && S.t < loop ? say("这是它要学的第 ".concat(S.t + 1, " 步。")) : dir;
      }
      function rescue(C, stack, alive = 0) {
        const at = (k) => k ? stack[k - 1].S : initial(C);
        const dead = (k) => {
          const r = solve(C, at(k), { maxDepth: 80, maxStates: 3e5 });
          return r.len < 0 && !r.over;
        };
        if (!stack.length || !dead(stack.length)) return 0;
        let lo = alive;
        let hi = stack.length;
        while (hi - lo > 1) {
          const m = lo + hi >> 1;
          if (dead(m)) hi = m;
          else lo = m;
        }
        return stack.length - lo;
      }
      return { ask, keyBeat, why, rescue };
    })();
    $m["coach.js"] = (() => {
      const document = $m["dom.js"].document;
      const performance = { now: $m["plat.js"].now };
      const { initial, step, pressed, open, readAt } = $m["core.js"];
      const { ask, keyBeat, why, rescue } = $m["hint.js"];
      const { guide, arrows, stray, fits, TIPS } = $m["guide.js"];
      const { cap } = $m["rows.js"];
      const { G, go, $, button, sleep, say, touch, hand, early } = $m["state.js"];
      const { store } = $m["store.js"];
      const { LEVELS, nextAfter, levelOf, noteOf, led, solved } = $m["course.js"];
      const { frameBoard } = $m["view.js"];
      const rank = () => LEVELS.indexOf(levelOf(G.L.id));
      let noteT = 0;
      let heldTo = 0;
      let lead = null;
      let pushed = -1;
      function note(text, now, before2 = null, key = -1) {
        clearTimeout(noteT);
        $("p-note").textContent = hand(text);
        $("p-note").classList.toggle("now", now);
        lead = before2;
        pushed = key;
        mark();
        frameBoard(true);
      }
      function mark() {
        var _a, _b, _c;
        (_a = $("p-note").querySelector(".then")) == null ? void 0 : _a.remove();
        if (lead === null || !led(G.L)) return;
        const d = pushed >= 0 ? pushed : guided().includes("方框里") ? (_c = (_b = arrows(G.L.id, G.C, G.S)[0]) == null ? void 0 : _b[1]) != null ? _c : -1 : -1;
        let k;
        if (off()) {
          k = document.createElement("kbd");
          k.className = "keycap word";
          k.textContent = touch() ? "退一步" : "Z";
          k.onclick = () => go.undo();
        } else if (d >= 0) {
          k = cap(d);
          k.onclick = () => go.press(d);
        } else return;
        const span = document.createElement("span");
        span.className = "then";
        span.append(hand(lead), k);
        $("p-note").append(span);
      }
      const before = () => {
        var _a, _b;
        return G.stack.length ? (_b = (_a = G.stack.at(-2)) == null ? void 0 : _a.S) != null ? _b : initial(G.C) : null;
      };
      const guided = () => guide(G.L.id, G.C, G.S, before());
      const off = () => led(G.L) && !!stray(G.C, G.S, before());
      const advice = () => (rank() || G.S.t ? "" : "照方框里的箭头".concat(touch() ? "滑" : "按方向键", "，回声下一拍照着走。")) + guided();
      function rest() {
        const { L } = G;
        if (L.for) {
          note("", false);
          return;
        }
        heldTo = 0;
        note(led(L) ? advice() : noteOf(L), led(L) || !!L.note, "");
        linger();
      }
      function caption(text) {
        note(text, true);
        $("p-note").classList.add("won");
      }
      function tip(...news) {
        var _a;
        const id = news.find((q) => q && !store.data.seen[q]);
        if (!id) return false;
        store.data.seen[id] = 1;
        store.save();
        const help = touch() ? "想不出来就点「提示」，一层一层给。" : "想不出来就按 H，提示一层一层给。";
        note((_a = TIPS[id]) != null ? _a : help, true, TIPS[id] ? "接着按" : null);
        heldTo = performance.now() + 2600;
        noteT = setTimeout(rest, !TIPS[id] ? 15e3 : led(G.L) ? 3600 : 5200);
        return true;
      }
      let nudgeT = 0;
      let stuckT = 0;
      const idle = (ms, f) => setTimeout(() => G.mode === "play" && !G.won && !G.busy && f(), ms);
      function linger() {
        clearTimeout(nudgeT);
        clearTimeout(stuckT);
        const n = rank();
        if (n < 0 || !led(G.L) || G.won) return;
        const bare = (f) => () => $("p-note").querySelector(".keycap") || f();
        if (n === 0)
          nudgeT = idle(
            12e3,
            bare(() => {
              const [d, ...more] = ask(G.C, G.S).path;
              if (!more.length) return;
              note(advice(), true, "试试按", d);
            })
          );
        if (n === 1 && !G.log.bumps) nudgeT = idle(12e3, () => tip("wall"));
        stuckT = idle(
          45e3,
          bare(() => tip("stuck"))
        );
      }
      let idleT = 0;
      let level = 0;
      let alive = 0;
      let dead = false;
      function forget() {
        clearTimeout(idleT);
        clearTimeout(nudgeT);
        clearTimeout(stuckT);
        $("p-note").classList.remove("won");
        level = alive = 0;
        dead = false;
        $("b-dead").hidden = true;
        closeHint();
      }
      function warn() {
        const b = $("b-dead");
        const back = G.stack.length - alive;
        b.textContent = "这里走不通了，退 ".concat(back, " 步");
        b.onclick = (e) => early(e) || rewind(back);
        b.hidden = false;
        frameBoard(true);
      }
      function watch(before2, moves) {
        const { C, S } = G;
        clearTimeout(idleT);
        let told = false;
        const lost = off();
        if (moves) {
          const a = pressed(C, before2.pos);
          const b = pressed(C, S.pos);
          const me = moves[0];
          const door = me.bump ? C.next[me.d][me.from] : -1;
          const mine = (q) => {
            var _a;
            return q.d >= 0 && ((_a = G.stack[q.src]) == null ? void 0 : _a.b.act[0].bump);
          };
          const n = rank();
          const heeded = S.ear.at(-1) >= 0 && C.voices.some((f) => readAt(f, S.t - 1) >= 0);
          const { log } = G;
          log.steps++;
          if (me.bump) log.bumps++;
          told = !lost && tip(
            moves.some((q, v) => v && mine(q) && !q.bump) && "knock",
            n === 1 && moves.some((q, v) => v && mine(q) && q.bump) && "both",
            door >= 0 && !open(C, door, before2) && open(C, door, S) && "late",
            n && me.bump && heeded && "bump",
            n === 1 && log.steps >= 4 && !log.bumps && "wall",
            n > 2 && S.pos.some((p, v) => v && C.bridge[p] && C.bridge[p] < 16 && !(b & C.bridge[p])) && "stay",
            n < 3 && log.steps >= 40 && "stuck"
          );
        }
        const read = performance.now() > heldTo;
        if (!told && (rank() < 3 ? lost || read : heldTo && read)) rest();
        else {
          mark();
          linger();
        }
        if (dead && G.stack.length > alive) {
          warn();
          return;
        }
        if (dead) {
          dead = false;
          $("b-dead").hidden = true;
          frameBoard(true);
        }
        alive = Math.min(alive, G.stack.length);
        idleT = setTimeout(() => {
          if (G.mode !== "play" || G.won || G.busy) return;
          const back = rescue(C, G.stack, alive);
          if (!back) {
            alive = G.stack.length;
            return;
          }
          alive = G.stack.length - back;
          if (back < 6 && S.pos[0] !== C.mark[0] && rank() > 2) return;
          dead = true;
          warn();
          say($("b-dead").textContent);
        }, 900);
      }
      function rewind(n) {
        return __async(this, null, function* () {
          closeHint();
          G.swapAt = performance.now();
          const run = G.run;
          const to = G.stack.length - n;
          while (G.stack.length > to && run === G.run && !G.busy) {
            go.undo();
            yield sleep(45);
          }
        });
      }
      let boxAt = 0;
      $("hint").addEventListener("click", (e) => e.detail && performance.now() - boxAt < 400 && e.stopPropagation(), true);
      $("hint").addEventListener("click", (e) => {
        if (e.detail) G.swapAt = performance.now();
      });
      function box(text, ...buttons) {
        boxAt = performance.now();
        $("hint-text").textContent = hand(text);
        $("hint-row").replaceChildren(...buttons, button("知道了", closeHint));
        $("hint").hidden = false;
        G.dirty = 2;
        frameBoard(true);
      }
      function closeHint() {
        var _a;
        if ((_a = G.scene) == null ? void 0 : _a.ghost) G.scene.ghost = null;
        G.dirty = 2;
        if ($("hint").hidden) return;
        $("hint").hidden = true;
        frameBoard(true);
      }
      function hint() {
        const { C, S, L, scene } = G;
        if (G.mode !== "play" || G.won || G.busy || L.for) return;
        const r = ask(C, S);
        if (r.len < 0) {
          const n = rescue(C, G.stack, 0);
          box(
            n ? "从这里已经走不通了。" : "这里太绕了，我也没算出来。",
            ...n ? [button("退 ".concat(n, " 步"), () => rewind(n), true)] : []
          );
          return;
        }
        const deeper = (t) => button(
          t,
          () => {
            level++;
            hint();
          },
          true
        );
        if (level === 0 && L.hint && fits(L, C, S, r.len)) {
          box(L.hint, deeper("再说明白点"));
          return;
        }
        if (level <= 1) {
          level = 1;
          const k = keyBeat(C, S, r.path);
          if (k.t > 0) {
            scene.ghost = k.pos;
            box("让你们同时站到画虚线圈的地方。", deeper("告诉我下一步"));
            return;
          }
          level = 2;
        }
        scene.ghost = null;
        box(
          why(C, S, r.path[0], r.path),
          button(
            "走这一步",
            () => {
              level = 2;
              go.act(r.path[0]);
            },
            true
          ),
          button("整段走给我看", () => demo(r.path))
        );
      }
      function demo(path) {
        return __async(this, null, function* () {
          const { C, scene } = G;
          const home = G.S;
          const stack = G.stack;
          const run = G.run;
          let S = home;
          closeHint();
          note("", false);
          G.busy = G.demo = true;
          G.demoAt = performance.now();
          for (const u of path) {
            const r = step(C, S, u);
            S = r.S;
            G.stack = [...G.stack, { S, b: { act: r.act }, think: 0 }];
            G.S = S;
            const now = performance.now();
            scene.set(S, r.act, now);
            G.stepAt = now;
            go.queue();
            go.count();
            go.sound(r.act);
            yield sleep(700);
            if (run !== G.run) return;
            if (!G.demo) break;
          }
          if (G.demo) yield sleep(700);
          if (run !== G.run) return;
          G.S = home;
          G.stack = stack;
          scene.set(home);
          G.stepAt = -1e9;
          go.queue();
          go.count();
          G.busy = G.demo = false;
          rest();
          const l = levelOf(G.L.id);
          const other = nextAfter(l, solved(l));
          G.plan = [...home.hist, ...path];
          box(
            "轮到你了。刚才的走法，淡淡地写在底下的谱上。",
            button("再看一遍", () => demo(path)),
            ...other ? [button("先去下一关", () => go.open(other))] : []
          );
        });
      }
      return { off, rest, caption, forget, watch, closeHint, hint };
    })();
    $m["play.js"] = (() => {
      const document = $m["dom.js"].document;
      const performance = { now: $m["plat.js"].now };
      const { DIRS, initial, step, won, pressed, heard, enter } = $m["core.js"];
      const { createScene } = $m["scene.js"];
      const { MODES, pickChord, voicing } = $m["music.js"];
      const { INST, endParts } = $m["audio.js"];
      const { G, go, $, opts, say, toBoard, thump } = $m["state.js"];
      const { sayStep, sayBoard } = $m["say.js"];
      const { store } = $m["store.js"];
      const { LEVELS, deal, modeOf, inChapter, solved, led, numberOf, two, ruleOf, signOf } = $m["course.js"];
      const { audio, strip, newSheet, show, frameBoard, paintBack, numberBox } = $m["view.js"];
      const { pin } = $m["tags.js"];
      const { due, practise, tell, pass } = $m["lesson.js"];
      const { arrows } = $m["guide.js"];
      const { lookOf, fieldOf, tuneOf, artOf, legs } = $m["piece.js"];
      const { watch, rest, forget, closeHint, off } = $m["coach.js"];
      const opening = (l) => l === (l.ch === "canon" ? LEVELS[1] : inChapter(l.ch)[0]) && !solved(l);
      function open(_0) {
        return __async(this, arguments, function* (l, { card = opening(l), first = due(l) } = {}) {
          audio.quiet();
          if (card && !(yield go.card(l))) return;
          yield practise(first, l);
          yield sheet(l);
          store.data.last = l.id;
          store.save();
        });
      }
      const sheet = (l) => newSheet(
        () => {
          const d = deal(l);
          Object.assign(G, {
            L: d.L,
            C: d.C,
            skin: d.skin,
            rows: d.rows,
            tune: tuneOf(l, d),
            art: artOf(l),
            label: l.for ? "" : two(l)
            // 练习没有号码
          });
          G.scene = createScene(G.C, G.look, G.skin);
          if (l.for || LEVELS.indexOf(l) < 2) Object.assign(G.scene, { pace: 540, wall: 700 });
          numberBox();
          show("play");
          start();
          hud();
          frameBoard();
          paintBack();
          toBoard();
          say("".concat(l.for ? "" : "第 ".concat(numberOf(l), " 关，")).concat(l.name, "。").concat(sayRule(G.L)).concat(sayBoard(G.C, G.S)));
        },
        lookOf(l),
        fieldOf(l)
      );
      const sayRule = (l) => l.for ? "" : [ruleOf(l), signOf(l), ""].filter((t, i) => t || i === 2).join("。");
      function start() {
        const { C, L, scene } = G;
        Object.assign(G, {
          S: initial(C),
          stack: [],
          won: false,
          perform: -1,
          onBeat: null,
          stepAt: -1e9,
          fresh: false,
          plan: null,
          chord: null,
          dropped: null,
          log: { tried: /* @__PURE__ */ new Set(), since: performance.now(), steps: 0, bumps: 0 }
        });
        strip.reset();
        for (const u of store.half(L.id)) {
          const r = step(C, G.S, u);
          G.S = r.S;
          G.stack.push({ S: r.S, b: { act: r.act }, think: 0 });
          if (won(C, G.S)) {
            G.S = initial(C);
            G.stack = [];
            break;
          }
        }
        scene.paths = scene.ghost = null;
        scene.glow = [0, 0, 0];
        scene.set(G.S);
        queue();
        drone();
        forget();
        pin(L.for || !solved(L) ? L.tags : []);
        G.tell = led(L) ? ["你按的", "回声走的：照着上面，慢一拍"] : [];
        $("play").classList.remove("quiet");
        $("band").classList.remove("quiet");
        warm();
      }
      function warm() {
        const { C, tune, skin } = G;
        const jobs = [];
        C.start.forEach((_, v) => {
          for (let i = 0; i < C.n; i++) {
            jobs.push([INST[skin[v]], tune.at(v, i)]);
            for (let d = 0; d < 4; d++) jobs.push(["mute", tune.ghost(v, i, d)]);
          }
        });
        jobs.push(...endParts(tune.end));
        for (const c in MODES[modeOf(G.L)].chords) {
          const { bass, pad } = voicing(modeOf(G.L), c);
          jobs.push(["bass", bass], ...pad.map((m) => ["pad", m]));
        }
        audio.prepare(jobs);
      }
      function queue() {
        const { C, S, scene } = G;
        const press = pressed(C, S.pos);
        scene.showNext = opts().arrows;
        scene.queue = C.voices.map((f, i) => {
          var _a;
          const v = i + 1;
          const d = heard(f, S.t, S.ear);
          const n = (_a = f.stride) != null ? _a : 1;
          return { v, d, n, stop: d >= 0 && !free(d, S.pos[v], press), wait: d < 0 && f.kind !== "tape" };
        });
        scene.trail = led(G.L) && !off() ? arrows(G.L.id, C, S) : [];
        G.dirty = 2;
      }
      const free = (d, at, press) => enter(G.C, at, d, G.S, press) >= 0;
      const changed = () => {
        const q = LEVELS[LEVELS.findIndex((l) => l.id === G.L.id) - 1];
        return (q == null ? void 0 : q.ch) === G.L.ch && ruleOf(q) !== ruleOf(G.L);
      };
      const line = (text) => {
        const s = document.createElement("span");
        s.textContent = text.replaceAll(" ", " ");
        return s;
      };
      function hud() {
        const { L } = G;
        const soft = !!L.for;
        for (const id of ["play", "band"]) $(id).classList.toggle("soft", soft);
        $("lesson").hidden = !soft;
        $("p-name").textContent = L.name;
        $("p-no").textContent = soft ? "" : "第 ".concat(+G.label, " 关　");
        $("p-rule").classList.toggle("new", !soft && changed());
        $("p-rule").replaceChildren(...soft ? [] : ruleOf(L).split("；").map(line));
        $("p-sign").replaceChildren(...soft || !signOf(L) ? [] : [line(signOf(L))]);
        rest();
        if (soft) tell();
        count();
      }
      function count() {
        const s = document.createElement("small");
        s.textContent = "步";
        $("p-count").replaceChildren(String(G.S.t), s);
      }
      const mayRun = (u) => !G.fresh && free(u, G.S.pos[0], pressed(G.C, G.S.pos));
      function toward([x, y]) {
        const { cells, next } = G.C;
        const on = (cx, cy) => {
          const [l, t] = G.cam.project(cx - 0.5, cy - 0.5);
          const [r, b] = G.cam.project(cx + 0.5, cy + 0.5);
          return x > l && x < r && y > t && y < b;
        };
        const [cap] = G.scene.trail;
        if (cap) {
          const [from, d] = cap;
          const to = cells[next[d][from]];
          if (on(to.x, to.y)) return d;
        }
        const me = cells[G.S.pos[0]];
        return DIRS.findIndex(([dx, dy]) => on(me.x + dx, me.y + dy));
      }
      function act(u, now = performance.now()) {
        if (G.mode !== "play" || G.won) return false;
        const { C, L, tune, skin, scene } = G;
        const before = G.S;
        const { S, act: moves } = step(C, before, u);
        const done = won(C, S);
        G.S = S;
        G.stack.push({ S, b: { act: moves }, think: now - G.log.since });
        G.log.since = now;
        G.dropped = null;
        G.fresh = pressed(C, before.pos) !== pressed(C, S.pos) || !!C.pedal[S.pos[0]] || S.pos.some((p, v) => p === C.mark[v] && before.pos[v] !== p);
        scene.set(S, moves, now);
        G.stepAt = now;
        G.nextOk = now + (moves.some((a) => a.swap || a.to !== a.way.at(-1)) ? 190 : 78);
        queue();
        count();
        closeHint();
        thump(moves[0].bump ? "medium" : "light");
        audio.step(
          moves.map((a, v) => {
            const mute = a.bump && !done;
            return { voice: skin[v], mute, d: a.d, midi: mute ? tune.ghost(v, a.from, a.d) : tune.at(v, a.to) };
          }).filter((a) => a.d >= 0)
        );
        sounds(before);
        say(sayStep(C, before, S, moves));
        if (!done && S.t % 4 === 1) {
          const near = G.stack.slice(-3).flatMap((q) => q.b.act.map((a, v) => tune.at(v, a.to)));
          const c = pickChord(modeOf(L), near, G.chord);
          G.chord = c.name;
          audio.chord(c.pad, c.bass);
        }
        if (done) L.for ? pass() : go.win();
        else keep(before, moves);
        return moves[0].bump;
      }
      function keep(before, moves) {
        if (G.L.for) {
          tell();
          return;
        }
        store.keep(G.L.id, G.S.hist);
        watch(before, moves);
      }
      const drone = () => audio.pedal(pressed(G.C, G.S.pos), MODES[modeOf(G.L)].tonic - 12);
      function sounds(before) {
        const { C, S, L } = G;
        const a = pressed(C, before.pos);
        const b = pressed(C, S.pos);
        if (a !== b) {
          audio.fx(b & ~a ? "up" : "down", 0.4, { delay: 0.05 });
          audio.pedal(b, MODES[modeOf(L)].tonic - 12);
        }
        S.pos.forEach((p, v) => {
          if (p === C.mark[v] && before.pos[v] !== p) audio.fx("tick", 0.5, { delay: 0.07 });
        });
      }
      const remember = (q) => q.b.act.forEach((a, v) => legs(a, v).forEach((e) => G.log.tried.add(e)));
      function undo() {
        var _a, _b;
        if (G.mode !== "play" || G.busy || G.won) return;
        G.pending.length = 0;
        closeHint();
        const { C, scene } = G;
        if (!G.stack.length) {
          if (!G.dropped) return;
          G.stack = G.dropped;
          G.dropped = null;
          G.S = G.stack.at(-1).S;
          scene.set(G.S);
          queue();
          count();
          drone();
          keep();
          say("回到刚才那一步。");
          return;
        }
        const top = G.stack.pop();
        const before = G.S;
        const now = performance.now();
        remember(top);
        G.S = (_b = (_a = G.stack.at(-1)) == null ? void 0 : _a.S) != null ? _b : initial(C);
        G.fresh = false;
        scene.back(G.S, top.b.act, now);
        G.stepAt = -1e9;
        G.nextOk = now + 60;
        queue();
        count();
        audio.fx("tick", 0.35, { rate: 0.8 });
        sounds(before);
        keep();
        say("退了一步。");
      }
      function restart() {
        if (G.mode !== "play" || G.busy || G.won || !G.stack.length) return;
        G.stack.forEach(remember);
        G.dropped = G.stack;
        G.stack = [];
        G.S = initial(G.C);
        G.pending.length = 0;
        G.fresh = false;
        G.scene.set(G.S);
        strip.reset();
        queue();
        count();
        drone();
        audio.fx("paper", 0.35, { rate: 1.3 });
        forget();
        keep();
        say("从头来。");
      }
      return { open, sheet, queue, count, mayRun, toward, act, undo, restart };
    })();
    $m["finish.js"] = (() => {
      const document = $m["dom.js"].document;
      const performance = { now: $m["plat.js"].now };
      const { initial, trace } = $m["core.js"];
      const { compose } = $m["music.js"];
      const { lap, passes, partsOf } = $m["audio.js"];
      const { G, go, $, clamp, sleep, motion, toast, say, toBoard, thump } = $m["state.js"];
      const { roll } = $m["host.js"];
      const { FINE, savePicture, saveWave } = $m["files.js"];
      const { store } = $m["store.js"];
      const { LEVELS, CHAPTERS, nextAfter, encoreOf, isCoda, isExtra, numberOf, two, parOf, solved, modeOf } = $m["course.js"];
      const { audio, newSheet, show, paintBack, hooks } = $m["view.js"];
      const { beatAt } = $m["poster.js"];
      const { pieceOf, print, fieldOf, legs } = $m["piece.js"];
      const { forget, caption } = $m["coach.js"];
      let shown = null;
      let rerun = false;
      const onward = (l) => isCoda(l.ch) ? null : nextAfter(l, rerun);
      const nameOf = (l, nx) => {
        const n = numberOf(nx) - numberOf(l);
        return n === 1 || n === 2 && isExtra(LEVELS[numberOf(l)]) ? "下一关" : "去第 ".concat(numberOf(nx), " 关");
      };
      const here = () => LEVELS.find((l) => l.id === G.L.id);
      function log(path) {
        const end = /* @__PURE__ */ new Set();
        trace(G.C, path).forEach((b) => b.act.forEach((a, v) => legs(a, v).forEach((e) => end.add(e))));
        let t = 0;
        let ms = 0;
        G.stack.forEach((q, i) => {
          if (q.think > ms) {
            ms = q.think;
            t = i;
          }
        });
        return {
          tried: [...G.log.tried].filter(
            (e) => !end.has(e) && !end.has(Math.floor(e / 1e4) * 1e4 + e % 100 * 100 + Math.floor(e % 1e4 / 100))
          ),
          pause: ms > 3e3 ? [t, Math.min(3600, Math.round(ms / 1e3))] : null,
          ...G.L.tape && { tape: G.L.echo.find((f) => f.keys).keys }
        };
      }
      let skipped = false;
      function skip() {
        var _a;
        skipped = true;
        audio.stop();
        (_a = G.release) == null ? void 0 : _a.call(G);
      }
      function win() {
        return __async(this, null, function* () {
          const run = G.run;
          const live = () => run === G.run;
          const { C, L, tune, skin, scene } = G;
          const path = [...G.S.hist];
          const l = here();
          G.won = true;
          G.wonAt = performance.now();
          skipped = false;
          G.pending.length = 0;
          thump("heavy");
          scene.queue = scene.trail = [];
          forget();
          rerun = solved(l);
          store.solve(l.id, path, log(path));
          const novice = LEVELS.filter(solved).length <= 3;
          if (novice) caption("你们俩同时站上了靶子：过关！");
          audio.pedal(0);
          audio.land(tune.end);
          $("play").classList.add("quiet");
          $("band").classList.add("quiet");
          $("desk").inert = true;
          toBoard();
          const nx = onward(l);
          const b = $("b-next");
          b.textContent = nx ? nameOf(l, nx) : "海报";
          b.hidden = false;
          say("对上了，过关。");
          yield sleep(110);
          if (!live()) return;
          audio.fx("register", 0.85);
          scene.glow = C.mark.map(() => 1);
          if (motion()) scene.burst = performance.now();
          G.dirty = 2;
          yield sleep(novice && !skipped ? 1500 : 520);
          if (!live()) return;
          const score = compose(C, path, modeOf(L), tune, skin);
          const beats = trace(C, path);
          audio.prepare(partsOf(score));
          if (motion() && !skipped) {
            const gap = Math.min(26, 320 / path.length);
            for (let i = G.stack.length - 1; i >= 0; i--) {
              scene.back(i ? G.stack[i - 1].S : initial(C), G.stack[i].b.act, performance.now(), gap + 6);
              G.dirty = 3;
              yield sleep(gap);
              if (!live()) return;
            }
          }
          if (document.hidden) {
            while (document.hidden) yield sleep(200);
            yield sleep(400);
            if (!live()) return;
          }
          if (novice && !skipped) caption("你刚才按的每一下，都是一个音。连起来听一遍：");
          if (!skipped) yield perform(score, beats);
          if (!live()) return;
          G.onBeat = null;
          yield poster(l);
        });
      }
      function perform(score, beats) {
        const { C, scene } = G;
        const P = audio.perform(score);
        const clock = P ? () => audio.time : () => performance.now() / 1e3;
        const t0 = P ? P.t0 : clock() + 0.1;
        const b = P ? P.beat : 30 / score.bpm;
        const laps = passes(score);
        const len = lap(score);
        let at = -1;
        let pass = 0;
        const fresh = (p) => {
          scene.set(initial(C));
          scene.paths = C.start.map(() => []);
          scene.queue = [];
          at = -1;
          pass = p;
        };
        fresh(0);
        return new Promise((done) => {
          G.release = done;
          G.onBeat = (now) => {
            const all = (clock() - t0) / b;
            const p = clamp(Math.floor(all / len), 0, laps - 1);
            const x = all - p * len;
            const k = Math.floor(x);
            if (p !== pass) fresh(p);
            while (at < Math.min(k, beats.length - 1)) {
              const q = beats[++at];
              scene.set(q.after, q.act, now, Math.min(170, b * 800), b * 960);
              q.act.forEach((a, v) => {
                for (let i = 1; i < a.way.length; i++) scene.paths[v].push([a.way[i - 1], a.way[i], now + (i - 1) * 60]);
              });
              G.dirty = 3;
            }
            G.perform = clamp(x, 0, beats.length - 1e-3);
            G.dirty = 2;
            if (p === laps - 1 && k >= beats.length + 2) {
              G.onBeat = null;
              done();
            }
          };
        });
      }
      function poster(l, gallery = false) {
        return __async(this, null, function* () {
          if (gallery) audio.quiet();
          const p = pieceOf(l);
          const parts = partsOf(p.score);
          if (gallery) audio.prepare(parts);
          const rec = store.data.solved[l.id];
          const nx = onward(l);
          const extra = gallery ? null : isCoda(l.ch) ? nextAfter(l) : encoreOf(l);
          const look = p.look;
          shown = { ...p, gallery };
          head = null;
          yield newSheet(
            () => {
              G.perform = -1;
              show("win");
              $("win").setAttribute("aria-label", gallery ? "海报" : "过关");
              paintBack();
              $("w-name").textContent = l.name;
              const n = LEVELS.filter(solved).length;
              const first = !gallery && n === 1;
              $("win").classList.toggle("few", !gallery && n <= 3);
              $("w-stat").textContent = "".concat(first ? "你的走法，印成了这张海报。\n" : "").concat(rec.n, " 步，").concat(rec.n <= parOf(l) ? "没有更短的了" : "最短是 ".concat(parOf(l), " 步"), "。");
              $("w-next").textContent = gallery ? "重玩这关" : nx ? nameOf(l, nx) : "整卷连起来听";
              $("w-wall").hidden = !gallery;
              $("w-again").hidden = gallery;
              $("w-extra").hidden = !extra || extra === nx;
              $("w-extra").textContent = !extra ? "" : isCoda(l.ch) ? "接着玩「".concat(CHAPTERS[extra.ch].name, "」") : "加演 ".concat(two(extra), "，难一点");
              $("w-sheet").replaceChildren();
              $("w-next").focus({ preventScroll: true });
              const runs = !motion() ? [[1, 1, 1]] : look.three ? [
                [0, 1, 0],
                [1, 1, 0],
                [1, 1, 1]
              ] : [
                [0, 1, 1],
                [1, 1, 1]
              ];
              const run = G.run;
              (() => __async(null, null, function* () {
                for (const reveal of runs) {
                  if (run !== G.run) return;
                  const c = print(p, 900, { reveal, dpr: 1.6 });
                  roll($("w-sheet"), c, motion() ? 420 : 0);
                  audio.fx("roller", 0.4);
                  if (motion()) yield sleep(300);
                }
                for (let i = 0; gallery && run === G.run && !audio.ready(parts) && i < 80; i++) yield sleep(60);
                if (gallery && document.hidden) {
                  while (document.hidden && run === G.run) yield sleep(200);
                  yield sleep(400);
                }
                if (gallery && run === G.run && !audio.playing) replay();
              }))();
            },
            look,
            fieldOf(l)
          );
        });
      }
      const redo = () => $("w-sheet").replaceChildren(print(shown, 900, { dpr: 1.6 }));
      function next() {
        if (G.mode !== "win") {
          const nx2 = onward(here());
          nx2 ? go.open(nx2) : skip();
          return;
        }
        const nx = onward(shown.l);
        if (shown.gallery) again();
        else if (nx) go.open(nx);
        else go.suite(CHAPTERS[shown.l.ch].vol);
      }
      const forward = () => shown.gallery || next();
      const again = () => go.open(shown.l, { card: false });
      const encore = () => go.open(isCoda(shown.l.ch) ? nextAfter(shown.l) : encoreOf(shown.l));
      const leave = () => shown.gallery ? go.wall() : go.title();
      let head = null;
      function replay() {
        const P = audio.perform(shown.score);
        head = P && { ...P, lap: lap(shown.score), laps: passes(shown.score), T: shown.beats.length };
      }
      hooks.frame.push(() => {
        const e = $("w-head");
        const at = head && G.mode === "win" && audio.playing ? (audio.time - head.t0) / head.beat : -1;
        const x = head ? at - Math.min(head.laps - 1, Math.floor(at / head.lap)) * head.lap : 0;
        e.hidden = at < 0 || x > head.T - 0.3;
        if (!e.hidden) e.style.left = "".concat(beatAt(x, head.T) * 100, "%");
      });
      const title = (p) => "对位-".concat(two(p.l), "-").concat(p.l.name);
      const picture = () => savePicture(print(shown, FINE.poster, { dpr: 2.7 * FINE.poster / 1600 }), title(shown) + ".png");
      const wave = (b) => record(b, [shown.score], title(shown) + ".wav");
      function record(b, scores, name) {
        return __async(this, null, function* () {
          const text = b.textContent;
          const held = document.activeElement === b;
          b.textContent = "正在录…";
          b.disabled = true;
          try {
            saveWave(yield audio.wav(scores), name);
          } catch (e) {
            toast("这个浏览器录不了音频");
          } finally {
            b.textContent = text;
            b.disabled = false;
            if (held && document.activeElement === document.body) b.focus({ preventScroll: true });
          }
        });
      }
      return { skip, win, perform, poster, redo, next, forward, again, encore, leave, replay, picture, wave, record };
    })();
    $m["suite.js"] = (() => {
      const document = $m["dom.js"].document;
      const performance = { now: $m["plat.js"].now };
      const { timeline, length, partsOf } = $m["audio.js"];
      const { LOOKS } = $m["looks.js"];
      const { G, go, $, clamp, sleep, motion, say, toast } = $m["state.js"];
      const { roll, rim } = $m["host.js"];
      const { FINE, savePicture } = $m["files.js"];
      const { store } = $m["store.js"];
      const { CHAPTERS, VOLUMES, inVolume, codaOf, nextAfter } = $m["course.js"];
      const { audio, strip, newSheet, show, paintBack, dress, hooks } = $m["view.js"];
      const { pieceOf, thumb, copyOf } = $m["piece.js"];
      const { record } = $m["finish.js"];
      let U = null;
      const current = () => U;
      function suite(vol = 0) {
        return __async(this, null, function* () {
          const items = inVolume(vol).filter((l) => store.path(l.id)).map((l) => pieceOf(l));
          if (!items.length) {
            go.title();
            return;
          }
          const line = timeline(items.map((q) => q.score));
          items.forEach((q, i) => Object.assign(q, line[i]));
          const back = G.mode === "suite" ? U == null ? void 0 : U.back : G.mode === "wall";
          audio.unlock();
          audio.quiet();
          for (const q of items) audio.prepare(partsOf(q.score));
          const me = U = {
            vol,
            items,
            k: -1,
            sent: 0,
            chain: null,
            // 接上了声卡
            clock: null,
            // 开演以后才有：接上声卡就看声卡的钟，没接上看 own
            own: 0,
            last: 0,
            wait: 1.5,
            // 声卡还没醒，最多等它这么多秒
            t0: 0.5,
            end: line.at(-1).t0 + length(line.at(-1).score) - 1.2,
            cells: [],
            done: false,
            second: false,
            back
          };
          yield newSheet(
            () => {
              show("suite");
              paintBack();
              $("s-coda").hidden = true;
              $("s-stop").hidden = false;
              $("s-title").textContent = back ? "回海报墙" : "回标题";
              U.cells = items.map(() => document.createElement("i"));
              $("s-hang").replaceChildren(...U.cells);
              hang();
              strip.reset();
            },
            LOOKS.canon,
            "dark"
          );
          const run = G.run;
          yield sleep(500);
          if (U !== me || run !== G.run || G.mode !== "suite") return;
          U.clock = () => me.chain ? audio.time : me.own;
        });
      }
      function plug() {
        var _a, _b;
        U.chain = audio.chain();
        U.sent = Math.max(0, U.k);
        U.t0 = audio.time + 0.5 - ((_b = (_a = U.items[U.k]) == null ? void 0 : _a.t0) != null ? _b : 0);
      }
      function hang() {
        if (!U || G.mode !== "suite") return;
        const n = U.items.length;
        const foot = $("s-coda").hidden ? G.band : $("s-coda").offsetHeight;
        $("s-hang").style.bottom = foot + "px";
        const W = G.W - 48;
        const H = G.H - foot - Math.max(0, rim.under - 16) - 48;
        let best = { w: 0 };
        for (let c = 1; c <= n; c++) {
          const g = 10;
          const r = Math.ceil(n / c);
          const w = Math.min((W - g * (c - 1)) / c, (H - g * (r - 1)) / r * 5 / 7, 230);
          if (w > best.w + 0.5) best = { w, c, g };
        }
        const st = $("s-hang").style;
        const rows = Math.ceil(n / best.c);
        st.setProperty("--n", best.c);
        st.setProperty("--w", Math.floor(best.w) + "px");
        st.setProperty("--g", best.g + "px");
        const h = best.w * 1.4;
        const all = rows * h + (rows - 1) * best.g;
        const room = rows > 1 ? (H + 48 + all) / 2 : H + 48;
        st.setProperty("--z", Math.min(clamp(250 / best.w, 1.35, 4.4), (room - 8) / h));
        U.cells.forEach((e, i) => {
          e.style.transformOrigin = "".concat(best.c > 1 ? i % best.c / (best.c - 1) * 100 : 50, "% ").concat(rows > 1 ? Math.floor(i / best.c) / (rows - 1) * 100 : 50, "%");
        });
      }
      hooks.layout.push(hang);
      hooks.frame.push(() => {
        var _a, _b, _c;
        if (G.mode !== "suite" || G.shownAt === Infinity || !(U == null ? void 0 : U.clock) || U.done) return;
        const now = performance.now();
        const dt = Math.min(0.1, (now - U.last) / 1e3);
        U.last = now;
        if (!U.chain && audio.on) plug();
        if (!U.chain && (U.wait -= dt) < 0) U.own += dt;
        const t = U.clock() - U.t0;
        while (U.sent < U.items.length && U.items[U.sent].t0 < t + 1.2) {
          const q = U.items[U.sent++];
          if (q.t0 > t - 0.05) (_a = U.chain) == null ? void 0 : _a.add(q.score, U.t0 + q.t0, q.link);
        }
        const k = Math.max(
          U.k,
          U.items.findLastIndex((q) => q.t0 <= t)
        );
        if (k !== U.k && k >= 0) {
          (_b = U.cells[U.k]) == null ? void 0 : _b.classList.replace("now", "done");
          for (let i = Math.max(0, U.k); i < k; i++) {
            if (i === U.k && U.second) continue;
            stamp(i, true);
            U.cells[i].className = "done";
          }
          U.k = k;
          if (U.items[k].look !== G.look) {
            dress(U.items[k].look);
            paintBack();
          }
          strip.reset();
          U.cells[k].classList.add("now");
          stamp(k, false);
          U.second = false;
        }
        if (k >= 0) {
          const q = U.items[k];
          const b = (t - q.t0) / q.beat;
          if (!U.second && b >= Math.min(q.beats.length - 1, (_c = q.L.echo[0].delay) != null ? _c : 1)) {
            U.second = true;
            stamp(k, true);
          }
          strip.draw({
            C: q.C,
            beats: q.beats,
            look: q.look,
            skin: q.skin,
            rows: q.rows,
            perform: clamp(b, 0, q.beats.length - 1e-3),
            pad: $("s-stop").offsetWidth + 24
          });
        }
        if (t > U.end) finish();
      });
      function stamp(i, full, quick = false) {
        const q = U.items[i];
        const c = full ? copyOf(thumb(q.l)) : thumb(q.l, 420, { reveal: [1, 0, q.look.night ? 1 : 0] });
        roll(U.cells[i], c, !quick && motion() ? 360 : 0);
        if (!quick) audio.fx("roller", 0.16);
      }
      const reprint = () => U.cells.forEach((e, i) => {
        if (!e.firstChild) return;
        e.replaceChildren();
        stamp(i, i < U.k || U.second || U.done, true);
      });
      function rush() {
        if (!(U == null ? void 0 : U.clock) || U.done || G.mode !== "suite") return;
        audio.stop();
        const me = U;
        const todo = U.items.map((_, i) => i).filter((i) => i > U.k || i === U.k && !U.second);
        for (const e of U.cells) e.className = "done";
        U.k = U.items.length;
        finish();
        const work = () => {
          const t0 = performance.now();
          while (todo.length && performance.now() - t0 < 12) stamp(todo.shift(), true, true);
          if (todo.length && U === me && G.mode === "suite") setTimeout(work, 8);
        };
        work();
      }
      let asked = -1e9;
      function nudge() {
        if (!(U == null ? void 0 : U.clock) || U.done) return;
        const t = performance.now() - asked;
        if (t > 350 && t < 4e3) return rush();
        if (t >= 4e3) {
          asked = performance.now();
          toast("再点一下，剩下的直接印完");
        }
      }
      function finish() {
        var _a;
        U.done = true;
        (_a = U.cells[U.k]) == null ? void 0 : _a.classList.replace("now", "done");
        audio.fx("register", 0.8);
        dress(LOOKS.canon);
        paintBack();
        const n = U.items.reduce((s, q) => s + q.path.length, 0);
        const sec = Math.round(U.end);
        $("s-text").textContent = "".concat(U.items.length, " 首连起来 ").concat(sec > 59 ? Math.floor(sec / 60) + " 分 " : "").concat(sec % 60, " 秒，一共走了 ").concat(n, " 步。");
        say($("s-text").textContent);
        const nx = U.back ? null : nextAfter(codaOf(U.vol));
        $("s-next").hidden = !nx;
        $("s-next").textContent = nx ? "接着玩「".concat(CHAPTERS[nx.ch].name, "」") : "";
        $("s-title").classList.toggle("big", !nx);
        $("band").hidden = true;
        $("s-coda").hidden = false;
        hang();
        const me = U;
        setTimeout(() => U === me && G.mode === "suite" && $(nx ? "s-next" : "s-title").focus(), 400);
      }
      const home = () => U.back ? go.wall() : go.title();
      const onto = () => go.open(nextAfter(codaOf(U.vol)));
      function wallPicture() {
        const n = U.items.length;
        const c = Math.ceil(Math.sqrt(n * 1.9));
        const r = Math.ceil(n / c);
        const w = Math.min(FINE.wall, Math.floor(FINE.side / (c * 1.08 + 0.08)));
        const h = w * 1.4;
        const g = Math.round(w * 0.08);
        const o = document.createElement("canvas");
        o.width = c * w + (c + 1) * g;
        o.height = r * h + (r + 1) * g;
        const x = o.getContext("2d");
        x.fillStyle = LOOKS.canon.css.ink;
        x.fillRect(0, 0, o.width, o.height);
        U.items.forEach((q, i) => x.drawImage(thumb(q.l), g + i % c * (w + g), g + Math.floor(i / c) * (h + g), w, h));
        savePicture(o, "对位-".concat(VOLUMES[U.vol].name, ".png"));
      }
      const wallWave = (b) => record(
        b,
        U.items.map((q) => q.score),
        "对位-".concat(VOLUMES[U.vol].name, ".wav")
      );
      return { current, suite, reprint, rush, nudge, home, onto, wallPicture, wallWave };
    })();
    $m["modal.js"] = (() => {
      const document = $m["dom.js"].document;
      const performance = { now: $m["plat.js"].now };
      const { G, $ } = $m["state.js"];
      const HOME = { title: "t-go", win: "w-next", wall: "l-back" };
      const all = [...document.querySelectorAll(".modal")];
      let opener = null;
      const lifted = () => all.find((m) => !m.hidden);
      function lay(id, on) {
        var _a;
        const m = $(id);
        if (m.hidden !== on) return false;
        G.demo = false;
        m.hidden = !on;
        G.swapAt = performance.now();
        for (const n of document.body.children) if (n !== m && n.id !== "live" && n.id !== "toast") n.inert = on;
        if (on) opener = document.activeElement;
        else {
          const back = (opener == null ? void 0 : opener.offsetWidth) && (opener.id !== "board" || G.mode === "play") ? opener : $((_a = HOME[G.mode]) != null ? _a : "board");
          back.focus({ preventScroll: true });
        }
        return true;
      }
      for (const m of all)
        m.addEventListener(
          "click",
          (e) => {
            if (!e.detail || performance.now() - G.swapAt >= 400) {
              if (e.target === m) lay(m.id, false);
              return;
            }
            G.swapAt = performance.now();
            e.preventDefault();
            e.stopPropagation();
          },
          true
        );
      return { lifted, lay };
    })();
    $m["tiles.js"] = (() => {
      const square = (g, e) => g.fillRect(-e, -e, 2 * e, 2 * e);
      const dot = (g, x, y, r) => {
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fill();
      };
      const line = (g, w, ...pts) => {
        g.lineWidth = w;
        g.beginPath();
        pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
        g.stroke();
      };
      const corners = (g, e) => {
        for (const [i, j] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
          g.beginPath();
          g.moveTo(i * e, j * e);
          g.lineTo(i * (e - 0.25), j * e);
          g.lineTo(i * e, j * (e - 0.25));
          g.fill();
        }
      };
      const hole = (g) => {
        for (let k = -2; k < 3; k++)
          for (const s of [-1, 1]) {
            const a = Math.max(-0.42, k * 0.19 - 0.055);
            const n = Math.min(0.42, k * 0.19 + 0.055) - a;
            g.fillRect(a, s * 0.4 - 0.025, n, 0.05);
            g.fillRect(s * 0.4 - 0.025, a, 0.05, n);
          }
      };
      const brick = (f) => (g, lit, dark) => {
        square(g, 0.48);
        g.fillStyle = lit;
        square(g, 0.435);
        g.fillStyle = g.strokeStyle = dark;
        f(g, lit);
      };
      const TILES = {
        t4: [
          brick((g, lit) => {
            square(g, 0.37);
            g.fillStyle = lit;
            corners(g, 0.32);
          }),
          (g) => (hole(g), corners(g, 0.33))
        ],
        i4: [
          brick((g) => {
            g.lineWidth = 0.045;
            g.strokeRect(-0.34, -0.34, 0.68, 0.68);
            corners(g, 0.35);
          })
        ],
        t13: [
          brick((g) => {
            g.lineWidth = 0.035;
            g.strokeRect(-0.36, -0.36, 0.72, 0.72);
            g.fillRect(-0.25, 0.05, 0.5, 0.05);
            g.fillRect(-0.15, -0.09, 0.3, 0.14);
          })
        ],
        t14: [(g) => (hole(g), dot(g, -0.14, 0, 0.09), dot(g, 0.14, 0, 0.09))],
        t15: [
          brick((g) => {
            for (const y of [-0.27, -0.09, 0.09, 0.27])
              line(g, 0.06, ...Array.from({ length: 21 }, (_, i) => [i * 0.037 - 0.37, y - 0.045 * Math.sin((i * 0.037 - 0.37) * 13)]));
          })
        ],
        t16: [brick((g) => [-0.24, 0.05].forEach((x) => line(g, 0.1, [x, -0.27], [x + 0.21, 0], [x, 0.27])))],
        t17: [
          brick((g, lit) => {
            dot(g, 0, 0, 0.4);
            g.fillStyle = g.strokeStyle = lit;
            g.lineWidth = 0.075;
            for (const s of [-1, 1]) {
              g.beginPath();
              g.arc(0, s * 0.11, 0.11, s < 0 ? 0 : Math.PI, s < 0 ? Math.PI / 2 : -Math.PI / 2, true);
              g.stroke();
              dot(g, s * 0.25, s * 0.04, 0.05);
            }
            line(g, 0.06, [-0.18, 0.22], [0.18, -0.22]);
          })
        ],
        t18: [
          brick((g) => {
            for (const s of [-1, 1]) {
              g.fillRect(s < 0 ? -0.34 : -0.14, s * 0.18 - 0.045, 0.48, 0.09);
              g.beginPath();
              g.moveTo(-s * 0.38, s * 0.18);
              g.lineTo(-s * 0.14, s * 0.18 - 0.15);
              g.lineTo(-s * 0.14, s * 0.18 + 0.15);
              g.fill();
            }
          })
        ]
      };
      const wide = (id) => TILES[id] ? TILES[id].length * 1.08 - 0.08 : 0;
      function tiles(g, id, u, { css, night }) {
        const [lit, dark] = night ? [css.ink, css.paper] : [css.paper, css.ink];
        TILES[id].forEach((f, i) => {
          g.save();
          g.translate(u * (i * 1.08 + 0.5), u / 2);
          g.scale(u, u);
          g.fillStyle = g.strokeStyle = css.ink;
          f(g, lit, dark);
          g.restore();
        });
      }
      return { wide, tiles };
    })();
    $m["demo.js"] = (() => {
      const { now } = $m["plat.js"];
      const { document } = $m["dom.js"];
      const { box } = $m["box.js"];
      const { hooks } = $m["view.js"];
      const { G } = $m["state.js"];
      const { tiles, wide } = $m["tiles.js"];
      const U = 52;
      const at = ({ x, y }) => [x * U + U / 2, y * U * 0.8 + U / 2];
      let C = null;
      let from = [];
      let to = [];
      let since = 0;
      let next = false;
      const board = () => document.getElementById("h-board");
      function stage(c) {
        C = c;
        board().sketch = paint;
        board().tall = (c.h * 0.8 + 0.2) / c.w;
      }
      function icon(id) {
        if (!wide(id)) return [];
        const e = document.createElement("i");
        e.className = "tile";
        e.wide = wide(id);
        e.sketch = (g, n) => {
          g.save();
          g.translate(n.x, n.y);
          tiles(g, id, n.h, G.look);
          g.restore();
        };
        return [e];
      }
      const spot = (v) => {
        const t = document.documentElement.cls.has("still") ? 1 : Math.min(1, (now() - since) / 220);
        const e = 1 - (1 - t) ** 2;
        return [0, 1].map((i) => {
          var _a, _b;
          return ((_a = from[v]) != null ? _a : to[v])[i] + (to[v][i] - ((_b = from[v]) != null ? _b : to[v])[i]) * e;
        });
      };
      function pose(c, pos, arrow) {
        from = to.length ? [spot(0), spot(1)] : [];
        to = pos.slice(0, 2).map((p) => at(c.cells[p]));
        since = now();
        next = arrow;
        board().stain();
      }
      hooks.frame.push(() => !document.getElementById("help").hidden && now() - since < 300 && board().stain());
      const ring = (g, x, y, r, w, color, fill) => {
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        if (fill) g.fillStyle = fill, g.fill();
        if (!w) return;
        g.lineWidth = w;
        g.strokeStyle = color;
        g.stroke();
      };
      function paint(g, n, c) {
        if (!C || !to.length) return;
        const k = n.w / (C.w * U);
        g.save();
        g.translate(n.x, n.y);
        g.scale(k, k);
        for (const q of C.cells) {
          const [x, y] = at(q);
          box(g, x - U / 2 + 2, y - U / 2 + 2, U - 4, U - 4, 5, "#f4f7f9");
        }
        C.mark.slice(0, 2).forEach((p, v) => {
          const [x, y] = at(C.cells[p]);
          const color = v ? "#1b45d6" : "#ff4655";
          ring(g, x, y, v ? 15 : 10, 2.2, color);
          g.beginPath();
          g.moveTo(x - 20, y);
          g.lineTo(x + 20, y);
          g.moveTo(x, y - 20);
          g.lineTo(x, y + 20);
          g.stroke();
        });
        const [ex, ey] = spot(1);
        ring(g, ex, ey, 15, 7, "#1b45d6", "#f4f7f9");
        if (next) {
          g.beginPath();
          g.moveTo(ex - 4, ey - 6);
          g.lineTo(ex + 6, ey);
          g.lineTo(ex - 4, ey + 6);
          g.closePath();
          g.fillStyle = "#1b1347";
          g.fill();
        }
        const [mx, my] = spot(0);
        ring(g, mx, my, 11, 0, "", "#ff4655");
        g.restore();
      }
      return { stage, icon, pose };
    })();
    $m["title.js"] = (() => {
      const performance = { now: $m["plat.js"].now };
      const { compile, initial, step, won, DIRS } = $m["core.js"];
      const { camera } = $m["press.js"];
      const { YOU, ECHO, letteringWidth } = $m["letter.js"];
      const { G, clamp, motion } = $m["state.js"];
      const C = compile({
        grid: ["    ...", "       ", "...    "],
        echo: [{ kind: "canon", delay: 1 }],
        start: [
          [0, 2],
          [4, 0]
        ],
        mark: [
          [2, 2],
          [6, 0]
        ]
      });
      const CELL = 30.25;
      const PX = 100;
      let S = null;
      let act = null;
      let t0 = -1e9;
      const tops = [
        [0, 0],
        [0, 0]
      ];
      const solvedTitle = () => won(C, S);
      function reset(done) {
        S = done ? { ...initial(C), pos: [...C.mark] } : initial(C);
        act = null;
        t0 = -1e9;
        G.dirty = 2;
      }
      const place = () => {
        const size = Math.min(G.W * 0.3, G.H * 0.42);
        return { size, x: (G.W - letteringWidth(size)) / 2, y: G.H * 0.19 };
      };
      function move(d) {
        const r = step(C, S, d);
        S = r.S;
        act = r.act;
        t0 = performance.now();
        G.dirty = 3;
      }
      const skew = (v) => v > 1 || (S == null ? void 0 : S.pos[v]) === C.mark[v] ? [0, 0] : v ? [12, -7] : [-12, 7];
      function pieces(now) {
        const { size, x, y } = place();
        const k = size / 100;
        const t = motion() ? clamp((now - t0) / 140) : 1;
        const e = 1 - (1 - t) ** 3;
        const out = [];
        const over = [];
        if (t < 1) G.dirty = 2;
        const put = (X, Y, r, half, a, b, kind, to = out) => to.push(X / PX, Y / PX, 0, 0, r / PX, r / PX, half / PX, 0, a, b, 0, 1, kind, 0, 0, 0);
        [YOU, ECHO].forEach((q, v) => {
          const at = (i) => C.cells[i].x - C.cells[C.mark[v]].x;
          const a = act == null ? void 0 : act[v];
          let c = at(S.pos[v]);
          let up = 0;
          if (a && a.d >= 0 && !a.bump) {
            c = at(a.from) + (at(a.to) - at(a.from)) * e;
          } else if (a && a.d >= 0) {
            const s = Math.sin(t * Math.PI) * 0.2;
            c += DIRS[a.d][0] * s;
            up = DIRS[a.d][1] * s;
          }
          const X = x + (q.x + c * CELL) * k;
          const Y = y + (q.y + up * CELL) * k;
          const r = q.r * k;
          tops[v] = [X, Y - r];
          if (!v) {
            put(X, Y, r + 3, 0, 0, 0, 0);
            put(X, Y, r, 0, 1, 0, 0);
          } else {
            const w = (q.r - q.hole) * k;
            put(X, Y, r, w / 2, 0, 1, 1, over);
          }
        });
        const cam = camera({ cx: G.W / 2 / PX, cy: G.H / 2 / PX, scale: PX, tilt: 0, w: G.W, h: G.H });
        cam.bounds = [-1, -1, 1, 1];
        return { decals: new Float32Array(out), overs: new Float32Array(over), cam };
      }
      return { tops, solvedTitle, reset, place, move, skew, pieces };
    })();
    $m["screens.js"] = (() => {
      const document = $m["dom.js"].document;
      const performance = { now: $m["plat.js"].now };
      const { G, go, $, opts, sleep, toBoard, early, touch, toast, motion, hushed } = $m["state.js"];
      const { want, cv, ratio, mount, shakes } = $m["host.js"];
      const { lay } = $m["modal.js"];
      const { due } = $m["lesson.js"];
      const { LESSONS } = $m["lessons.js"];
      const { icon } = $m["demo.js"];
      const { LOOKS } = $m["looks.js"];
      const { store } = $m["store.js"];
      const { plate, ink } = $m["poster.js"];
      const {
        LEVELS,
        VOLUMES,
        CHAPTERS,
        chapterOf,
        chapterNo,
        chaptersIn,
        inChapter,
        inVolume,
        codaOf,
        solved,
        unlocked,
        lockOf,
        nextAfter,
        numberOf,
        two,
        isExtra,
        levelOf,
        deal
      } = $m["course.js"];
      const { audio, press, newSheet, show, paintBack, layout, hooks } = $m["view.js"];
      const { dry } = $m["tags.js"];
      const { thumb, cover, forgetThumbs, lookOf } = $m["piece.js"];
      const { lettering, letteringWidth } = $m["letter.js"];
      const sign = $m["title.js"];
      const { suite, current } = $m["suite.js"];
      let anew = want("new") !== null;
      const upNext = () => {
        var _a, _b;
        const l = levelOf(store.data.last);
        return !l ? LEVELS[0] : solved(l) && ((_a = store.data.now) == null ? void 0 : _a.id) !== l.id ? (_b = nextAfter(l)) != null ? _b : l : l;
      };
      const resume = () => {
        store.data.seen.title = 1;
        if (anew) basics();
        else go.open(upNext());
        anew = false;
      };
      function basics() {
        var _a;
        const l = G.mode === "play" ? levelOf((_a = G.L.for) != null ? _a : G.L.id) : upNext();
        const base = LESSONS.filter((q) => q.ch === "canon" && numberOf(levelOf(q.for)) <= numberOf(l));
        go.open(l, { card: false, first: [...base, ...due(l).filter((q) => !base.includes(q))] });
      }
      G.title = sign;
      function title() {
        return __async(this, null, function* () {
          audio.quiet();
          yield newSheet(
            () => {
              const n = LEVELS.filter(solved).length;
              const old = !anew && (n > 0 || !!store.data.seen.title);
              show("title");
              sign.reset(old);
              paintBack();
              $("t-go").textContent = old ? "继续" : "开始";
              $("t-foot").textContent = n ? "已解开 ".concat(n, " / ").concat(LEVELS.length) : "";
              $("t-lead").hidden = !anew && n > 3;
              $("t-still").hidden = !hushed();
              $("t-wall").hidden = !old && !opts().all;
              $("t-who").hidden = old;
              $("t-go").focus({ preventScroll: true });
              if (!old) rehearse();
            },
            LOOKS.canon,
            "blue"
          );
        });
      }
      const who = [...$("t-who").children];
      hooks.frame.push(() => {
        if (G.mode !== "title" || $("t-who").hidden) return;
        sign.tops.forEach(([x, y], v) => {
          who[v].hidden = !dry();
          who[v].style.transform = "translate(".concat(x.toFixed(1), "px,").concat(y.toFixed(1), "px)");
        });
      });
      function rehearse() {
        return __async(this, null, function* () {
          const run = G.run;
          const on = () => run === G.run;
          for (let i = 0; i < 3; i++) {
            yield sleep(i ? 4e3 : 1200);
            if (!on() || i && !motion()) return;
            if (i) {
              sign.reset(false);
              yield sleep(900);
            }
            while (on() && !sign.solvedTitle()) {
              sign.move(1);
              yield sleep(620);
            }
          }
        });
      }
      let answer = null;
      function card(l) {
        return __async(this, null, function* () {
          answer == null ? void 0 : answer(false);
          const pressed = new Promise((r) => {
            answer = (v) => {
              answer = null;
              r(v);
            };
          });
          G.paintCard = () => paintCard(l);
          newSheet(
            () => {
              var _a;
              show("card");
              const { no, name, line, vol } = chapterOf(l);
              const first = vol && l === inVolume(vol)[0];
              $("c-name").textContent = "".concat(first ? "".concat(VOLUMES[vol].no, "「").concat(VOLUMES[vol].name, "」　") : "").concat(no, "　").concat(name);
              $("c-line").textContent = deal(l).L.lent ? line.replace("从前的你", "一份备好的走法") : line;
              const { id } = (_a = LESSONS.find((q) => levelOf(q.for).ch === l.ch)) != null ? _a : {};
              $("c-tile").replaceChildren(...vol === 2 ? icon(id, 156) : []);
              $("card").style.setProperty("--n", name.length);
              toBoard();
              $("c-foot").textContent = touch() ? "点一下开始" : "按任意键开始";
              paintBack();
            },
            lookOf(l),
            "blue"
          );
          return pressed;
        });
      }
      const cardDone = (ok) => answer == null ? void 0 : answer(ok);
      const WARP = {
        canon: ({ x, d, a, b }) => {
          a(() => x.translate(-d, -d * 0.55));
          b(() => x.translate(d, d * 0.55));
        },
        inv: ({ x, a, b }) => {
          a();
          b(() => x.scale(1, -1));
        },
        crab: ({ x, a, b }) => {
          a();
          b(() => x.scale(-1, 1));
        },
        fugue: ({ x, d, a, b, c }) => {
          a(() => x.translate(-d, -d * 0.55));
          b();
          c(() => x.translate(d, d * 0.55));
        },
        contra: ({ x, a, b }) => {
          a();
          b(() => x.rotate(Math.PI));
        },
        // 处处反着
        turn: ({ x, name, size, a, b }) => {
          a();
          [...name].forEach(
            (q, i) => b(() => {
              x.translate((i - (name.length - 1) / 2) * size, 0);
              x.rotate(Math.PI / 2);
            }, q)
          );
        },
        // 每个字就地转四分之一圈
        slow: ({ x, a, b }) => {
          a();
          b(() => x.scale(1.36, 1));
        },
        // 拉长
        quick: ({ x, W, a, b }) => {
          a();
          for (const s of [-1, 1])
            b(() => {
              x.translate(s * W / 4, 0);
              x.scale(0.5, 1);
            });
        },
        // 同样长的地方印两遍
        ground: ({ x, W, size, a, b }) => {
          a(() => x.translate(0, -size * 0.1));
          for (const s of [-1, 0, 1])
            b(() => {
              x.translate(s * W / 3, size * 0.36);
              x.scale(1 / 3, 1 / 3);
            });
        },
        // 底下一遍一遍重复
        rest: ({ x, d, name, a, b }) => {
          a(() => x.translate(-d * 0.6, 0));
          b(() => x.translate(d * 0.6 - (x.measureText(name).width - x.measureText(name[0]).width) / 2, d * 0.4), name[0]);
        },
        // 空了一个字
        beat: ({ x, W, size, a, b }) => {
          a();
          b(() => {
            x.beginPath();
            for (let i = -8; i < 8; i += 2) x.rect(i * W / 14, -size, W / 14, size * 2);
            x.clip();
          });
        },
        // 一拍有，一拍没有
        glide: ({ x, a, b }) => {
          a();
          b(() => x.transform(1, 0, -0.42, 1, 0, 0));
        },
        // 往一边滑
        bow: ({ x, W, size, a, b }) => {
          a();
          b(() => {
            const q = size * 0.3;
            x.beginPath();
            for (let i = -W / 2 - size; i < W / 2 + size; i += q * 1.7) {
              x.moveTo(i, -size * 0.6);
              x.lineTo(i + q * 0.85, -size * 0.6);
              x.lineTo(i + size * 0.5 + q * 0.85, 0);
              x.lineTo(i + q * 0.85, size * 0.6);
              x.lineTo(i, size * 0.6);
              x.lineTo(i + size * 0.5, 0);
              x.closePath();
            }
            x.clip();
          });
        },
        // 切成一排朝右的箭头
        segno: ({ x, d, size, name, a, b }) => {
          const at = (i, up) => () => {
            x.translate((i - 0.5) * size, up * d);
            if (up) x.globalAlpha = 0.45;
          };
          a(at(0, 0), name[0]);
          b(at(1, 0), name[1]);
          b(at(0, 1), name[1]);
          a(at(1, -1), name[0]);
        },
        double: ({ x, W, size, d, a, b }) => {
          const half = (s) => () => {
            x.beginPath();
            x.rect(-W, s < 0 ? -size : 0, W * 2, size);
            x.clip();
            x.translate(s * d * 0.7, 0);
          };
          a(half(-1));
          b(half(1));
        }
        // 上半截归你，下半截归它
      };
      function paintCard(l) {
        var _a;
        const w = cv.width;
        const h = cv.height;
        const [c, x] = plate(w, h);
        const { name } = chapterOf(l);
        const size = Math.min(w * 0.92 / name.length, w * 0.34, h * 0.46);
        if (l.ch === "coda3") {
          lettering(x, (w - letteringWidth(size)) / 2, h * 0.42 - size / 2, size, ink(1), ink(0, 1));
          press.setBackground(c);
          return;
        }
        x.font = "bold ".concat(size, "px sans-serif");
        x.textAlign = "center";
        x.textBaseline = "middle";
        const put = (col) => (warp, text = name) => {
          x.save();
          x.translate(w / 2, h * 0.42);
          warp == null ? void 0 : warp();
          x.fillStyle = col;
          x.fillText(text, 0, 0);
          x.restore();
        };
        const both = ({ a, b }) => {
          a();
          b();
        };
        ((_a = WARP[l.ch]) != null ? _a : both)({
          x,
          name,
          size,
          W: size * name.length,
          d: size * 0.09,
          a: put(ink(1, 0)),
          b: put(ink(0, 1)),
          c: put(ink(0, 0, 1))
        });
        press.setBackground(c);
      }
      const el = (tag, cls, ...kids) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        n.append(...kids);
        return n;
      };
      const doors = /* @__PURE__ */ new Map();
      let picked = "";
      let jumped = -1e9;
      function door(b, l) {
        const ok = unlocked(l);
        doors.set(l.id, b);
        b.type = "button";
        if (!ok) {
          b.setAttribute("aria-disabled", "true");
          b.title = lockOf(l);
        }
        b.onclick = (e) => {
          if (early(e) || performance.now() - jumped < 400) return;
          audio.unlock();
          picked = l.id;
          if (!ok) toast(lockOf(l), 2600);
          else if (solved(l)) go.poster(l, true);
          else go.open(l);
        };
        return b;
      }
      function tile(l) {
        const ok = unlocked(l);
        const rec = store.data.solved[l.id];
        const best = rec && rec.n <= l.par;
        const extra = isExtra(l);
        const b = door(el("button", "", el("span", "thumb"), el("span", "cap", ok ? l.name : two(l))), l);
        if (extra && ok) b.lastChild.prepend(el("small", "", "加演"));
        if (best) b.append(el("i", "best"));
        const how = rec ? "".concat(rec.n, " 步，").concat(best ? "没有更短的了" : "最短是 ".concat(l.par, " 步")) : "";
        if (rec) b.title = how;
        const name = ok ? (extra ? "加演 " : "") + l.name : "还没开";
        b.setAttribute("aria-label", "".concat(numberOf(l), " ").concat(name).concat(b.title && "，".concat(b.title)));
        return b;
      }
      function chapterBox(ch) {
        const { no, name } = CHAPTERS[ch];
        const { paper, b, ink: ink2 } = LOOKS[ch].css;
        const head = el("h4", "cover", el("span", "thumb"), el("span", "cap", name));
        const list = el("ul");
        const box = el("section", "ch", head, list);
        box.setAttribute("aria-label", "".concat(no, " ").concat(name));
        box.style.cssText = "--pp:".concat(paper, ";--pb:").concat(b, ";--pi:").concat(ink2);
        sheets.push({ at: head.firstChild, make: (w) => cover(ch, chapterNo(ch), w) });
        for (const l of inChapter(ch)) {
          const t = tile(l);
          list.append(el("li", "", t));
          sheets.push({ at: t.firstChild, make: (w) => thumb(l, w, { bare: true }) });
        }
        rowOf.set(ch, box);
        return box;
      }
      function finaleSticker(l) {
        const b = door(el("button", solved(l) ? "last done" : "last", el("b", "", "终曲")), l);
        b.setAttribute("aria-label", "终曲".concat(unlocked(l) ? " " + l.name : "，" + b.title));
        const row = el("div", "end", b);
        rowOf.set(l.ch, row);
        return row;
      }
      function volumeBox({ no, name }, i) {
        const all = inVolume(i);
        const n = all.filter(solved).length;
        const play = el("button", "all", "连起来听");
        play.type = "button";
        play.hidden = n < 2;
        doors.set(name, play);
        play.onclick = (e) => {
          if (early(e)) return;
          audio.unlock();
          picked = name;
          suite(i);
        };
        const box = el(
          "section",
          "vol",
          el("div", "vh", el("h3", "", "".concat(no, "　").concat(name)), el("p", "", "".concat(n, " / ").concat(all.length)), play),
          ...chaptersIn(i).map(chapterBox),
          finaleSticker(codaOf(i))
        );
        box.setAttribute("aria-label", "".concat(no, " ").concat(name));
        return box;
      }
      const rowOf = /* @__PURE__ */ new Map();
      const topOf = (box) => box.offsetTop - $("wall").querySelector("header").offsetHeight - 10;
      let left = null;
      let tall = 0;
      const eye = () => G.H * 0.35;
      function mark(y) {
        left = null;
        if (y < 1) return;
        for (const [ch, box] of rowOf)
          if (!left || box.offsetTop <= y + eye()) left = [ch, (y + eye() - box.offsetTop) / box.offsetHeight];
      }
      function recall() {
        const box = left && rowOf.get(left[0]);
        $("wall").scrollTop = box ? box.offsetTop + left[1] * box.offsetHeight - eye() : 0;
      }
      function here() {
        if (G.mode !== "wall") return;
        const y = $("wall").scrollTop;
        tall = $("l-grid").offsetHeight;
        if (!G.busy) mark(y);
        const vols = [...$("l-grid").children];
        const at = Math.max(
          0,
          vols.findLastIndex((v) => topOf(v) <= y + eye())
        );
        [...$("l-vols").children].forEach((b, i) => b.setAttribute("aria-current", i === at));
      }
      $("wall").addEventListener("scroll", here, { passive: true });
      $("l-vols").append(
        ...VOLUMES.map(({ name }, i) => {
          const b = el("button", "", name);
          b.type = "button";
          b.onclick = () => {
            jumped = performance.now();
            doors.get(inVolume(i)[0].id).focus({ preventScroll: true });
            $("wall").scrollTo({ top: i ? topOf($("l-grid").children[i]) : 0, behavior: motion() ? "smooth" : "auto" });
            here();
          };
          return b;
        })
      );
      let sheets = [];
      let printed = 0;
      const cellPx = () => Math.round($("l-grid").querySelector(".thumb").clientWidth * Math.min(2, ratio()));
      function printWall() {
        const run = G.run;
        const size = printed = cellPx();
        const far = (q) => Math.abs(q.at.getBoundingClientRect().top - G.H / 2);
        const todo = sheets.map((q) => [far(q), q]).sort((a, b) => a[0] - b[0]).map(([, q]) => q);
        const work = () => {
          const t0 = performance.now();
          while (todo.length && performance.now() - t0 < 12) {
            const q = todo.shift();
            q.at = mount(q.at, q.make(size));
          }
          if (todo.length && run === G.run && size === printed) setTimeout(work, 8);
        };
        work();
      }
      let later = 0;
      hooks.layout.push(() => {
        if (G.mode === "wall" && tall !== $("l-grid").offsetHeight) {
          recall();
          here();
        }
        clearTimeout(later);
        later = setTimeout(() => G.mode === "wall" && cellPx() > printed * 1.2 && printWall(), 300);
      });
      let from = null;
      const goBack = () => from ? go.open(from, { card: false }) : title();
      function wall() {
        return __async(this, null, function* () {
          var _a;
          const back = (G.mode === "win" || G.mode === "suite") && rowOf.size;
          if (G.mode === "play") from = levelOf((_a = G.L.for) != null ? _a : G.L.id);
          else if (G.mode === "title" || G.mode === "suite" && !current().back) from = null;
          audio.quiet();
          yield newSheet(() => {
            show("wall");
            const done = LEVELS.filter(solved).length;
            sheets = [];
            $("l-sum").textContent = "".concat(done, " / ").concat(LEVELS.length);
            $("l-key").hidden = !LEVELS.some((l) => solved(l) && store.data.solved[l.id].n <= l.par);
            $("l-grid").replaceChildren(...VOLUMES.map(volumeBox));
            const now = rowOf.get((from != null ? from : upNext()).ch);
            const spot = () => {
              var _a2;
              return (_a2 = doors.get(picked)) == null ? void 0 : _a2.getBoundingClientRect();
            };
            if (back) {
              recall();
              const r2 = spot();
              if (r2 && (r2.bottom < eye() / 2 || r2.top > G.H - 40)) $("wall").scrollTop += r2.top - eye();
            } else $("wall").scrollTop = topOf(now) < G.H * 0.3 ? 0 : topOf(now);
            mark($("wall").scrollTop);
            here();
            printWall();
            const r = back && spot();
            (r && r.top > 0 && r.bottom < G.H ? doors.get(picked) : $("l-back")).focus({ preventScroll: true });
          }, LOOKS.canon);
        });
      }
      const NUM = [
        ["o-music", "music"],
        ["o-fx", "fx"]
      ];
      const BOX = [
        ["o-arrows", "arrows"],
        ["o-clear", "clear"],
        ["o-all", "all"],
        ["o-buzz", "buzz"]
      ];
      $("m-buzz").hidden = !shakes;
      function menu(on) {
        if (!lay("menu", on) || !on) return;
        $("m-lost").hidden = store.persistent;
        const o = opts();
        for (const [id, k] of NUM) $(id).value = o[k];
        for (const [id, k] of BOX) $(id).checked = o[k];
        $("o-calm").checked = !motion();
        const top = G.mode === "title";
        $("m-head").textContent = top ? "设置" : "菜单";
        $("menu").setAttribute("aria-label", top ? "设置" : "菜单");
        $("m-close").textContent = top ? "好了" : "继续";
        $("m-title").hidden = $("m-wall").hidden = $("m-help").hidden = top;
        $("m-share").hidden = !top;
        $("m-close").focus();
      }
      for (const [id, k] of NUM)
        $(id).oninput = (e) => {
          store.set(k, +e.target.value);
          G.mute = false;
          audio.volume({ music: opts().music, fx: opts().fx });
        };
      for (const [id, k] of BOX)
        $(id).onchange = (e) => {
          store.set(k, e.target.checked);
          if (G.mode === "play" && !G.won) go.queue();
          if (k === "all" && G.mode === "wall") wall();
          if (k === "all" && G.mode === "title") $("t-wall").hidden = !$("t-who").hidden && !opts().all;
          layout();
        };
      $("o-calm").onchange = (e) => {
        G.lively = false;
        store.set("move", e.target.checked ? "less" : "full");
        G.dirty = 2;
        $("t-still").hidden = true;
      };
      function enliven() {
        store.set("move", "full");
        title();
      }
      let sure = -1e9;
      let last = -1e9;
      function wipe(b) {
        const now = performance.now();
        const hasty = now - last < 800;
        last = now;
        if (now - sure > 3500) {
          sure = now;
          b.textContent = "再点一次清空";
          setTimeout(() => {
            b.textContent = "清空存档";
          }, 3500);
          return;
        }
        if (hasty) return;
        store.reset();
        forgetThumbs();
        b.textContent = "清空存档";
        menu(false);
        title();
      }
      return { resume, basics, title, card, cardDone, printWall, goBack, wall, menu, enliven, wipe };
    })();
    $m["help.js"] = (() => {
      const document = $m["dom.js"].document;
      const { compile, trace } = $m["core.js"];
      const { G, $, touch, hand } = $m["state.js"];
      const { store } = $m["store.js"];
      const { LEVELS, solved, levelOf, ruleOf, signOf } = $m["course.js"];
      const { LESSONS } = $m["lessons.js"];
      const { met } = $m["lesson.js"];
      const { rows } = $m["rows.js"];
      const { lay } = $m["modal.js"];
      const { stage, pose, icon } = $m["demo.js"];
      const C = compile(LESSONS[0]);
      const PATH = [1, 1, 1];
      const beats = trace(C, PATH);
      const FRAMES = [
        [0, 0, 1300],
        [1, 1, 2300],
        [1, 2, 3200],
        [2, 3, 4200],
        [3, 4, 4200]
      ];
      const SIGNS = { t4: /[A-D1-4]/, i4: /[1-4]/, t13: /_/, t14: /[oepqr]/, t15: /~/, t16: /[\^>v<]/, t17: /@/, t18: /x/ };
      const kind = (e) => "".concat(e.kind, " ").concat(e.mirror, " ").concat(e.stride);
      const uses = (q, L) => {
        if (SIGNS[q.id]) return SIGNS[q.id].test(L.grid.join(""));
        return q.echo.length > 1 ? L.echo.length > 1 : L.echo.some((e) => kind(e) === kind(q.echo[0]));
      };
      const list = (id, qs) => $(id).replaceChildren(
        ...qs.map(({ id: id2, learn: [name, text] }) => {
          const li = document.createElement("li");
          li.append(...icon(id2), Object.assign(document.createElement("b"), { textContent: "".concat(name, "　") }), hand(text));
          return li;
        })
      );
      const book = $("help").firstElementChild;
      const peek = () => book.classList.toggle("more", book.scrollTop + book.clientHeight < book.scrollHeight - 24);
      book.addEventListener("scroll", peek);
      let timer = 0;
      function show(k) {
        if ($("help").hidden) return;
        peek();
        const [t, rule, ms] = FRAMES[k];
        const pos = t ? beats[t - 1].after.pos : C.start;
        pose(C, pos, t > 0 && t < PATH.length);
        for (const row of $("h-keys").children)
          [...row.children].slice(1).forEach((q, i) => q.style.opacity = i < t ? 1 : 0.25);
        [...$("h-rules").children].forEach((li, i) => li.classList.toggle("on", i === rule - 1));
        timer = setTimeout(() => show((k + 1) % FRAMES.length), ms);
      }
      function help(on) {
        if (!lay("help", on)) return;
        clearTimeout(timer);
        if (!on) return;
        stage(C);
        $("h-keys").replaceChildren(
          ...rows(PATH, [
            [hand("你按的"), 0],
            ["回声走的", 1]
          ])
        );
        for (const e of document.querySelectorAll("#help [data-by]")) e.hidden = e.dataset.by === "touch" !== touch();
        const L = G.mode === "play" && !G.L.for ? G.L : null;
        $("h-now").hidden = !L;
        if (L) $("h-now").textContent = "这一关：".concat([ruleOf(L), signOf(L)].filter(Boolean).join("；"), "。");
        const nth = (q) => {
          var _a;
          return LEVELS.indexOf(levelOf((_a = q.for) != null ? _a : q.id));
        };
        const all = [...LESSONS, ...LEVELS].filter((q) => q.learn).sort((a, b) => nth(a) - nth(b));
        const here = L ? all.filter((q) => uses(q, L)) : [];
        const last = levelOf(store.data.last);
        const known = all.filter((q) => !here.includes(q) && (q.for ? met(q) || solved(levelOf(q.for)) : solved(q) || q === last));
        const turned = !!L && G.skin[0] === 1;
        $("h-you").textContent = turned ? "这一关，圆环是你。" : "实心的是你。";
        $("h-its").textContent = !turned ? "圆环是你的回声。" : L.lent ? "实心的照着备好的走法走。" : "实心的是从前的你。";
        $("h-tape").textContent = turned && L.lent ? "一拍一步，走完就站着不动。" : "它照你当年解开这张棋盘的走法，一拍一步地走。";
        $("h-ear").hidden = turned;
        $("h-tape").hidden = !turned;
        $("h-here").hidden = !here.length;
        $("h-more").hidden = !known.length;
        list("h-here", here);
        list("h-known", known);
        $("h-ok").focus({ preventScroll: true });
        book.scrollTop = 0;
        show(0);
      }
      return { help };
    })();
    $m["app.js"] = (() => {
      var _a;
      const document = $m["dom.js"].document;
      const performance = { now: $m["plat.js"].now };
      const addEventListener = $m["plat.js"].hear;
      const { compile, initial } = $m["core.js"];
      const { solve } = $m["solve.js"];
      const { createInput } = $m["input.js"];
      const { LOOKS } = $m["looks.js"];
      const { G, go, $, opts, say, toast, toBoard, early, motion, touch } = $m["state.js"];
      const { want, away, expose, pad, grab } = $m["host.js"];
      const { hosted, openVault } = $m["files.js"];
      const { store } = $m["store.js"];
      const { sayBoard, sayEcho } = $m["say.js"];
      const { LEVELS, deal, checkSave, solved } = $m["course.js"];
      const { audio, press, layout, dress, paintBack, startLoop, ahead, hooks } = $m["view.js"];
      const { open, sheet, act, undo, restart, queue, count, mayRun, toward } = $m["play.js"];
      const { INST } = $m["audio.js"];
      const { hint, rest, closeHint } = $m["coach.js"];
      const { win, skip, poster, redo, next, forward, again, encore, leave, replay, picture, wave } = $m["finish.js"];
      const { suite, current, rush, nudge, reprint, home, onto, wallPicture, wallWave } = $m["suite.js"];
      const { title, card, cardDone, wall, printWall, goBack, menu, resume, basics, wipe, enliven } = $m["screens.js"];
      const { LESSONS } = $m["lessons.js"];
      const { onward, tell } = $m["lesson.js"];
      const { help } = $m["help.js"];
      const { lay, lifted } = $m["modal.js"];
      const { forgetThumbs } = $m["piece.js"];
      Object.assign(go, {
        open,
        sheet,
        act,
        undo,
        queue,
        count,
        win,
        poster,
        title,
        card,
        wall,
        suite,
        sound: (moves) => audio.step(
          moves.map((a, v) => ({
            voice: G.skin[v],
            mute: a.bump,
            d: a.d,
            midi: a.bump ? G.tune.ghost(v, a.from, a.d) : G.tune.at(v, a.to)
          })).filter((a) => a.d >= 0)
        )
      });
      hooks.frame.push((now) => {
        if (G.pending.length && now >= G.nextOk && !G.busy && act(G.pending.shift(), now)) input.buzz(36, 0.3);
      });
      const fire = (k, d, again2, spot) => {
        var _a2;
        audio.unlock();
        if (k === "pad") {
          toast("手柄已连接");
          return;
        }
        if (k === "mute") {
          G.mute = !G.mute;
          audio.volume(G.mute ? { music: 0, fx: 0 } : { music: opts().music, fx: opts().fx });
          toast(G.mute ? "静音" : opts().music || opts().fx ? "声音已打开" : "两个音量都是 0，去菜单里调");
          return;
        }
        if (G.shownAt === Infinity) return;
        if ((k === "menu" || k === "ok") && !motion() && performance.now() - G.shownAt < 300) return;
        const page = (n) => k === "move" && !(d & 1) && (n.scrollTop += d ? 120 : -120);
        if (lifted()) {
          if (k === "menu") lay(lifted().id, false);
          else page(lifted().firstElementChild);
          return;
        }
        if (G.mode === "title") {
          if (!again2 && !G.busy && (k === "move" || k === "ok")) resume();
          return;
        }
        if (G.mode === "card") {
          const calm = (_a2 = { move: 900, undo: 900, tap: 300 }[k]) != null ? _a2 : 0;
          if (again2 || G.busy || performance.now() - G.shownAt < calm) return;
          cardDone(k !== "menu");
          if (k === "menu") title();
          return;
        }
        if (G.mode === "win") {
          if (G.busy || again2) return;
          if (k === "ok") next();
          else if (k === "move" && d === 1 && performance.now() - G.shownAt > 900) forward();
          else if (k === "menu") leave();
          return;
        }
        if (G.mode === "wall") {
          if (k === "menu") goBack();
          else page($("wall"));
          return;
        }
        if (G.mode === "suite") {
          if (k === "menu") wall();
          else if (k === "ok") rush();
          else if (k === "tap") nudge();
          return;
        }
        if (G.won) {
          if (again2 || performance.now() - G.wonAt < (spot ? 1800 : 600)) return;
          if (G.L.for) {
            if (k === "menu") menu(true);
            else if (k !== "move" || performance.now() - G.wonAt > 1800) onward();
          } else if (k === "ok" || k === "tap" || k === "menu") skip();
          return;
        }
        if (k === "menu") {
          if ($("hint").hidden) menu(true);
          else closeHint();
          return;
        }
        if (G.demo) {
          if ((k === "tap" || k === "ok") && performance.now() - G.demoAt < 500) return;
          G.demo = false;
          return;
        }
        if (G.busy) return;
        if (k === "move") {
          if (again2 ? !G.pending.length && mayRun(d) : G.pending.length < 3) G.pending.push(d);
        } else if (k === "tap") {
          if (performance.now() - Math.max(G.swapAt, G.shownAt) < 400) return;
          const u = spot ? toward(spot) : -1;
          if (u >= 0) fire("move", u);
          else if (!LEVELS.some(solved)) toast(touch() ? "手指滑一下：往哪滑，就往哪走" : "用方向键走，或者点旁边的格子");
        } else if (k === "undo") undo();
        else if (k === "restart") restart();
        else if (k === "hint") hint();
        else if (k === "board") say(sayBoard(G.C, G.S));
        else if (k === "echo") say(sayEcho(G.C, G.S));
      };
      const input = createInput(pad, fire);
      pad.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const on = G.mode === "play" && !G.won && !G.busy && toward([e.clientX, e.clientY]) >= 0;
        pad.style.cursor = on ? "pointer" : "";
      });
      go.press = (d) => fire("move", d);
      go.again = () => fire("restart");
      function by(finger) {
        document.documentElement.classList.toggle("touch", finger);
        if (G.touch === finger) return;
        G.touch = finger;
        if (G.mode === "play" && !G.won) G.L.for ? tell() : rest();
      }
      by(G.touch);
      addEventListener("pointerdown", (e) => by(e.pointerType === "touch"), true);
      addEventListener("keydown", () => by(false), true);
      const click = (id, f) => {
        const b = $(id);
        b.addEventListener("click", (e) => {
          if (early(e)) return;
          audio.unlock();
          if (G.demo && id !== "b-menu")
            G.demo = false;
          else f(b);
          if (e.detail && G.mode === "play" && document.activeElement === b) toBoard();
        });
      };
      click("b-undo", undo);
      click("b-restart", restart);
      click("b-hint", hint);
      click("b-menu", () => menu(true));
      click("b-skip", onward);
      click("x-next", onward);
      click("b-next", next);
      click("t-go", resume);
      click("t-wall", wall);
      click("t-set", () => menu(true));
      click("t-help", () => help(true));
      click("t-lively", enliven);
      click("w-next", next);
      click("w-play", replay);
      click("w-save", picture);
      click("w-wav", wave);
      click("w-again", again);
      click("w-extra", encore);
      click("w-wall", wall);
      click("l-back", goBack);
      click("s-stop", wall);
      click("s-next", onto);
      click("s-title", home);
      click("s-again", () => suite(current().vol));
      click("s-save", wallPicture);
      click("s-wav", wallWave);
      click("m-close", () => menu(false));
      click("m-help", () => {
        menu(false);
        help(true);
      });
      click("h-ok", () => help(false));
      click("h-try", () => {
        help(false);
        basics();
      });
      click("m-title", () => {
        menu(false);
        title();
      });
      click("m-wall", () => {
        menu(false);
        wall();
      });
      click("m-reset", wipe);
      addEventListener("resize", layout);
      addEventListener("pointerup", () => audio.unlock());
      away((gone) => {
        audio.suspend(gone);
        G.dirty = 2;
      });
      press.onrestore = () => {
        var _a2, _b;
        forgetThumbs();
        paintBack();
        G.dirty = 3;
        (_b = (_a2 = { wall: printWall, suite: reprint, win: redo })[G.mode]) == null ? void 0 : _b.call(_a2);
      };
      if (hosted) {
        for (const id of ["w-save", "s-save", "w-wav", "s-wav"]) $(id).hidden = true;
        openVault(() => {
          $("w-save").hidden = $("s-save").hidden = false;
        });
      }
      store.load();
      checkSave();
      audio.open();
      store.heed = () => {
        if (!G.mute) audio.volume({ music: opts().music, fx: opts().fx });
        layout();
      };
      store.heed();
      dress(LOOKS.canon, "blue");
      document.title = "对位";
      expose("DW", {
        G,
        LEVELS,
        store,
        audio,
        press,
        open,
        act,
        undo,
        title,
        wall,
        suite,
        ahead,
        INST,
        get S() {
          return G.S;
        },
        get C() {
          return G.C;
        },
        get U() {
          return current();
        },
        show: (id) => sheet([...LEVELS, ...LESSONS].find((l) => l.id === id)),
        // 直接摆出一关或一张练习
        solve: () => solve(G.C, G.S),
        solveLevel: (l) => {
          var _a2;
          const C = (_a2 = deal(l).C) != null ? _a2 : compile(l);
          return solve(C, initial(C));
        }
      });
      startLoop();
      grab();
      const level = want("level");
      if (level) open((_a = LEVELS.find((l) => l.id === level)) != null ? _a : LEVELS[+level - 1], { card: false, first: [] });
      else title();
      return {};
    })();
    $m["ui.js"] = (() => {
      const { round, now } = $m["plat.js"];
      const face = (g, size, bold) => g.font = "".concat(bold ? "bold " : "").concat(size, "px sans-serif");
      function text(g, t, x, y, { size = 15, bold = true, color, align = "left" } = {}) {
        face(g, size, bold);
        g.textAlign = align;
        g.textBaseline = "middle";
        g.fillStyle = color;
        g.fillText(t, x, y);
      }
      const wide = (g, t, size, bold = true) => (face(g, size, bold), g.measureText(t).width);
      const known = {};
      function wrap(g, t, size, width, bold = true) {
        var _a, _b, _c;
        face(g, size, bold);
        const book = (_b = known[_a = size + (bold ? "b" : "")]) != null ? _b : known[_a] = {};
        const span = (s) => [...s].reduce((n, c) => {
          var _a2;
          return n + ((_a2 = book[c]) != null ? _a2 : book[c] = g.measureText(c).width);
        }, 0);
        const out = [""];
        let used = 0;
        const line = (s) => (out.push(s), used = span(s));
        const add = (s) => {
          var _a2, _b2;
          const w = span(s);
          const i = out.length - 1;
          if (used + w > width && !"，。：；、！？）」…".includes(s)) {
            const open = (_b2 = (_a2 = /[「（]$/.exec(out[i])) == null ? void 0 : _a2[0]) != null ? _b2 : "";
            if (open) out[i] = out[i].slice(0, -1);
            line(open);
          }
          if (s === " " && !out[out.length - 1]) return;
          out[out.length - 1] += s;
          used += w;
        };
        for (const w of (_c = t.match(/[\w.<>,/~-]+|\n|./g)) != null ? _c : []) {
          if (w === "\n") line("");
          else if (span(w) <= width) add(w);
          else for (const c of w) add(c);
        }
        return out;
      }
      function box(g, x, y, w, h, r, fill) {
        g.beginPath();
        r ? round(g, x, y, w, h, r) : g.rect(x, y, w, h);
        g.fillStyle = fill;
        g.fill();
      }
      const spots = {};
      let turned = -1e9;
      let since = -1e9;
      let fresh = false;
      const turn = (page) => page === "page" && (turned = since = now(), fresh = true);
      const shown = () => fresh && (turned = since = now(), fresh = false);
      const settle = () => (turned = -1e9, fresh = false);
      const spot = (page, x, y, w, h, f, t) => {
        spots[page].push({ x, y, w, h, f, t });
        turn(page);
      };
      const clear = (page) => {
        spots[page] = [];
        turn(page);
      };
      const wipe = () => Object.keys(spots).forEach(clear);
      function button(g, page, x, y, w, h, label, f, { ink, sheet, big, size = 16 }) {
        if (big) box(g, x, y, w, h, 3, ink);
        else {
          box(g, x, y, w, h, 3, ink);
          box(g, x + 1.5, y + 1.5, w - 3, h - 3, 2, sheet);
        }
        text(g, label, x + w / 2, y + h / 2 + 1, { size, color: big ? sheet : ink, align: "center" });
        spot(page, x, y, w, h, f, label);
      }
      const where = (t) => {
        for (const k in spots) for (const b of spots[k]) if (b.t === t) return [b.x + b.w / 2, b.y + b.h / 2];
        return null;
      };
      const hit = (x, y) => {
        const t = now();
        const rash = Math.abs(t - turned) <= 350 && t - since < 1500;
        if (rash) turned = t;
        for (const k in spots) if (k !== "page" || !rash) {
          for (const b of spots[k]) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
        }
        return null;
      };
      return { text, wide, wrap, box, shown, settle, spot, clear, wipe, button, where, hit };
    })();
    $m["refs.js"] = /* @__PURE__ */ (() => {
      const REFS = {
        c3: "1912451a13461a13471a13461a13461b13471b13471a13471b13481a13471b13471b13471a12461b13471b13471b14481a13471a13471a12451a13461b13461a12461a12461a12461a13471a13471b13471b13471a13471a13471b13471a13471a13471a13471a13471a12461a12451b13461b13471a12461b12461b12461b13471a12461b13471a13461b14481a13481a13481b14481a13471a13471a13471a13461c13461b13461b13461a12461a12461a12461b13461a12461a12461b13461b13471a13481a13481a13481a13471b13471a12461a12461c13461b13461c13461b13461c13461b13461b13461b13461b13461a13461a13471b14491b14491b14491b14481b13471b12461b13461c13461c13461c13461b13461b13461b13461b13461b13461b13461a12461a13471a13491b14491b13491a13481b13471b13461b13461c13461c13461c13461b13461b13461b13461c13461c13461b13461b13461b13481a13491a14491a13491a13471a13461a12461c13461d13461d13461d14471b13461b13461b13461c14471b13461c13461b13461b14481b14491a14491a13491b13481b13461a12461b13461d13461c13461c13461b13461b13461b134623154755204973274b72264b54204a2215491b144a1a13481a13471a13461b13461b13461c13461d13461b13461b13462515478e2d4de94153f44454f44554f44453f44554e844559030512415491b14481b13471b13461b13461e14471d13461b1346331948d03c51f44554f44453f44453f44453ea4253ba3850a43451ab3651ac36513219491b13471a12461b13461d13461c1346221446cd3c52f44453f44453f44453e646588933543a204f311d4d391a493018491a134823184f1a21701a13471b13471d13461c1346872c4df44454f44554f44554c83a51cd9bb0d49db0cd98b0d29aaef44554f44655db4053832c4e212d8e1a309a1a13481e13461f1446e14053f44554f44554dc3f522c1647e9ebf0c0a6bb8073afc0c3e7f44453f44554f34454f34554c9405e1e40c61b2d921e1346471d49f34554f44655f4465562244b511f4af3dde1b6445d943b5de8d3dff44454f44554f44453f44655f44756462a6f1b43d01e134663234af34453f44655da40541c1448c73b51eedde3ed8692e67887eedce3d95a70ce5f77ce627acf627aef4a5a62254e1b35a81f134661234ae1445e8d8ed24f5fc86077cd9a68a9eedfe5bdc0e5bec0e5ecdde4b9879d7d73976357818c85a8ef5b6b5f244e1a257b1f1346401b48dd45614264d81a43d12048d27d60b2b4b9e5ccd6f2ccd6f2b4b9e5a5778e2c23531c134657527cf1606f3e1d4d1a1e661f14461d1346bf3f608097e32b51d45977dc9373b7dad9ecbcc9efbcc9efd9d8ecad7f9539305d1e154869668bd3596d1b144a1b1f691f13461d13466a365eb4add6a7a1d39592cfc38fb2f47d88f0808df07f8cf47d88e05a6bca556abc475fd35f72712f551a144a1b28811f13461d13463c3561b6bedc3c50af3f51adb999c2f44554f44554f44453f44454f44453f44554f44453b536501c14491a144a1b39b41e13461e14473b35617d91d8aebcea93a5e09e91bce94354f44554f44554f44453f44453f44454b336502515471b14491b277f1b42cc1e13461c1346322c5a99a1ca2736943d4ea69597b64f1e49e24052f44453f44453cb3b516a254b1d13461b13471a24791a42ce1a267e1d13461c13461b13461a13471a13471b13471b17541c36a62c3cb14e378e3121611c164e1c18531c22711b36a91a42cd1b27811b14491b13461c13461a12461b13471a13471b13471b13461c14491d287f1c3cb91c44d11c45d11b44d11b41ca1b329f1a1b5e1a13481b14491a12461b13461b13461a12461b13461c13461c13461c13461d14461c13461c17501c1c5f1b1a5a1b13481b13471b14481b14491a13481a13461b13461b13461c13461c13461c13461c13461d13461d13461c13461c13461b12461a12461a13461a13471b13471a13471a13471a13471a13461b13461d13461d14461d14471d13461d13461e14471d13461c13461a12461b13471b13471b13471b13471a13471b1347221548912e4e68254b78284c1d13461d13461e14461f14471e14461e14471b13461a13461a13471b13471b13471b13471a12461b13462f18497c294d5e224a892c4d1e13461f14471f14471e13461f14471d13461b13461b13471b14481b14481b13471b13471a12461a13461b134871274c4c1e495a214a1f14471f14472014471e13461f14471e13471b13461b13471b13481a13481b13471b13471b13461a12451a14481a13471c13461e13461f13462014472014471f13461e13461e14471b13461a13471b14481a13481a13471a12461b13461a1245",
        r1: "14121b14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121ca8889dcba1b9c7a1b8c6a0b81c182214121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c19141ecccdd2aac9d46da4b6b8d1db1c1a2414121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c361d2c6e2e4594b6c197628177486b90c2ce1e2a3516273314121c14121c14121c14121c14121c14121c14121c16141e6a54656c55657457695e4959c4cacfd67491db597dd8e3e91d1a24162430172f3b14121c14121c14121c14121c14121c14121c1d1b25e1d0deb9b7c9a9afc2b3aab9c3bbc5e2d7e2e0d4dfe2d8e21f273314151f16273316253014121c14121c14121c14121c14121c1f1d27a8c7d24d92a7438ca17797a6cccdd2eceef2eceef2eceef21f2d39193e4b14121c18364314121c14121c14121c14121c14121c1f1d2789becb7ba8b984b0bf88aab6cccdd2eceef2eceef2eceef21d1b261b546315172118334014131d14121c14121c14121c14121c1d1b25cfd0dc6795ab75a0b4bdb5c180808796969c95969c94959b1816201a4958151d27172e3a15172114121c14121c14121c14121c1f1d27eceef2eceef2eceef2cacacf14121c14121c14121c14121c14151f1b526114141e18344014131d14121c14121c14121c14121c1f1d27eceef2eceef2eceef2cacad014121c14121c14121c14151f193e4b18384514121c18354114121c14121c14121c14121c14121c1e1d27eceef2eceef2eceef2cbcad0311b29432132172f3b1b4d5c193b4814141e172b3716212c14121c14121c14121c14121c14121c1d1b25e1d5e0e1cbd8e1d6e1c0b5c114121c15121c151e2815172214121c172b37172b3714121c14121c14121c14121c14121c14121c1f1d27ecdee6ecaabdecbccbcbbec73d1f2f4e2436151f2a172e3a18344116222d14121c14121c14121c14121c14121c14121c14121c1f1d27eceaefecb3c4ecc8d4cac8ce2718253c1f2e15182315182214121c14121c14121c14121c14121c14121c14121c14121c14121c18162088898f8b818a8b8b9275747b14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c5c5b63403f486f6e7614121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c16141e8a8a9147464e69687014121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c67676e39384156555d14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c13121b14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121b",
        f1: "fadb01fcdd01fddf01fedf00fee000fee001fee001fee000fee001fee001fee001fee001fee000fee001fee001fddf01fcdd00fadc02fbdd01fddf01fedf01fee000fee000fee000ffe000fee000fee001fee001fee001fee000fee001fee000fedf00fedf00fdde00fbdd01fcde01fedf01fee002fee000fee001fee001ffe102fee000ffe101fee000fee001ffe001fee001fee001fee001fee001fedf00fdde01fdde01fedf00fee001fee000fee000fee000fee001fee000ffe001fee001fee001fee000fee000fee001fee000fee001fee000fddf01fedf01fedf00fee001fee000ffe001fee000ffe001ffe001fee001ffe001fee001fee002fee002fee001fee002fee001fee001fedf01fee000fee000fee000fee000fee000fee000fee001ffe000fee000fee000fee000fee001fee001fee001fee001fee001fee001fee001fee000fee000fee001fee000ffe000fee000fee001fee001fee001fee001fee001fee001fee001ffe001fee000ffe000fee000fee001fee001ffe001fee001fee000fee000fee001fee001f2d400d7bf01d6be01d9bf02e7cc01ffe001fee000fee001fee001fee000ffe001fee001ffe000fee001fee000fee000fee000fbdd00564c4734334b35344c353647a39600ffe002fee000fedf00fee000fee001ffe000fee000fedf01fee000ffe001fee001fedf01f9b71cd4ccdd898dd06671cdaaacdc44638d879878c8bf36fee002fee001fee001ffe001fee002fee001fee000fee002febb1cfb4d6c911f7dacb7e96581e2728be2778cdb908a24b8b54671898d456fb8c2bb3dfee000fee001fee001fee001fee000febe1bf3347b52177b8e1f7daeb9f1586fd26b81d9a4b4f0aa5359fedf01fee001e8d317597ba5909c6efee001fee000fee000fee002fc536654187bb5247ef92d80bdaed45c5094554e96aba2d08b1f7dfea32efee001fee001fddf026b86929ea560fee001fee000fec51599217d881f7dfe2e81f92d80d2a869f1e29ef2e19ebc96669e217dfe6778feeb5efee73bfee109fadd054770b7ffe001ffe000faac263e157bf82f82fe2f81f62d80b3a85fd9e0cbdbe1cabcb260ac237efe4d81feef7ffeef7ffeee75fee52ac3bd3cfee000fee000bea62f7e1e7efe3082fe3082fa2e81ceae74bc9d59cbaa5ac8af74a5227efe5882fef07ffeef7ffeef7ffeef7ffee527fee001fee0018a9770b62a87fe3182fe3082f92e81e0d4e8b8c1e3bac2e3d7cfe7a3227dfe8d81feef7ffeef7ffeef7ffef07ffeee78fee000fee000768d88ce766aff3183fe3082fa2e81b5bff4d2defcd2defcafbef4a7327cffe080feef7ffef080fff080fef080feef7ffee001fedf007c9182c7be38fe8149fe3282fc2f81e0def6c0d1fbc0d1fbd8def7ab9178feef7ffeef7ffeef7ffeef7ffeef7ffeef7ffee000fee001a0a65d9fa65ffee001feba20f97c83c5bad9c7bedec5bddebdb8d6a5a175feef7ffeef7ffeef7ffeef80feef7ffeef7fffe000fee001e2cf1d5579a8fee001fee001f9ea7bfcfbf8fecce0fecce0f5f6f7a39e74feef7ffeef7ffeef7ffeef7ffeef7feee485fee000fee003fee0015a7ca4d1c52efee002fae75dfde8ecffa7caffa6c9f5e2ebb0aa76feef7ffeef7ffeef7ffeef7ffeef80849dbafee001fee000fee000dccb23456fb8f4da0afae12dd4cfe1d4c7e1d4c7e1cbc8dfa5a074feef80feef7ffeef7ffeef7fcccd954c77ccffe000fee001fee001fee001b3b24b4f75aee9d111efececdedff2a2acebc6cbeba39f74feef7ffef080feef7fc9cc994170dae6d644fee000fee001fee000fee001ffe001c0ba403f6abef6f7f98f4092733491cfd6f2aba776feef7fe6df8b7b97be517ad0e8d848fee002fee000fee001fee001fee000fee001fee001f2d80dfbfbf4f95498de4390f5f7fa5d80c74774d5537ac3b2b673fde218fee002fee001fedf01fee001fee001fee001fee001ffe101fee000fee73bfed434fed334fde63ddfcd20fadd05fee001fee001fee001fee001fedf01fedf01fee001fee000fee001fee001ffe001fee000fee000ffe001fee001fee001fee000fee001fee002fee001fee001fee001fedf01f3d800697f01909802989d01ffe000fee000fee001ffe102fee001fee002ffe001fee000fee000ffe001fee001fee001fedf00fddf01f8db009ea100c0b7018d9601fee000fee001fee002fee001ffe002fee001fee001fee001fee001fee001fee001fee001fedf01fcde01fadc009ca001c9bd01b8b202fee001fee001fee002fee000fee001ffe001fee001fee001fee001fee001fee001fee001fddf02fcdd01f9db01fcdd01fddf01fee001fee000fee002ffe001fee000fee000fee002fee001fee000fee001fee001fee001fddf01fcdd01fadc01",
        sheet: "eff1f3f1f4f6f3f6f8f3f6f8f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f2f5f7f1f4f6eff2f4f0f3f57d7997655f82dfe1e8585076a19eb4f4f7f9f4f7f9f4f7f9f4f7f9eef2f8dee5f5dce3f5e5ebf6f4f7f9f3f6f8f2f5f7f0f3f5e2e4ea5b557b7f7a97a39fb5bcbbca544c73f4f7f9f4f7f9e2e8f6b0beed95a8e893a7e793a7e793a7e79dafe9c8d3f1f0f3f7f2f4f6dddfe6716d8d9692aab9b7c8c3c2d0595278f4f7f9c8d3f194a8e893a7e7a5b6eabcc9efbfcbefb2c1ed99ace892a6e7a5b6eae6ebf5dee0e76f6a8b9491a9b3b0c2e5e6ec514971c7d1ef948dc6a17dafdca1b7f4d0d5f4f5f7f4f7f9f4f7f9eef2f8becaef93a7e79dafe8f1f3f6463f6a403964b2b1c3423a65432652963d5fa9334fed4353f44554f44554f35865f4a9b1f4f4f6f4f7f9f4f7f9d0d9f294a8e7f3f6f8e6e8eee0e1e8f4e9ecd95e6f9d304e9e314eec4253f44453f44453f44454f44554f44655f4717df4e9ecf4f7f9f4f7f9c4cff0f4f7f9f4f7f9f4eef1f46673d43d51a5526dd56072f46471f44453f44454f44554f44554f44756f44756f46874f4eef1f4f7f9f1f5f8f4f7f9f4f7f9f48c96f44655b13650dcddeda5b6ebe3d7e6f44554f44454f44453f44554f44756f44957f34655f48c96f4f7f9f4f7f9f4f7f9f4d5d9f44756f2465698314fdadced95a9e7b0addcf44554f44453f44554f44554f44756f44958f44756f44655f4d4d9f4f7f9f4f7f9f4818cf44655e64455922f4fdadcedaabaecddd2e4f44454f44554f44554f44655f44857f44958f44655f44453f4818cf4f7f9f4eef0f44958f44655d84155933050dcddedadbcecdee5f5bfcbefbecbefe2e8f6e0e6f5e5e1eef44a59f44756f44453f44a58f4edf0f4c3c9f44453f44655d44055923050dadcec93a7e790a4e65972d27761a0db9caed99aaedfadbdf44958f44655f44453f44453f4c3c9f4a1aaf34454f44756d84255913050dadcedd9e1f4ced8f2797cc47871b5dbcfe1d9899ce0cadaf44a59f44756f44453f44453f4a1aaf48c96f44453f44655e1435594304fdca4b3ebadb9e6c5d2ddc2d4dbc2d4e8c6d3ea9aa8eda9b6f44957f44655f44453f44554f48d97f4848ef44453f44655f14656942f4fc33a51f44453ee8b98d996a9da96a9ee8a98f44554f44857f44958f44655f44453f44453f4848ef48b95f44453f44655f44655aa3450a6334ff44453ee8a98d997abd997abee8a98f44554f44756f44857f44655f44554f44453f48b94f49ea6f44453f44554f44655cc3d52932e4edc3f52f0808de4cddbe4cddcf07f8df44554f44756f54857f44655f44453f44453f49ea6f4bec4f44453f44554f44554f044549c304ea4324ef24453f44554f44554f44554f34756f44655f44857f44554f44453f44453d1a1bdf4eaedf44857f44453f44554f44554d13c51932e4eb63650f34454f44554f44655f44655f44655f44655f44554f44453de415598a1ddf4f7f9f4e2e5f4dfe3f4e0e3f4dfe3f4e0e3eadde3e8dde3f1dee3f4dfe3f4d9ddf4e0e3f4e0e4f4dfe3f4e0e4f4dfe3ebdfe5e9eef7f4f7f9f3f6f8f4dce0f4f7f9f4e8ebf3c4cbf4f7f9f4f7f9f4f7f9f4f7f9eccfd9f4f7f9f4e3e6f4f2f4f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9efcbd3e8edf7f4f7f9dfe6f5f1f4f8f3ced4f1f4f8f4f7f9e7ecf6eaeff7f4d9dde7e3eef4f7f9f4bdc3f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9e0e6f5edf1f8f4f7f9dbe2f4f4f7f9dce3f4f4f7f9f4f7f9dce3f4f4f7f9dee5f5f2f5f9f4eef1f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9dee4f5e4eaf6e9eef7e6ecf7e7ecf7e9eef7f4f7f9e5ebf6ebeff7f4f7f9dce4f5f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f0f4f8dde4f5f4f7f9c4d0f0f4f7f9dae2f4f4f7f9f3f6f8d3dcf3eff3f8e6ebf6eef2f8f4f7f9f3f6f8f3f6f8f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9e0e6f5acbcecf4f7f9c1cdf0d0d9f2f4f7f9c4cff0f4f7f9f3f6f8f3f6f8f4f7f9f4f7f9f5f8faf4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f3f6f9e1e8f6f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f3f6f8f2f5f7f3f6f8f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f3f6f8f2f5f7f1f4f6f3f6f8f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f3f6f8f1f4f6f1f4f6f3f5f7f3f6f8f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f3f6f8f0f3f5eff2f4f1f4f6f3f6f8f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f3f6f8f4f7f9f4f7f9f4f7f9f2f5f7f1f4f6eff2f4"
      };
      return { REFS };
    })();
    $m["check.js"] = (() => {
      const { audio, press, layout } = $m["view.js"];
      const { G, go, $ } = $m["state.js"];
      const { document, leaf } = $m["dom.js"];
      const { compose: lay, drop, tally } = $m["glass.js"];
      const { cost, scales, still, sheet, drain, gauge } = $m["bench.js"];
      const { text, wide, wrap, box, button, clear, settle, shown, hit } = $m["ui.js"];
      const { P, ears, awake, now, share, stay, size, disk, risky, rouse, hear, makeCanvas, blank, attempt, blends, remark, remarks, trouble, troubles } = $m["plat.js"];
      const { spent } = $m["host.js"];
      const { deaf } = $m["hand.js"];
      const { DAY } = $m["dress.js"];
      const { LEVELS } = $m["course.js"];
      const { pieceOf } = $m["piece.js"];
      const { act } = $m["play.js"];
      const { menu } = $m["screens.js"];
      const { given, distrust } = $m["ramp.js"];
      const { tank } = $m["tank.js"];
      const { stat, waiting, thin } = $m["notes.js"];
      const { VOICES } = $m["synth.js"];
      const { store } = $m["store.js"];
      const { REFS } = $m["refs.js"];
      const E = { on: false, asking: "", rows: null, review: null };
      const node = Object.assign(leaf(null), { hidden: true });
      node.id = "exam";
      node.poke = (x, y) => {
        const b = hit(x, y);
        if (!b) return;
        audio.unlock();
        b.f();
      };
      document.body.append(node);
      let latest = null;
      function paper(f) {
        var _a;
        latest = f;
        const c = (_a = node.pic) != null ? _a : node.pic = makeCanvas();
        const [w, h] = [P.W, P.H].map((v) => Math.round(v * P.dpr));
        if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
        const g = c.getContext("2d");
        g.setTransform(P.dpr, 0, 0, P.dpr, 0, 0);
        f(g);
        node.stain();
        return c;
      }
      hear("resize", () => E.on && latest && paper(latest));
      const open = (on) => {
        E.on = on;
        node.hidden = !on;
        deaf.now = false;
      };
      const seen = () => E.on && shown();
      const leaveTo = (f) => () => {
        open(false);
        layout();
        f();
      };
      const home = leaveTo(() => go.title());
      E.leave = home;
      const third = leaveTo(() => go.open(LEVELS[2], { card: false, first: [] }));
      const quit = () => {
        keep = null;
        disk.removeItem(LAST);
        stay(false);
        home();
      };
      const LAST = "duiwei.exam";
      const read = () => {
        const d = attempt("读上次的体检", () => JSON.parse(disk.getItem(LAST)));
        return (d == null ? void 0 : d.build) === BUILD && d.rows.length ? d : null;
      };
      let keep = null;
      let gone = false;
      hear("hide", () => (gone = true, keep == null ? void 0 : keep()));
      hear("show", () => (gone = false, keep == null ? void 0 : keep()));
      attempt(
        "监听内存",
        () => wx.onMemoryWarning((e) => {
          var _a;
          remark("内存告急 ".concat((_a = e == null ? void 0 : e.level) != null ? _a : ""));
          keep == null ? void 0 : keep();
          if (G.mode !== "suite") attempt("扔掉用不着的音", thin);
          attempt("收内存", () => wx.triggerGC());
        })
      );
      const why = () => [...troubles, ...remarks.filter((t) => t.startsWith("内存告急"))].map((t) => t.replace(/\s+/g, " ").slice(0, 120)).join("；");
      const frames = (n) => new Promise((ok) => (function f() {
        n-- > 0 ? requestAnimationFrame(f) : ok();
      })());
      const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
      const mean = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1);
      const words = (e) => {
        var _a, _b;
        return String((_b = (_a = e == null ? void 0 : e.message) != null ? _a : e == null ? void 0 : e.errMsg) != null ? _b : e).slice(0, 60);
      };
      const round = (x, n = 1) => +x.toFixed(n);
      const SHOTS = { c3: [1, 2, 1], r1: [], f1: [1], sheet: null };
      const NAME = { c3: "第三关", r1: "夜里那关", f1: "三声部", sheet: "海报" };
      function grid({ px, W, H }) {
        const [A, B] = [18, 32];
        const out = [];
        for (let j = 0; j < B; j++)
          for (let i = 0; i < A; i++) {
            const s = [0, 0, 0];
            const [x0, x1] = [Math.floor(i * W / A), Math.floor((i + 1) * W / A)];
            const [y0, y1] = [Math.floor(j * H / B), Math.floor((j + 1) * H / B)];
            for (let y = y0; y < y1; y++)
              for (let x = x0, k = (y * W + x0) * 4; x < x1; x++, k += 4) {
                s[0] += px[k];
                s[1] += px[k + 1];
                s[2] += px[k + 2];
              }
            for (const v of s) out.push(Math.round(v / ((x1 - x0) * (y1 - y0))));
          }
        return out;
      }
      function differ(a, hex) {
        let [sum, top, far] = [0, 0, 0];
        a.forEach((v, i) => {
          const d = Math.abs(v - parseInt(hex.slice(i * 2, i * 2 + 2), 16));
          sum += d;
          if (d > top) top = d;
          if (d > 16) far++;
        });
        return [sum / a.length, top, far];
      }
      function picture({ px, W, H }, upside) {
        const c = makeCanvas();
        c.width = W;
        c.height = H;
        const x = c.getContext("2d");
        const im = blank(x, W, H);
        for (let y = 0; y < H; y++) im.data.set(px.subarray(y * W * 4, (y + 1) * W * 4), (upside ? H - 1 - y : y) * W * 4);
        x.putImageData(im, 0, 0);
        return c;
      }
      const CUTS = [400, 160, 130, 110, 95, 85, 75, 66, 58, 50, 44, 38];
      function report(rows, wrong) {
        const css = DAY;
        const look2 = { ink: css.ink, sheet: css.paper };
        const from = {};
        let made = null;
        const plan = (g, size2, cut) => {
          const col = (P.W - 32) / 2;
          const at = [];
          let y = size2 / 2;
          let half = -1;
          for (const [n, v, ok] of rows) {
            const lines = wrap(g, "".concat(n, "：").concat(v.length > cut && n !== "手机" ? v.slice(0, cut) + "……" : v), size2, P.W - 48, ok < 0);
            const short = lines.length === 1 && wide(g, lines[0], size2, ok < 0) < col - 20;
            if (short && half >= 0) {
              at.push([ok, lines, col, half]);
              half = -1;
              continue;
            }
            at.push([ok, lines, 0, y]);
            half = short ? y : -1;
            y += lines.length * size2 * 1.36 + size2 * 0.34;
          }
          return [at, y - size2 / 2];
        };
        return (doing, extra, head = "做完了，把这一页截图发回来", again = false) => made = paper((g) => {
          var _a;
          clear("page");
          box(g, 0, 0, P.W, P.H, 0, css.paper);
          text(g, "真机体检", 18, P.top + 12, { size: 20, color: css.ink });
          if (doing) button(g, "page", 112, P.top - 4, 74, 32, "不测了", quit, { ...look2, size: 13 });
          const say = doing != null ? doing : head;
          let fit = 12;
          while (fit > 9 && wide(g, say, fit, false) > P.W - 34) fit -= 0.5;
          text(g, say, 18, P.top + 41, { size: fit, bold: false, color: css.ink });
          const top = Math.max(P.under, P.top + 49) + 6;
          const room = P.H - P.foot - top - (extra ? 206 : doing ? 14 : 88);
          const pics = !doing && wrong.length > 0;
          const pw = Math.min(72, (P.W - 66) / 4);
          const kind = extra ? "ask" : doing ? "doing" : "done";
          let size2 = (_a = from[kind]) != null ? _a : 13;
          let cut = CUTS[0];
          while (size2 > 8.5 && plan(g, size2, cut)[1] > room - (pics ? pw * 1.7 + 8 : 0)) size2 -= 0.5;
          for (cut of CUTS) if (plan(g, size2, cut)[1] <= room) break;
          from[kind] = size2;
          const [at, used] = plan(g, size2, cut);
          for (const [ok, lines, dx, dy] of at) {
            const y = top + dy;
            if (dy + (lines.length - 0.5) * size2 * 1.36 > room + 6) break;
            if (ok > 0) {
              g.beginPath();
              g.arc(dx + 20, y, 3.4, 0, Math.PI * 2);
              g.fillStyle = css.b;
              g.fill();
            } else if (ok < 0) box(g, dx + 15.5, y - 4.5, 9, 9, 0, css.a);
            lines.forEach((s, i) => text(g, s, dx + 32, y + i * size2 * 1.36, { size: size2, bold: ok < 0, color: css.ink }));
          }
          extra == null ? void 0 : extra(g);
          const h = Math.min(pw * 1.7, room - used - 8);
          if (pics && h > 36) {
            wrong.forEach((c, i) => g.drawImage(c, 18 + i * (h / 1.7 + 10), top + room - h, h / 1.7, h));
          }
          if (doing) return;
          const b = P.H - P.foot - 58;
          text(g, again ? "先截下这一页，再点「重做一遍」" : "再点「看第三关」截一张棋盘，一起发回来", P.W / 2, b - 14, { size: 12, bold: false, color: css.ink, align: "center" });
          const w = (P.W - 52) / 3;
          button(g, "page", 16, b, w, 46, "发给自己", () => share(made), { ...look2, big: true });
          again ? button(g, "page", 26 + w, b, w, 46, "重做一遍", start, look2) : button(g, "page", 26 + w, b, w, 46, "看第三关", third, look2);
          button(g, "page", 36 + w * 2, b, w, 46, "回标题", home, look2);
        });
      }
      function kept() {
        const last = read();
        if (!last) return null;
        if (!last.at) return report(last.rows, []);
        const show = report(last.bad ? [...last.rows, ["当时报过", last.bad, -1]] : last.rows, []);
        return () => show(null, null, "上次到「".concat(last.at, "」").concat(last.out ? "切出去了" : "就断了", "，没做完"), true);
      }
      const BACK = "退出去再回来";
      function start() {
        menu(false);
        open(true);
        examine().catch((e) => E.on && trouble("体检", e));
      }
      function look() {
        var _a, _b;
        menu(false);
        open(true);
        ((_b = (_a = E.review) != null ? _a : kept()) != null ? _b : start)();
      }
      const done = () => !!E.review || !!read();
      function examine() {
        return __async(this, null, function* () {
          var _a, _b, _c, _d;
          const { gl } = press;
          const rows = [];
          const wrong = [];
          const page = report(rows, wrong);
          const cut = read();
          let at = "";
          const left = [];
          gone = false;
          const save = () => {
            if (!E.on) return;
            if (gone && at && !E.asking && !left.includes(at)) left.push(at);
            disk.setItem(LAST, JSON.stringify({ build: BUILD, rows, at, out: gone, bad: why() }));
          };
          keep = () => at && save();
          const show = (doing, extra) => {
            if (!E.on) return;
            save();
            page(doing, extra);
          };
          const put = (n, v, ok = 0) => (rows.push([n, v, ok]), save());
          const step = (name, f) => __async(null, null, function* () {
            if (!E.on) throw Error("中途离开了");
            at = name;
            E.asking = "";
            show("正在测：".concat(name, "……"));
            yield frames(2);
            try {
              yield f();
            } catch (e) {
              put(name, "没测成，" + words(e), -1);
            }
          });
          const ask = (name, q, answers) => new Promise((ok) => {
            at = name;
            E.asking = q;
            show("还有几个问题要你回答", (g) => {
              const y = P.H - P.foot - 196;
              box(g, 12, y, P.W - 24, 184, 4, css.ink);
              const size2 = wrap(g, q, 17, P.W - 64).length > 3 ? 15 : 17;
              wrap(g, q, size2, P.W - 64).forEach((l, i) => text(g, l, 32, y + 34 + i * (size2 + 9), { size: size2, color: css.paper }));
              const w = (P.W - 64 - (answers.length - 1) * 10) / answers.length;
              answers.forEach((a, i) => button(g, "page", 32 + i * (w + 10), y + 114, w, 50, a, () => ok(a), { ink: css.paper, sheet: css.ink, big: true, size: 16 }));
            });
          });
          const css = DAY;
          stay(true);
          yield step("手机", () => __async(null, null, function* () {
            var _a2, _b2, _c2, _d2, _e;
            const d = ((_a2 = wx.getDeviceInfo) != null ? _a2 : wx.getSystemInfoSync)();
            const a = ((_b2 = wx.getAppBaseInfo) != null ? _b2 : wx.getSystemInfoSync)();
            const power = yield new Promise((ok) => {
              setTimeout(ok, 600);
              attempt("读电量", () => wx.getBatteryInfo({ success: ok, fail: () => ok() }));
            });
            const model = String((_c2 = d.model) != null ? _c2 : "");
            const more = [
              d.memorySize > 0 && "内存 ".concat(round(d.memorySize / 1024), " GB"),
              d.cpuType,
              d.benchmarkLevel > 0 && "性能分 ".concat(d.benchmarkLevel),
              (power == null ? void 0 : power.isLowPowerModeEnabled) && "开着省电模式，帧数可能被压低",
              a.enableDebug && "开着调试"
            ].filter(Boolean);
            put("手机", ["".concat(model.toLowerCase().includes(String(d.brand).toLowerCase()) ? "" : "".concat((_d2 = d.brand) != null ? _d2 : "", " ")).concat(model), (_e = d.system) != null ? _e : "", "微信 ".concat(a.version), "基础库 ".concat(a.SDKVersion), ...more].join("，"));
            if (cut == null ? void 0 : cut.at) put("上次体检", "到「".concat(cut.at, "」").concat(cut.out ? "时切到后台，没再回来" : "就断了").concat(cut.bad ? "；当时报过：".concat(cut.bad) : ""), cut.out && cut.at !== BACK && !cut.bad ? 0 : -1);
            const s = size();
            const moved = s.windowWidth !== P.W || s.windowHeight !== P.H;
            put("屏幕", "".concat(P.W, "×").concat(P.H, "，").concat(round(P.ratio, 2), " 倍").concat(moved ? "，现在变成 ".concat(s.windowWidth, "×").concat(s.windowHeight) : "", "；编号 ").concat(BUILD, "；胶囊 ").concat(Math.round(P.top), "～").concat(Math.round(P.under - 8), "，底边留 ").concat(Math.round(P.foot), "；画成 ").concat(round(P.dpr, 2), " 倍"), moved ? -1 : 0);
            put("启动", "从第一行代码到标题画出来 ".concat(tally.boot, " 毫秒，开场量显卡一帧 ").concat(round(gauge.ms), " 毫秒"), tally.boot < 2500 ? 1 : -1);
            const t = now();
            for (let i = 0; i < 3; i++) VOICES.celesta(48e3, 72 + i);
            const ms = (now() - t) / 3;
            const hot = GameGlobal.isIOSHighPerformanceMode;
            put("脚本", "现算一个音 ".concat(Math.round(ms), " 毫秒").concat(hot === void 0 ? "" : hot ? "，高性能模式开着" : "，高性能模式没开"));
            disk.setItem("probe", "ok");
            const back = disk.getItem("probe") === "ok";
            disk.removeItem("probe");
            const t1 = now();
            for (let i = 0; i < 4; i++) pieceOf(LEVELS[2], [0, 1, 2, 1, 3, 2]);
            put("存档", "一共 ".concat(LEVELS.length, " 关，过了 ").concat(Object.keys(store.data.solved).length, " 关，存档").concat(back ? "读得回来" : "读不回来", "，排一首曲子 ").concat(round((now() - t1) / 4), " 毫秒"), back ? 1 : -1);
          }));
          yield step("二维画布", () => {
            var _a2, _b2;
            const c = makeCanvas();
            c.width = c.height = 8;
            const x = c.getContext("2d");
            const lack = ["roundRect", "setLineDash", "createImageData"].filter((k) => typeof x[k] !== "function");
            const far = [2048, 3e3].filter(
              (n) => attempt("大画布", () => {
                const b = makeCanvas();
                b.width = Math.min(n, 1500);
                b.height = n;
                const q = b.getContext("2d");
                q.fillStyle = "rgb(255,0,0)";
                q.fillRect(b.width - 2, n - 2, 2, 2);
                const ok = q.getImageData(b.width - 1, n - 1, 1, 1).data[0] > 200;
                drop(b);
                return ok;
              }, false)
            );
            put("二维画布", "叠印用 ".concat((_a2 = blends[0]) != null ? _a2 : "哪种都不行", "（能用的：").concat(blends.join("、") || "无", "）；缺 ").concat(lack.join("、") || "无", "；画布高到 ").concat((_b2 = far[far.length - 1]) != null ? _b2 : "不到 2048"), blends.length && far.length ? 1 : -1);
          });
          yield step("写字", () => {
            const w = writing();
            put("写字", "粗体".concat(w.bold ? "有效" : "没效果", "，上下偏 ").concat(w.off, " 像素（40 号字），小数字号").concat(w.fine ? "有效" : "会取整", "，圆边").concat(w.smooth ? "平滑" : "有毛边").concat(w.whole ? "" : "，整圆画不全"), w.bold && Math.abs(w.off) <= 5 && w.fine && w.smooth && w.whole ? 1 : -1);
          });
          yield step("显卡", () => {
            var _a2, _b2;
            const p = (_a2 = gl.getShaderPrecisionFormat) == null ? void 0 : _a2.call(gl, gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
            const early = gl.getError();
            const real = attempt("问显卡型号", () => gl.getExtension("WEBGL_debug_renderer_info") && gl.getParameter(37446));
            gl.getError();
            put("显卡", "".concat(real || gl.getParameter(gl.RENDERER), "；贴图上限 ").concat(gl.getParameter(gl.MAX_TEXTURE_SIZE), "，精度 ").concat((_b2 = p == null ? void 0 : p.precision) != null ? _b2 : "没给").concat(early ? "；开场报错 ".concat(early) : ""), early || (p == null ? void 0 : p.precision) < 23 ? -1 : p ? 1 : 0);
          });
          yield step("画面", () => __async(null, null, function* () {
            const out = [];
            let ok = 1;
            for (const id in SHOTS) {
              const t = now();
              let shot = null;
              try {
                shot = id === "sheet" ? sheet() : still(id, SHOTS[id]);
              } catch (e2) {
                out.push("".concat(NAME[id], " 没画成，").concat(words(e2)));
                ok = -1;
                continue;
              }
              const [avg, top, far] = differ(grid(shot), REFS[id]);
              out.push("".concat(NAME[id], " 平均差 ").concat(round(avg), "、最大 ").concat(top).concat(far ? "、差得多的 ".concat(far, " 处") : "", "（").concat(now() - t, " 毫秒）"));
              if (avg > 2.5 || top > 24 || far > 2) {
                ok = -1;
                attempt("附上画面", () => wrong.push(picture(shot, id !== "sheet")));
              }
              yield frames(1);
            }
            const e = gl.getError();
            if (e) ok = -1;
            put("画面和电脑比", out.join("；") + (e ? "；显卡报错 ".concat(e) : ""), ok);
          }));
          yield step("快慢", () => __async(null, null, function* () {
            var _a2;
            const ms = [];
            for (const d of scales()) {
              ms.push([d, cost(d, 5)]);
              yield frames(1);
            }
            put("画一帧", ms.map(([d, t]) => "".concat(round(d, 2), " 倍 ").concat(round(t), " 毫秒")).join("，"), ((_a2 = ms.find(([d]) => d === P.dpr)) == null ? void 0 : _a2[1]) < 16 ? 1 : -1);
            const t0 = now();
            for (let i = 0; i < 3; i++) page("正在测：快慢……"), lay(press, false), drain();
            put("整屏界面", "重画加重传 ".concat(round((now() - t0) / 3), " 毫秒"));
            const book = JSON.stringify(store.data);
            const keys = [0, 1, 2, 3, 3, 0, 2, 0, 2, 0];
            const watch = (ms2, each) => __async(null, null, function* () {
              const gaps = [];
              Object.assign(spent, { js: 0, frames: 0 });
              const from = now();
              let was = from;
              while (now() - from < ms2) {
                each(now() - from);
                yield frames(1);
                gaps.push(now() - was);
                was = now();
              }
              const slow = gaps.filter((d) => d > 25).length;
              const fps = 1e3 / mean([...gaps].sort((a, b) => a - b).slice(0, -1));
              return ["平均每秒 ".concat(Math.round(fps), " 帧，").concat(gaps.length, " 帧里慢的有 ").concat(slow, " 帧，最慢 ").concat(Math.max(...gaps), " 毫秒，脚本每帧 ").concat(round(spent.js / spent.frames), " 毫秒"), fps > 50 && slow < gaps.length * 0.12 ? 1 : -1];
            });
            const settled = (mode) => __async(null, null, function* () {
              const stop = now() + 4e3;
              while ((G.mode !== mode || G.busy) && now() < stop) yield frames(1);
            });
            try {
              node.hidden = true;
              deaf.now = true;
              go.open(LEVELS[2], { card: false, first: [] });
              yield frames(3);
              yield settled("play");
              let i = 0;
              let next = 0;
              const ran = yield watch(3200, (t) => {
                if (t < next) return;
                act(keys[i++ % keys.length]);
                next += 330;
              });
              audio.quiet();
              go.wall();
              yield frames(3);
              yield settled("wall");
              yield sleep(900);
              const flip = yield watch(2200, (t) => $("wall").scrollTop = 1400 * Math.sin(t / 2200 * Math.PI));
              put("连着走三秒", ...ran);
              put("翻海报墙", ...flip);
            } finally {
              store.data = JSON.parse(book);
              store.save(true);
              audio.quiet();
              node.hidden = false;
              deaf.now = false;
            }
          }));
          let runs = false;
          yield step("声音", () => __async(null, null, function* () {
            var _a2;
            const c = ears();
            if (!c) return put("声音", "声卡没开起来", -1);
            rouse(c);
            for (let i = 0; i < 90 && (waiting() || !awake(c)); i++) yield sleep(50);
            const a = c.currentTime;
            const seen2 = /* @__PURE__ */ new Set();
            const from = now();
            while (now() - from < 500) {
              yield frames(1);
              seen2.add(c.currentTime);
            }
            const moved = c.currentTime - a;
            runs = moved > 0.2;
            put("声卡", "".concat(c.sampleRate, " Hz，状态 ").concat((_a2 = c.state) != null ? _a2 : "没写", "，时钟半秒走了 ").concat(round(moved, 2), " 秒、跳 ").concat(seen2.size, " 次"), runs ? 1 : -1);
            const extra = ["createStereoPanner", "createConvolver", "createDynamicsCompressor", "createDelay", "createBiquadFilter", "createPeriodicWave", "createAnalyser"].filter((k) => typeof c[k] !== "function");
            const got = stat.ms.length;
            put("音色", "解开 ".concat(got, " 个，每个 ").concat(round(mean(stat.ms), 0), " 毫秒，解不开 ").concat(stat.bad, " 个，还剩 ").concat(waiting(), " 个；开头空白 ").concat([...stat.lead].join("、"), "；缺 ").concat(extra.map((k) => k.slice(6)).join("、") || "无"), got && !stat.bad && !waiting() ? 1 : -1);
          }));
          if (ears()) {
            let can = { reads: false, sides: true };
            yield step("渐变", () => __async(null, null, function* () {
              const has = given(ears().createGain().gain);
              if (!runs) return put("渐变", "声卡没走，没法验");
              can = yield basics(ears(), has);
              const { reads, dead } = can;
              if (dead.length) distrust();
              put("渐变", !has ? "手机没给，自己算" : !reads ? "自带，没验成：探头读不出数" : dead.length ? "自带，但 ".concat(dead.join("、"), " 不管用，改成自己算") : "自带，都管用", dead.length ? -1 : has && reads ? 1 : 0);
            }));
            yield step("混响", () => __async(null, null, function* () {
              const r = yield reverb(ears(), can);
              put("混响", r.text, r.ok);
            }));
          }
          if (!E.on) return;
          if (left.length) put("中途切出去过", "正在量".concat(left.map((t) => "「".concat(t, "」")).join(""), "，这几步的数不算，要再做一遍"), -1);
          const tune = () => {
            if (ears()) rouse(ears());
            audio.step([{ voice: 0, midi: 60 }]);
            setTimeout(() => audio.step([{ voice: 0, midi: 64 }]), 350);
            setTimeout(() => audio.step([{ voice: 0, midi: 67 }, { voice: 1, midi: 48 }]), 700);
          };
          const heard = (name, q) => __async(null, null, function* () {
            for (; ; ) {
              tune();
              const a = yield ask(name, q, ["听到了", "没有", "再放一遍"]);
              if (a !== "再放一遍") return a;
            }
          });
          const eye = yield ask("看着", "刚才棋子自己走了三秒，画面看着怎么样？", ["顺", "有点卡", "会闪", "花屏"]);
          put("看着", eye, eye === "顺" ? 1 : -1);
          let one = yield heard("琴声", "刚才放了三下琴声，听到了吗？");
          if (one === "没有") one = yield heard("琴声", "先关掉静音，把音量调到一半以上，再点「再放一遍」。听到了吗？");
          put("琴声", one, one === "听到了" ? 1 : -1);
          const sings = one === "听到了";
          if (sings) {
            const how = yield ask("音质", "声音正常吗？有没有爆音、断断续续、发闷？", ["正常", "有杂音", "断续", "发闷"]);
            put("音质", how, how === "正常" ? 1 : -1);
            for (let n = 0; ; ) {
              const said = ask("按下到出声", n ? "再点几下「点我」听听：手一碰就响，还是慢半拍？" : "点几下「点我」：手一碰就响，还是慢半拍？", ["点我", "马上就响", "慢半拍"]);
              if (n) settle();
              const a = yield said;
              if (a !== "点我") {
                put("按下到出声", n ? a : "".concat(a, "（没点过「点我」）"), a !== "马上就响" ? -1 : n ? 1 : 0);
                break;
              }
              audio.step([{ voice: 0, midi: [60, 64, 67, 64][n++ % 4] }]);
            }
          }
          const trips = (_a = tally.trips) != null ? _a : 0;
          if ((yield ask(BACK, "回到手机桌面，数三下，再打开微信，回到这个小游戏（没看见就在微信首页往下拉）。回来了就点「回来了」。", ["回来了", "不试了"])) === "回来了") {
            const c = ears();
            const out = ((_b = tally.trips) != null ? _b : 0) - trips;
            const t = c == null ? void 0 : c.currentTime;
            yield sleep(500);
            const ran = c ? c.currentTime - t : 0;
            const lost = (_c = gl.isContextLost) == null ? void 0 : _c.call(gl);
            const e = gl.getError();
            const yet = sings ? yield heard(BACK, "再放一遍琴声，还听得到吗？") : "";
            const said = [
              out ? "出去过 ".concat(out, " 次") : "没收到出去和回来的通知",
              yet && (yet === "听到了" ? "声音还在" : "没声音了"),
              c && "声卡 ".concat((_d = c.state) != null ? _d : "没写状态", "，时钟半秒走 ").concat(round(ran, 2), " 秒"),
              lost && "显卡里的东西丢了",
              e && "显卡报错 ".concat(e)
            ];
            put(BACK, said.filter(Boolean).join("，"), yet === "没有" || lost || e ? -1 : out ? 1 : 0);
          } else put(BACK, "没试");
          if (sings && /iOS|iPhone/i.test(rows[0][1])) {
            let mute = "没试";
            if ((yield ask("静音时", "把手机调成静音：有拨键就拨，没有就下拉控制中心点铃铛。调好了再点「好了」。", ["好了", "不会调"])) === "好了") {
              mute = yield heard("静音时", "静音开着，现在听得到吗？");
              if (mute === "没有") {
                attempt("静音也放", () => wx.setInnerAudioOption({ obeyMuteSwitch: false, success() {
                }, fail: (e) => remark("静音也放", e) }));
                mute = (yield heard("静音时", "换了个设置，再放一遍，这回听得到吗？")) === "听到了" ? "没有声音，换个设置就有" : "没有声音，换设置也没用";
              }
            }
            put("静音时", mute);
          }
          if (troubles.length) put("出过的错", troubles.map((t) => t.replace(/\s+/g, " ").slice(0, 160)).join("；"), -1);
          if (remarks.length) put("退了一步的", remarks.join("；"));
          stay(false);
          console.log("体检 " + JSON.stringify(rows));
          at = "";
          E.asking = "";
          E.rows = rows;
          E.review = () => left.length ? page(null, null, "量到一半切出去过，请再做一遍", true) : page();
          if (!E.on) return;
          save();
          E.review();
        });
      }
      function writing() {
        const [W, H] = [120, 80];
        const c = makeCanvas();
        c.width = W;
        c.height = H;
        const x = c.getContext("2d");
        const ink = (f) => {
          x.fillStyle = "rgb(255,255,255)";
          x.fillRect(0, 0, W, H);
          f();
          const { data } = x.getImageData(0, 0, W, H);
          let [sum, gray, top, bottom] = [0, 0, H, 0];
          for (let i = 0; i < W * H; i++) {
            const v = 255 - data[i * 4];
            sum += v;
            if (v > 30 && v < 225) gray++;
            if (v > 100) {
              const y = Math.floor(i / W);
              if (y < top) top = y;
              if (y > bottom) bottom = y;
            }
          }
          return { sum: sum / 255, gray, off: (top + bottom + 1) / 2 - H / 2 };
        };
        const word = (bold) => ink(() => text(x, "口国", 10, H / 2, { size: 40, bold, color: "rgb(0,0,0)" }));
        const thin2 = word(false);
        const dot = ink(() => {
          x.fillStyle = "rgb(0,0,0)";
          x.beginPath();
          x.arc(W / 2, H / 2, 20, 0, Math.PI * 2);
          x.fill();
        });
        const [a, b, d] = [11, 11.5, 12].map((n) => wide(x, "对位一个人的二重奏啊", n, false));
        return { bold: word(true).sum > thin2.sum * 1.06, off: round(thin2.off), fine: b > a + 1 && b < d - 1, smooth: dot.gray > 20, whole: Math.abs(dot.sum / (Math.PI * 400) - 1) < 0.04 };
      }
      const faint = (c) => {
        const g = c.createGain();
        g.gain.value = 0.25;
        g.connect(c.destination);
        return g;
      };
      function probe(c, out) {
        const ear = c.createAnalyser();
        ear.fftSize = 2048;
        ear.connect(out);
        const float = typeof ear.getFloatTimeDomainData === "function";
        const data = float ? new Float32Array(2048) : new Uint8Array(2048);
        const loud = () => {
          float ? ear.getFloatTimeDomainData(data) : ear.getByteTimeDomainData(data);
          let e = 0;
          for (const v of data) e += (float ? v : Math.abs(v - 128) < 2 ? 0 : (v - 128) / 128) ** 2;
          return Math.round(10 * Math.log10(e / data.length + 1e-9));
        };
        return { ear, loud, float };
      }
      function hiss(c, sec, side) {
        const n = Math.round(c.sampleRate * sec);
        const b = c.createBuffer(2, n, c.sampleRate);
        side.forEach((v, k) => {
          const w = Float32Array.from({ length: n }, (_, i) => Math.sin(i * 12.9898 + k) * Math.sin(i * 0.31) * (1 - i / n) * v);
          typeof b.copyToChannel === "function" ? b.copyToChannel(w, k, 0) : b.getChannelData(k).set(w);
        });
        const s = c.createBufferSource();
        s.buffer = b;
        return s;
      }
      const SHUT = {
        setValueAtTime: (g, t) => g.setValueAtTime(0, t),
        exponentialRampToValueAtTime: (g, t) => (g.setValueAtTime(1, t), g.exponentialRampToValueAtTime(1e-4, t + 0.02)),
        setTargetAtTime: (g, t) => g.setTargetAtTime(0, t, 2e-3),
        cancelScheduledValues: (g, t) => (g.value = 0, g.setValueAtTime(1, t + 0.21), g.cancelScheduledValues(t + 0.1))
      };
      function basics(c, has) {
        return __async(this, null, function* () {
          const out = faint(c);
          const s = hiss(c, 0.25, [0.2, 0]);
          const split = c.createChannelSplitter(2);
          s.connect(split);
          const left = probe(c, out);
          const right = probe(c, out);
          split.connect(left.ear, 0);
          split.connect(right.ear, 1);
          const ways = has ? Object.keys(SHUT) : [];
          const all = [left, right];
          const t = c.currentTime;
          for (const k of ways) {
            const g = c.createGain();
            const p = probe(c, out);
            s.connect(g);
            g.connect(p.ear);
            SHUT[k](g.gain, t);
            all.push(p);
          }
          s.start(t + 0.2);
          const top = all.map(() => -90);
          const stop = now() + 2e3;
          while (c.currentTime < t + 0.5 && now() < stop) {
            yield frames(1);
            all.forEach((p, i) => top[i] = Math.max(top[i], p.loud()));
          }
          out.disconnect();
          return { reads: top[0] > -60, sides: top[1] < -60, dead: ways.filter((_, i) => top[i + 2] > -60) };
        });
      }
      function reverb(_0, _1) {
        return __async(this, arguments, function* (c, { reads, sides }) {
          if (!risky("loop")) return { text: "上次刚接上混响就闪退了（也可能是别的原因），这次没接", ok: -1 };
          if (!reads) return { text: "探头读不出数，量不了", ok: 0 };
          const out = faint(c);
          const room = tank(c);
          const { ear, loud, float } = probe(c, out);
          const s = hiss(c, 0.04, [0.8, 0.8]);
          s.connect(room.input);
          room.output.connect(ear);
          const t = c.currentTime + 0.05;
          s.start(t);
          const db = [];
          for (const at of [0.2, 0.8, 1.6, 2.4]) {
            const stop = now() + at * 1e3 + 1500;
            let v = -90;
            do {
              yield frames(1);
              v = loud();
            } while (c.currentTime < t + at && now() < stop);
            db.push(v);
          }
          out.disconnect();
          for (const n of room.all) n.disconnect();
          const ok = db[0] > -75 && db[1] < db[0] && db[3] < db[0] - 20;
          return { text: "四个时刻的响度 ".concat(db.join("、"), " 分贝").concat(float ? "" : "（读的字节，太轻的算没有）").concat(ok ? "，越来越轻，正常" : "").concat(sides ? "" : "；左右声道分不开，混响只在一边"), ok: ok && sides ? 1 : -1 };
        });
      }
      return { E, seen, SHOTS, grid, differ, start, look, done, still, sheet, cost };
    })();
    $m["main.js"] = (() => {
      const { P, fire, hear, letGo, comeBack, now, attempt, trouble, remarks, born, makeCanvas, trial, onResize, remeasure } = $m["plat.js"];
      const { drain, gauge } = $m["bench.js"];
      const { probe, tail, spent } = $m["host.js"];
      const { document, live, stir } = $m["dom.js"];
      const { layers } = $m["box.js"];
      const { tally, fine } = $m["glass.js"];
      const { audio, press } = $m["view.js"];
      const { reprint } = $m["suite.js"];
      const { G } = $m["state.js"];
      const { listen, letAllGo, deaf } = $m["hand.js"];
      const { start, look, done, seen, E, grid, SHOTS, still, sheet, cost } = $m["check.js"];
      const { where: spotted } = $m["ui.js"];
      const $ = (id) => document.getElementById(id);
      for (const k in audio) {
        const f = Object.getOwnPropertyDescriptor(audio, k).value;
        if (typeof f === "function") audio[k] = (...a) => attempt("声音 " + k, () => f(...a));
      }
      const { printSheet } = press;
      press.printSheet = (art, look2, o = {}) => {
        var _a;
        return (_a = attempt("印海报", () => printSheet(art, look2, o))) != null ? _a : (() => {
          const c = Object.assign(makeCanvas(), { width: art.width, height: art.height });
          const g = c.getContext("2d");
          g.fillStyle = look2.css.paper;
          g.fillRect(0, 0, c.width, c.height);
          return c;
        })();
      };
      for (const k of ["pointerdown", "pointerup"]) hear(k, () => audio.unlock());
      listen((f) => (...a) => {
        try {
          f(...a);
        } catch (e) {
          trouble("操作", e);
        }
      });
      const reopen = attempt("读系统", () => {
        var _a, _b;
        const [, a, b] = (_b = /iOS (\d+)\.?(\d+)?/i.exec(((_a = wx.getDeviceInfo) != null ? _a : wx.getSystemInfoSync)().system)) != null ? _b : [];
        return !!GameGlobal.isIOSHighPerformanceMode && +a + +(b != null ? b : 0) / 10 >= 17.5;
      }, false);
      let away = false;
      wx.onHide(() => {
        away = true;
        letAllGo();
        letGo();
        fire("hide");
      });
      wx.onShow(() => {
        var _a;
        comeBack();
        if (away && reopen) audio.again();
        fire("show");
        if (away) tally.trips = ((_a = tally.trips) != null ? _a : 0) + 1;
        away = false;
        G.dirty = 3;
      });
      attempt("监听来电", () => wx.onAudioInterruptionEnd(() => audio.suspend(false)));
      let again = 0;
      onResize(() => {
        if (!remeasure()) return;
        letAllGo();
        letGo();
        fine(P.dpr);
        stir.flow = true;
        fire("resize");
        clearTimeout(again);
        again = setTimeout(() => G.mode === "suite" && reprint(), 300);
      });
      let [beat, lost, mode] = [0, 0, ""];
      tail.push(() => {
        var _a, _b, _c;
        audio.idle();
        if (G.mode !== mode) {
          mode = G.mode;
          attempt("收内存", () => wx.triggerGC());
        }
        if (tally.boot === void 0 && beat === 2) {
          tally.boot = now() - born;
          const [r, g, b] = (_a = attempt("读屏幕", drain)) != null ? _a : [];
          console.log("第一屏画完了，用了 ".concat(tally.boot, " 毫秒，读回来的颜色 ").concat(r, ",").concat(g, ",").concat(b));
        }
        if (++beat % 60) return;
        lost = ((_c = (_b = press.gl).isContextLost) == null ? void 0 : _c.call(_b)) === true ? lost + 1 : 0;
        if (lost === 2) trouble("画面", "显卡把画面收走了，所以是黑的。截完图，把微信从手机后台划掉再打开");
      });
      if (trial) {
        const add = (id, text, f) => {
          const b = Object.assign(document.createElement("button"), { textContent: text, onclick: f });
          b.id = id;
          $("m-reset").up.append(b);
          return b;
        };
        add("m-check", "真机体检", start);
        const old = add("m-seen", "看上次的体检结果", look);
        tail.push(() => {
          if (!$("menu").hidden && old.hidden === done()) old.hidden = !done();
          seen();
        });
      }
      const where = (t) => {
        live.flush();
        if (!$("exam").hidden) return spotted(t);
        let at = null;
        const walk = (n) => {
          if (at || n.seen !== live.all || n.still) return;
          if ((n.tag === "button" || n.tag === "label" || n.onclick) && [n.textContent.trim(), n.attr["aria-label"], n.id].includes(t)) {
            const q = n.getBoundingClientRect();
            at = [q.left + q.width / 2, q.top + q.height / 2];
          }
          n.children.forEach(walk);
        };
        walk(document.body);
        return at;
      };
      GameGlobal.probe = Object.assign(probe, { G, P, E, deaf, spent, remarks, where, layers, tally, gauge, document, live, $, grid, SHOTS, still, sheet, cost });
      return {};
    })();
  })();
} catch (e) {
  console.error(e);
  wx.showModal({ title: TRIAL ? "没启动起来，请截图发回来" : "没启动起来", content: TRIAL ? (e + "\n" + String(e && e.stack || "").replace(String(e), "")).slice(0, 700) : "把微信更新到最新版，再打开试试", showCancel: false, success() {
  }, fail() {
  } });
}
