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
const BUILD = "12-23 16:46";
try {
  for (const T of [Array, Float32Array, Uint8Array, String]) if (!T.prototype.at) Object.defineProperty(T.prototype, "at", { configurable: true, writable: true, value: function(i) {
    return this[i < 0 ? this.length + i : i];
  } });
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
      var _a, _b, _c;
      const cv = wx.createCanvas();
      const screen = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
      const born = Date.now();
      console.log("对位 ".concat(BUILD, "：代码跑起来了，WebGL ").concat(screen ? "拿到了" : "没拿到"));
      const remarks = [];
      const troubles = [];
      const words = (e) => {
        var _a2, _b2, _c2, _d;
        const r = (_a2 = e == null ? void 0 : e.reason) != null ? _a2 : e;
        const why = String(r instanceof Error ? r : (_c2 = (_b2 = r == null ? void 0 : r.message) != null ? _b2 : r == null ? void 0 : r.errMsg) != null ? _c2 : r);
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
        if (troubles.length === 1) tell("出错了，请截图发回来", t);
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
      attempt("监听报错", () => wx.onError(caught("报错")));
      attempt("监听报错", () => wx.onUnhandledRejection(caught("没接住的错")));
      const size = () => {
        var _a2;
        return (_a2 = attempt("读窗口", () => wx.getWindowInfo())) != null ? _a2 : wx.getSystemInfoSync();
      };
      const info = size();
      const menu = (_a = attempt("读胶囊", () => wx.getMenuButtonBoundingClientRect())) != null ? _a : {};
      const bar = info.statusBarHeight || 20;
      const cap = menu.bottom > 20 && menu.bottom < 200 ? menu : { top: bar + 6, bottom: bar + 38, left: info.windowWidth - 94 };
      const low = (_b = info.safeArea) == null ? void 0 : _b.bottom;
      const P = {
        W: info.windowWidth,
        H: info.windowHeight,
        ratio: info.pixelRatio || 2,
        dpr: Math.min(3, info.pixelRatio || 2),
        // 画多细，开场量过显卡以后再定
        top: cap.top,
        // 右上角的胶囊，不能压着
        under: cap.bottom + 8,
        right: cap.left - 10,
        foot: low > info.windowHeight / 2 ? Math.min(44, Math.max(0, info.windowHeight - low)) : 0
        // 底下的横条
      };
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
      const ADD = (_c = blends[0]) != null ? _c : "source-over";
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
        var _a2, _b2;
        try {
          (_b2 = (_a2 = f()) == null ? void 0 : _a2.catch) == null ? void 0 : _b2.call(_a2, () => {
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
      hear("blur", () => Object.keys(tries).forEach((k) => tries[k].till && erase(k)));
      const pads = () => {
        var _a2;
        return (_a2 = typeof wx.getGamepads === "function" ? attempt("手柄", () => wx.getGamepads()) : null) != null ? _a2 : [];
      };
      const finger = { addEventListener: (t, f) => hear("board " + t, f), setPointerCapture() {
      } };
      function listenTouch(claim) {
        const mine = /* @__PURE__ */ new Set();
        hear("blur", () => mine.clear());
        const each = (type, list) => {
          for (const t of list) fire("board " + type, { pointerId: t.identifier, pointerType: "touch", clientX: t.clientX, clientY: t.clientY, button: 0 });
        };
        const up = (type) => (e) => {
          const list = [...e.changedTouches];
          each(type, list.filter((t) => !mine.has(t.identifier)));
          for (const t of list) mine.delete(t.identifier);
        };
        wx.onTouchStart((e) => {
          const free = [];
          for (const t of e.changedTouches) claim(t.clientX, t.clientY) ? mine.add(t.identifier) : free.push(t);
          each("pointerdown", free);
        });
        wx.onTouchMove((e) => each("pointermove", [...e.changedTouches].filter((t) => !mine.has(t.identifier))));
        wx.onTouchEnd(up("pointerup"));
        wx.onTouchCancel(up("pointercancel"));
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
            return /cancel/.test((_a2 = e == null ? void 0 : e.errMsg) != null ? _a2 : "") || (remark("分享菜单", e), tell("分享菜单没打开", "直接截图发回来就行"));
          };
          wx.showShareImageMenu({ path: r.tempFilePath, needShowEntrance: false, success() {
          }, fail: no });
        },
        fail: (e) => (after(), trouble("存成图片", e))
      });
      return { cv, screen, born, remarks, troubles, tell, remark, trouble, attempt, size, P, makeCanvas, blends, ADD, round, dash, blank, Path, now, disk, ears, openSound, calm, awake, risky, rouse, hear, letGo, comeBack, pads, finger, listenTouch, buzz, load, stay, share };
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
    $m["press.js"] = (() => {
      const document = { createElement: $m["plat.js"].makeCanvas };
      const { gl1, translate, SHADOW } = $m["gl1.js"];
      const { blank } = $m["plat.js"];
      const VS_COMMON = "#version 300 es\nprecision highp float;\nlayout(location=3) in vec4 iPos;   // x,y,z 与绕 z 的转角\nlayout(location=4) in vec4 iDim;   // 半宽,半深,高,圆角（环：外半径,内半径,高,0）\nlayout(location=5) in vec4 iLit;   // 受光面墨量 + 高光强度\nlayout(location=6) in vec4 iShade; // 背光面墨量 + 侧面渐变\nlayout(location=7) in vec4 iMisc;  // 倒角,是否投影,印章深度,备用\nuniform mat4 uVP; uniform mat4 uLM;\nout vec3 vN; out vec3 vW; out float vH; flat out vec4 vLit; flat out vec4 vShade;\nvoid emit(vec3 p, vec3 n, float h){\n  float c = cos(iPos.w), s = sin(iPos.w); mat2 R = mat2(c, s, -s, c);\n  vW = vec3(R * p.xy + iPos.xy, p.z + iPos.z); vN = vec3(R * n.xy, n.z); vH = h; vLit = iLit; vShade = iShade;\n  gl_Position = uVP * vec4(vW, 1.);\n}";
      const VS_BLOCK = VS_COMMON + "\nlayout(location=0) in vec4 aCorner; // 角的符号 sx,sy 与圆弧方向 cx,cy\nlayout(location=1) in vec4 aRing;   // 收进量,顶/底,下沉量,盖心\nlayout(location=2) in vec2 aN;      // 法线：径向,竖直\nvoid main(){\n  float r = min(iDim.w, min(iDim.x, iDim.y)), b = min(iMisc.x, iDim.z);\n  vec2 q = aCorner.xy * (iDim.xy - r) + aCorner.zw * max(0., r - aRing.x * b);\n  if (r < aRing.x * b) q -= aCorner.xy * (aRing.x * b - r);\n  if (aRing.w > .5) q = vec2(0.);\n  emit(vec3(q, aRing.y * iDim.z - aRing.z * b), vec3(aCorner.zw * aN.x, aN.y), aRing.y);\n}";
      const VS_RING = VS_COMMON + "\nlayout(location=0) in vec4 aCorner; // 方向 cx,cy,_,_\nlayout(location=1) in vec4 aRing;   // 外(0)内(1),顶/底,下沉量,收进量\nlayout(location=2) in vec2 aN;\nvoid main(){\n  float b = min(iMisc.x, .5 * (iDim.x - iDim.y));\n  float r = aRing.x < .5 ? iDim.x - aRing.w * b : iDim.y + aRing.w * b;\n  emit(vec3(aCorner.xy * r, aRing.y * iDim.z - aRing.z * b), vec3(aCorner.xy * aN.x, aN.y), aRing.y);\n}";
      const FS_INK = "#version 300 es\nprecision highp float; precision highp sampler2DShadow;\nin vec3 vN; in vec3 vW; in float vH; flat in vec4 vLit; flat in vec4 vShade;\nuniform sampler2DShadow uSM; uniform mat4 uLM; uniform vec3 uL; uniform vec3 uV; uniform vec3 uCast;\nout vec4 o;\nfloat shadow(vec3 w, vec3 n){\n  vec4 q = uLM * vec4(w + n * .012, 1.); vec3 c = q.xyz * .5 + .5; c.z -= .0012;\n  if (any(lessThan(c, vec3(0.))) || any(greaterThan(c, vec3(1.)))) return 1.;\n  float s = 0., px = 1. / float(textureSize(uSM, 0).x);\n  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) s += texture(uSM, vec3(c.xy + vec2(x, y) * px * 1.6, c.z));\n  return s / 25.;\n}\nvoid main(){\n  vec3 n = normalize(vN);\n  float ndl = dot(n, uL), sh = shadow(vW, n);\n  float lit = smoothstep(-.12, .62, ndl);\n  vec3 ink = mix(vShade.rgb * mix(1., mix(1.18, .72, clamp(vH, 0., 1.)), vShade.a), vLit.rgb, lit);\n  // 落在受光面上的影子：加一层版，而不是变黑\n  ink = max(ink, uCast * (1. - sh) * smoothstep(.0, .5, ndl));\n  vec3 h = normalize(uL + uV); float spec = pow(max(dot(n, h), 0.), 46.) * sh;\n  ink *= 1. - vLit.a * smoothstep(.25, .9, spec);\n  o = vec4(clamp(ink, 0., 1.), 0.);\n}";
      const VS_GROUND = "#version 300 es\nprecision highp float;\nlayout(location=0) in vec2 aP; uniform mat4 uVP; uniform vec4 uRect; uniform float uZ; out vec3 vW; out vec2 vS;\nvoid main(){ vW = vec3(mix(uRect.xy, uRect.zw, aP), uZ); gl_Position = uVP * vec4(vW, 1.); vS = gl_Position.xy * .5 + .5; }";
      const FS_GROUND = "#version 300 es\nprecision highp float; precision highp sampler2DShadow;\nin vec3 vW; in vec2 vS; uniform sampler2D uBg; uniform sampler2DShadow uSM; uniform mat4 uLM; uniform vec3 uCast; uniform float uNight; uniform mat3x2 uBgOff; uniform vec4 uBgFit;\nout vec4 o;\nvec2 at(vec2 o) { return (vS - o) * uBgFit.xy + uBgFit.zw; }\nvoid main(){\n  vec4 q = uLM * vec4(vW, 1.); vec3 c = q.xyz * .5 + .5; c.z -= .001; float s = 0., px = 1. / float(textureSize(uSM, 0).x);\n  if (all(greaterThan(c, vec3(0.))) && all(lessThan(c, vec3(1.)))) { for (int y = -3; y <= 3; y++) for (int x = -3; x <= 3; x++) s += texture(uSM, vec3(c.xy + vec2(x, y) * px * 2.2, c.z)); s /= 49.; } else s = 1.;\n  vec3 bg = vec3(texture(uBg, at(uBgOff[0])).r, texture(uBg, at(uBgOff[1])).g, texture(uBg, at(uBgOff[2])).b); // 背景自己错版，棋盘不跟着糊\n  o = vec4(uNight > .5 ? bg * mix(.12, 1., s) : max(bg, uCast * (1. - s)), 0.);\n}";
      const VS_DECAL = "#version 300 es\nprecision highp float;\nlayout(location=0) in vec2 aP;\nlayout(location=3) in vec4 iPos; layout(location=4) in vec4 iDim; layout(location=5) in vec4 iInk; layout(location=6) in vec4 iKind;\nuniform mat4 uVP; out vec2 vQ; flat out vec4 vInk; flat out vec4 vKind; flat out vec4 vDim;\nvoid main(){\n  vec2 e = iDim.xy + .06, p = (aP * 2. - 1.) * e; vQ = p; float c = cos(iPos.w), s = sin(iPos.w);\n  vInk = iInk; vKind = iKind; vDim = iDim;\n  gl_Position = uVP * vec4(mat2(c, s, -s, c) * p + iPos.xy, iPos.z, 1.);\n}";
      const FS_DECAL = "#version 300 es\nprecision highp float;\nin vec2 vQ; flat in vec4 vInk; flat in vec4 vKind; flat in vec4 vDim; out vec4 o;\nfloat box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }\nfloat seg(vec2 p, vec2 a, vec2 b){ vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)); }\nfloat tri(vec2 p, float r){ const float k = 1.7320508; p.x = abs(p.x) - r; p.y = p.y + r / k; if (p.x + k * p.y > 0.) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.; p.x -= clamp(p.x, -2. * r, 0.); return -length(p) * sign(p.y); }\nvoid main(){\n  int k = int(vKind.x + .5); float a = vKind.y, b = vKind.z, d = 1.; vec2 p = vQ, e = vDim.xy; float t = vDim.z;\n  if (k == 0) d = length(p) - e.x;                                                     // 圆\n  else if (k == 1) d = abs(length(p) - e.x + t) - t;                                    // 环（t=半线宽）\n  else if (k == 2) d = box(p, e, vDim.w);                                               // 圆角块\n  else if (k == 3) d = abs(box(p, e, vDim.w)) - t;                                      // 圆角框\n  else if (k == 4) {                                                                    // 虚线框（裁切线）\n    d = abs(box(p, e, vDim.w)) - t; float per = abs(p.x) / e.x > abs(p.y) / e.y ? p.y : p.x;\n    d = max(d, abs(fract(per * a + .5) - .5) / a - .5 * b / a);\n  } else if (k == 5) d = min(max(abs(p.x) - t, abs(p.y) - e.y), max(abs(p.y) - t, abs(p.x) - e.x)); // 十字\n  else if (k == 6) {                                                                    // 方向箭头：a=杆长\n    vec2 q = vec2(p.x, p.y); d = tri(vec2(q.x, -q.y - e.y * .18), e.x) ; }\n  else if (k == 7) d = seg(p, vec2(-e.x, 0.), vec2(e.x * (2. * a - 1.), 0.)) - t;       // 线段，a=画到哪里\n  else if (k == 13) { d = abs(length(p) - e.x + t) - t; float an = atan(p.y, p.x) / 6.2831853; d = max(d, (abs(fract(an * a) - .5) - .5 * b) / a * 6.2831853 * e.x); } // 虚线圆：a=段数，b=实线占比\n  else if (k == 14) { // 四角图案，中间留给棋子：a=0 实心角，1 折角，2 方点，3 两道斜线\n    vec2 q = e - abs(p); float s = (q.x + q.y) * .7071;\n    if (a < .5) d = max(-min(q.x, q.y), s - .177);\n    else if (a < 1.5) d = min(box(q - vec2(.115, .03), vec2(.115, .03), 0.), box(q - vec2(.03, .115), vec2(.03, .115), 0.));\n    else if (a < 2.5) d = box(q - vec2(.075), vec2(.075), 0.);\n    else d = max(-min(q.x, q.y), min(abs(s - .045), abs(s - .165)) - .026);\n  }\n  float w = fwidth(d) * .75 + 1e-5, m = 1. - smoothstep(-w, w, d);\n  if (m <= .002) discard;\n  o = vec4(vInk.rgb, m * vInk.a);\n}";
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
        both: [2, 3, 0, 1]
        // 处处反着
      };
      function readIndex(f, t) {
        if (f.kind === "tape") return -1;
        if (f.kind === "crab") {
          const n = f.delay;
          const bar = Math.floor(t / n);
          return bar >= 1 ? bar * n - 1 - t % n : -1;
        }
        return t >= f.delay ? t - f.delay : -1;
      }
      function readAt(f, i) {
        if (f.kind === "tape") return -1;
        const n = f.delay;
        return f.kind === "crab" ? (Math.floor(i / n) + 1) * n + n - 1 - i % n : i + n;
      }
      function heard(f, t, hist) {
        var _a;
        if (f.kind === "tape") return (_a = f.map[f.keys[t]]) != null ? _a : -1;
        const r = readIndex(f, t);
        return r >= 0 && r < hist.length ? f.map[hist[r]] : -1;
      }
      function compile(L) {
        var _a;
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
        cells.forEach(({ c }, i) => {
          const from = (ch) => c.charCodeAt(0) - ch.charCodeAt(0);
          if (c >= "a" && c <= "d") pedal[i] = 1 << from("a");
          else if (c >= "A" && c <= "D") bridge[i] = 1 << from("A");
          else if (c >= "1" && c <= "4") bridge[i] = 16 << from("1");
        });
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
          start: L.start.map(at),
          mark: L.mark.map(at),
          voices: L.echo.map((e) => {
            var _a2;
            return { ...e, map: MIRROR[(_a2 = e.mirror) != null ? _a2 : "none"] };
          })
        };
      }
      const initial = (C) => ({ t: 0, pos: [...C.start], hist: [] });
      const won = (C, S) => S.pos.every((p, i) => p === C.mark[i]);
      function pressed(C, pos) {
        let p = 0;
        for (const i of pos) p |= C.pedal[i];
        return p;
      }
      function open(C, i, press, pos) {
        if (i < 0) return false;
        const b = C.bridge[i];
        if (!b) return true;
        return (b < 16 ? (press & b) !== 0 : (press & b >> 4) === 0) || pos.includes(i);
      }
      function step(C, S, u) {
        const hist = [...S.hist, u];
        const press = pressed(C, S.pos);
        const act = S.pos.map((from, v) => {
          const f = v ? C.voices[v - 1] : null;
          const d = v ? heard(f, S.t, hist) : u;
          if (d < 0) return { d: -1, from, to: from, bump: false, src: -1 };
          const to = C.next[d][from];
          const ok = open(C, to, press, S.pos);
          return { d, from, to: ok ? to : from, bump: !ok, src: v ? readIndex(f, S.t) : S.t };
        });
        return { S: { t: S.t + 1, pos: act.map((a) => a.to), hist }, act };
      }
      function trace(C, path, S = initial(C)) {
        return path.map((u) => {
          const r = step(C, S, u);
          const b = { before: S, act: r.act, after: r.S };
          S = r.S;
          return b;
        });
      }
      function oldest(C, t) {
        let lo = t;
        for (const f of C.voices) {
          if (f.kind === "tape") continue;
          lo = Math.min(lo, Math.max(0, f.kind === "crab" ? (Math.floor(t / f.delay) - 1) * f.delay : t - f.delay));
        }
        return lo;
      }
      function phase(C, t) {
        let p = 0;
        for (const f of C.voices)
          p = p * 128 + (f.kind === "tape" ? Math.min(t, f.keys.length) : f.kind === "crab" ? t < f.delay ? t : f.delay + t % f.delay : Math.min(t, f.delay));
        return p;
      }
      function key(C, S) {
        return [phase(C, S.t), ...S.pos, S.hist.slice(oldest(C, S.t)).join("")].join(" ");
      }
      return { DIRS, MIRROR, readIndex, readAt, heard, compile, initial, won, pressed, open, step, trace, oldest, phase, key };
    })();
    $m["strip.js"] = (() => {
      const { round, dash } = $m["plat.js"];
      const { readIndex, readAt } = $m["core.js"];
      const DIR = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
      const SANS = "sans-serif";
      const reach = (f) => f.kind === "tape" ? 8 : f.kind === "crab" ? 2 * f.delay : f.delay;
      function createStrip(cv) {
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
          pad = 96
        }) => {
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
          const crab = C.voices.find((f) => f.kind === "crab");
          const numH = crab ? 15 : 0;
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
          if (crab) {
            x.strokeStyle = INK;
            x.lineWidth = 1.5;
            for (let t = 0; t <= T + crab.delay * 2; t += crab.delay) {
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
          const arrow = (X0, Y0, d, bump, c, q) => {
            x.save();
            x.translate(X0, Y0);
            x.rotate(DIR[d]);
            x.fillStyle = x.strokeStyle = c;
            const o = bump ? -q * 0.24 : -q * 0.06;
            x.beginPath();
            x.moveTo(q * 0.62 + o, 0);
            x.lineTo(-q * 0.42 + o, -q * 0.58);
            x.lineTo(-q * 0.42 + o, q * 0.58);
            x.closePath();
            x.fill();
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
            if (k === 0) {
              x.fillStyle = cols[0];
              x.beginPath();
              x.arc(X0, Y0, r, 0, Math.PI * 2);
              x.fill();
              arrow(X0, Y0, d, bump, css.paper, r);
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
              arrow(X0, Y0, d, bump, INK, r * 0.92);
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
          if (live && T)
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
              var _a;
              if (f.kind === "tape") {
                for (let t = T; t < Math.min(f.keys.length, T + 9) && X(t) + R < W - pad + 12; t++) {
                  const d = (_a = f.map[f.keys[t]]) != null ? _a : -1;
                  d < 0 ? rest(k + 1, t) : note(k + 1, t, d, false, t === T ? "next" : "wait");
                }
                return;
              }
              for (let t = T; t < T + reach(f); t++) {
                const i = readIndex(f, t);
                if (i < 0) rest(k + 1, t);
                else if (i < T) note(k + 1, t, f.map[beats[i].act[0].d], false, t === T ? "next" : "wait");
              }
              slot(k + 1, readAt(f, T), 0.7);
            });
            slot(0, T, 0.95);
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
          if (crab && live) {
            x.font = "bold ".concat(small ? 11 : 12, "px sans-serif");
            x.fillStyle = INK;
            const N = crab.delay;
            const k = C.voices.indexOf(crab) + 1;
            for (let t = 0; t < T + 2 * N; t++) {
              const X0 = X(t);
              const a = edge(X0);
              if (a <= 0) continue;
              if (t <= T) {
                x.globalAlpha = a * (t < T ? 0.95 : 0.55);
                x.fillText(t % N + 1, X0, numH - 5);
              }
              const i = readIndex(crab, t);
              if (i >= 0 && i <= T) {
                x.globalAlpha = a * (i < T ? t < T ? 0.5 : 0.95 : 0.55);
                x.fillText(i % N + 1, X0, H - numH + 6);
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
          if (live && V === 2 && !crab && lane(0) - R > 17) {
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
    $m["view.js"] = (() => {
      const { createPress } = $m["press.js"];
      const { translate, quirk } = $m["gl1.js"];
      const { createStrip } = $m["strip.js"];
      const { cv, P, makeCanvas, trouble } = $m["plat.js"];
      const room = { width: 1, height: 1, to: null };
      function fine(dpr) {
        P.dpr = dpr;
        cv.width = room.width = Math.round(P.W * dpr);
        cv.height = room.height = Math.round(P.H * dpr);
      }
      const press = createPress(room);
      if (!press) trouble("这台手机拿不到 WebGL", "");
      const { gl } = press;
      const shader = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, translate("#version 300 es\nprecision highp float;" + src, type === gl.FRAGMENT_SHADER).s);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error("界面着色器：" + gl.getShaderInfoLog(s));
        return s;
      };
      const prog = gl.createProgram();
      gl.attachShader(
        prog,
        shader(gl.VERTEX_SHADER, "layout(location=0) in vec2 p;uniform vec4 r;out vec2 v;void main(){v=p;vec2 q=r.xy+p*r.zw;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}")
      );
      gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, "in vec2 v;uniform sampler2D t;uniform float k;out vec4 c;void main(){vec4 a=texture(t,v);c=vec4(a.rgb*mix(1.,a.a,k),a.a);}"));
      gl.bindAttribLocation(prog, 0, "p");
      gl.linkProgram(prog);
      const at = Object.fromEntries(["r", "t", "k"].map((k) => [k, gl.getUniformLocation(prog, k)]));
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
      function aside(w, h, f) {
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
      const soft = () => {
        for (const f of ["MIN", "MAG"]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_".concat(f, "_FILTER")], gl.LINEAR);
        for (const q of ["S", "T"]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_WRAP_".concat(q)], gl.CLAMP_TO_EDGE);
      };
      const layers = {};
      const layer = (k) => {
        var _a;
        return (_a = layers[k]) != null ? _a : layers[k] = { cv: makeCanvas(), t: gl.createTexture(), at: null, dirty: true };
      };
      function paper(k, [x, y, w, h], f) {
        const L = layer(k);
        L.at = [x, y, w, h];
        L.dirty = true;
        const [a, b] = [Math.max(1, Math.round(w * P.dpr)), Math.max(1, Math.round(h * P.dpr))];
        if (L.cv.width !== a || L.cv.height !== b) {
          L.cv.width = a;
          L.cv.height = b;
        }
        const g = L.cv.getContext("2d");
        g.setTransform(P.dpr, 0, 0, P.dpr, -x * P.dpr, -y * P.dpr);
        g.clearRect(x, y, w, h);
        f(g);
        return L.cv;
      }
      const strip = createStrip(layer("strip").cv);
      const stripAt = (r) => {
        layer("strip").at = r;
        layer("strip").dirty = true;
      };
      function lay(L) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, L.t);
        if (L.dirty) {
          L.dirty = false;
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, L.cv);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
          soft();
        }
        const [x, y, w, h] = L.at;
        gl.useProgram(prog);
        gl.uniform1i(at.t, 0);
        gl.uniform1f(at.k, quirk.premul ? 0 : 1);
        gl.uniform4f(at.r, x / P.W, y / P.H, w / P.W, h / P.H);
        gl.bindVertexArray(vao);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.bindVertexArray(null);
      }
      function cover(names, only = false) {
        var _a;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, cv.width, cv.height);
        gl.disable(gl.DEPTH_TEST);
        if (only) {
          gl.clearColor(1, 1, 1, 1);
          gl.clear(gl.COLOR_BUFFER_BIT);
        }
        gl.enable(gl.BLEND);
        gl.blendEquation(gl.FUNC_ADD);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        for (const k of names) if ((_a = layers[k]) == null ? void 0 : _a.at) lay(layers[k]);
        gl.disable(gl.BLEND);
      }
      return { fine, press, aside, paper, strip, stripAt, cover, cv, P };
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
      function keycap(g, x, y, d, s, ink, page) {
        box(g, x, y, s, s + 2, 5, ink);
        box(g, x + 2, y + 1.5, s - 4, s - 5, 4, page);
        g.save();
        g.translate(x + s / 2, y + s / 2 - 0.5);
        g.rotate(d * Math.PI / 2);
        g.fillStyle = ink;
        g.beginPath();
        g.moveTo(0, -s * 0.2);
        g.lineTo(s * 0.19, s * 0.14);
        g.lineTo(-s * 0.19, s * 0.14);
        g.closePath();
        g.fill();
        g.restore();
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
      return { text, wide, wrap, box, keycap, shown, settle, spot, clear, wipe, button, where, hit };
    })();
    $m["scene.js"] = (() => {
      const { camera } = $m["press.js"];
      const { DIRS, pressed } = $m["core.js"];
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
          from: p,
          to: p,
          d: -1,
          bump: false,
          t0: -1e9,
          dur: 1,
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
        s.set = (S, act, now, dur = 130) => {
          s.prev = act ? s.state : S;
          s.t0 = act ? now : -1e9;
          s.dur = dur;
          s.state = S;
          s.fly = C.voices.flatMap(
            (f, i) => (act == null ? void 0 : act[0].d) >= 0 && f.kind === "canon" && f.delay === 1 ? [{ v: i + 1, d: act[0].d, to: f.map[act[0].d], t0: now + 50 }] : []
          );
          actors.forEach((a, v) => {
            if (act) {
              const q = act[v];
              Object.assign(a, { from: q.from, to: q.to, d: q.d, bump: q.bump, t0: now, dur: q.d < 0 ? 1 : dur });
            } else Object.assign(a, { from: S.pos[v], to: S.pos[v], d: -1, bump: false, t0: -1e9 });
          });
        };
        s.back = (S, act, now, dur = 90) => {
          s.prev = s.state = S;
          s.t0 = -1e9;
          s.fly = [];
          actors.forEach((a, v) => {
            const q = act[v];
            Object.assign(a, { from: q.to, to: q.from, d: -1, bump: false, t0: now, dur });
          });
        };
        s.update = (now, dt) => {
          const late = now - s.t0 < s.dur * 0.75;
          const S = late ? s.prev : s.state;
          const press = pressed(C, S.pos);
          let moving = late;
          const go = (arr, i, d) => {
            if (Math.abs(d) > 1e-4) {
              arr[i] += d;
              moving = true;
            }
          };
          for (let i = 0; i < C.n; i++) {
            const b = C.bridge[i];
            const on = b ? (b < 16 ? press & b : !(press & b >> 4)) || S.pos.includes(i) ? 1 : 0 : 0;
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
          for (const a of actors) {
            if (now - a.t0 < Math.max(a.dur + 40, a.bump ? s.wall + 20 : 0)) moving = true;
            const t = clamp((now - a.t0) / a.dur);
            const A = cell(a.from);
            const B = cell(a.to);
            let x = mix(A.x, B.x, ease(t));
            let y = mix(A.y, B.y, ease(t));
            let z = 0;
            let sq = 0;
            if (a.d >= 0 && !a.bump) {
              z = Math.sin(t * Math.PI) * 0.16;
              sq = Math.sin(Math.min(1, t * 1.15) * Math.PI) * 0.1 - (t > 0.8 ? Math.sin((t - 0.8) * 5 * Math.PI) * 0.1 : 0);
            }
            if (a.bump && a.d >= 0) {
              const k = Math.sin(t * Math.PI) * 0.17 * (1 - t * 0.3);
              x += DIRS[a.d][0] * k;
              y += DIRS[a.d][1] * k;
              sq = -Math.sin(t * Math.PI) * 0.12;
            }
            const pz = (i) => 0.075 * (C.pedal[i] ? 1 - 0.72 * pedalT[i] : 0);
            a.x = x;
            a.y = y;
            a.z = z + mix(pz(a.from), pz(a.to), t);
            a.sz = 1 + sq;
            a.sx = 1 - sq * 0.5;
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
        s.build = (now) => {
          var _a, _b;
          blocks.length = rings.length = decals.length = overs.length = 0;
          const top = ink(0, 0);
          const side = (_a = s.side) != null ? _a : [night ? 0.45 : 0.3, 0.78, base, 0.9];
          const G = -TILE_H;
          line = (_b = s.line) != null ? _b : [1, 1, 0];
          C.cells.forEach(({ x, y }, i) => {
            var _a2;
            const b = C.bridge[i];
            const z = G;
            if (b) {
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
              glyph(bi, x, y, zt, h > 0.012 ? DARK : line, h > 0.012 ? 0.375 : 0.34);
              return;
            }
            block(x, y, z, GAP, GAP, TILE_H, 0.07, top, side);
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
            const R = RADII[k][0] + p;
            const I = vink[k];
            const size = ped ? Math.min(RADII[k][0], 0.37) : RADII[k][0];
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
            decal(x, y, z, 0, R, R, 0.027 + g * 0.02, 0, I, 1, 1);
            decal(x, y, z, 0, 0.455, 0.455, 0.015 + g * 0.018, 0, I, 1, 5);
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
            const up = on ? 0.7 : 0;
            const z = (C.pedal[i] ? 0.075 * (1 - 0.72 * pedalT[i]) : 0) + 0.02 + up * Math.cos(TILT);
            const y1 = y + up * Math.sin(TILT);
            const hoop = () => {
              if (on) decal(x, y1, z, 0, 0.42, 0.42, 0.04, 0, PAPER, 1, 1);
              else decal(x, y1, z, 0, 0.44, 0.44, 0, 0, PAPER, 1, 0);
              decal(x, y1, z + 1e-3, 0, 0.42, 0.42, 0.022, 0, DARK, 1, 13, 12, 0.6);
            };
            const names = () => who.forEach((k, j) => {
              const X = on ? x + 0.34 - j * 0.32 : x + (j - (who.length - 1) / 2) * 0.27;
              const Y = on ? y1 - 0.36 : y1;
              const u = on ? 0.62 : who.length > 1 ? 0.72 : 1;
              if (on) decal(X, Y, z + 2e-3, 0, 0.185, 0.185, 0, 0, DARK, 1, 0);
              if (on) decal(X, Y, z + 3e-3, 0, 0.165, 0.165, 0, 0, PAPER, 1, 0);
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
            const [R, r, h, bev] = RADII[k];
            const z = a.z;
            const under = pedalT[a.to];
            const home = C.mark.findIndex((m, w3) => m === a.to && homeT[w3] > 0.5);
            if (under > 0.02 && k < 2) {
              const e = R + 0.05 * under;
              decal(a.x, a.y, z + 7e-3, 0, e, e, 0, 0, home < 0 ? PAPER : tint(skin[home]), 1, 0);
            }
            if (k === 0) block(a.x, a.y, z, R * a.sx, R * a.sx, h * a.sz, R * a.sx, vlit[0], vshade[0], bev);
            else {
              ring(a.x, a.y, z, R * a.sx, r * a.sx, h * a.sz, vlit[k], vshade[k], bev);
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
              if (!old && q.stop) fence(a.to, q.d, 0.3 * (f ? clamp((now - f.t0 - s.pace) / 120) : 1));
              const rot = TURN[way];
              const pop = f && !old ? 1 + 0.5 * clamp(1 - (now - f.t0 - s.pace) / 160) : 1;
              const e = 0.105 * u * pop;
              decal(x, y, z + 4e-3, rot, e, e, 0, 0, I, 1, 6);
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
      const SHELF = "felt67 mute69 mute72 mute64 mute62 felt72 mute74 mute76 mute67 felt76 mute79 mute81 felt62 mute60 mute57 vibe60 mute55 vibe64 vibe69 vibe55 mute52 mute50 bass36 pad60 pad67 felt79 felt60 pad55 pad62 pad64 bass38 pad57 bass40 pad69 bass41 bass43 bass45 mute84 felt64 felt69 vibe67 vibe52 mute48 vibe57 vibe48 mute43 mute45 felt65 vibe50 register roller paper up down tick".split(" ");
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
      function ask(n, m = "") {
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
      return { stat, has, note, ask, pump, waiting };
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
      const document = { createElement: $m["plat.js"].makeCanvas };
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
          fg: "ink",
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
          fg: "paper",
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
          fg: "ink",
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
          fg: "paper",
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
          fg: "ink",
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
          fg: "ink",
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
            for (let i = 1; i <= n; i++) band(b, 18 * i, 12 - 13 * i, 44, 8);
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
              band(a, 12.5, 2, 22 + 14 * i, 3 + 3 * i, S, N);
              band(b, 15.5, 2, 22 + 14 * i, 3 + 3 * (n - 1 - i), -S, S);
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
            disc(a, -8, 20, 34);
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
      TEMPLATES.coda = TEMPLATES.canon;
      function disc2(p, a, b, r, s, e) {
        p.moveTo(a + r * Math.cos(s), b + r * Math.sin(s));
        p.arc(a, b, r, s, e);
        p.closePath();
      }
      function art(x, { ch, alt = 0, n = 2, field = "paper", cx, cy, unit, aside = null }) {
        const F = FIELDS[field];
        const P = [new Path2D(), new Path2D(), new Path2D()];
        const three = ch === "fugue";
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
            if (a.d >= 0 && !a.bump) x.lineTo(...at(a.to));
          }
          x.stroke();
          for (const b of beats) {
            const a = b.act[v];
            if (a.d < 0 || !a.bump) continue;
            const [X, Y] = at(a.to);
            const [dx, dy] = dirOf[a.d];
            const e = a.to === C.mark[v] ? Math.max(s * 0.36, r + s * 0.07) : s * 0.36;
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
        numeral(x, String(p.no).padStart(2, "0"), 5, 5, 22, ink(1, 1));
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
        const h = 102;
        const d = (1 - done) * 7.5;
        x.scale(w / 100, w / 100);
        const X = (100 - numeralWidth(String(no), h)) / 2;
        const put = (I, a, b) => numeral(x, String(no), X + a * d, 11 + b * d, h, I);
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
        if (open) numeral(x, String(no).padStart(2, "0"), 9, 9, 30, ink(0, 1));
        return c;
      }
      return { ink, plate, FIELDS, background, sheet, caption, beatAt, coverSheet, blankSheet };
    })();
    $m["looks.js"] = (() => {
      const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
      const over = (a, b) => "#" + [1, 3, 5].map(
        (i) => Math.round(parseInt(a.slice(i, i + 2), 16) * parseInt(b.slice(i, i + 2), 16) / 255).toString(16).padStart(2, "0")
      ).join("");
      const look = (o) => ({
        dot: 5.2,
        ...o,
        // 深色不是单独的墨，是两块版叠印出来的；黑纸上没有这种深色，字用白墨
        css: { paper: o.paper, a: o.a, b: o.b, c: o.c, ink: o.night ? o.c : over(o.a, o.b) },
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
          cast: [0.1, 0.46, 0],
          castTop: [0.05, 0.5, 0]
        })
      };
      LOOKS.coda = LOOKS.canon;
      return { LOOKS };
    })();
    $m["levels.js"] = (() => {
      const canon = (...late) => late.map((delay) => ({ kind: "canon", delay }));
      const inv = (delay) => [{ kind: "canon", delay, mirror: "v" }];
      const crab = (delay) => [{ kind: "crab", delay, mirror: "both" }];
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
          name: "音叉",
          par: 7,
          keys: [2, 1],
          echo: inv(1),
          grid: [". .", "...", " . "],
          start: [[0, 0], [2, 0]],
          mark: [[2, 0], [0, 0]],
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
          name: "音叉",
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
          name: "音叉",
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
          hint: "它要过桥的时候，你得踩着踏板。最后你还得站回踏板上。"
        }
      ];
      return { LEVELS };
    })();
    $m["solve.js"] = (() => {
      const { readIndex, oldest, phase } = $m["core.js"];
      function solve(C, S0, { maxDepth = 60, maxStates = 3e6 } = {}) {
        var _a;
        const voices = C.voices;
        const V = C.start.length;
        const n = C.n;
        const crab = voices.length === 1 && voices[0].kind === "crab" ? voices[0] : null;
        const pack = (p2) => {
          let k = 0;
          for (let v = 0; v < V; v++) k = k * n + p2[v];
          return k;
        };
        const goal = pack(C.mark);
        const first = pack(S0.pos);
        if (first === goal) return { len: 0, path: [], states: 1, ways: 1 };
        let t = S0.t;
        let tail0 = 0;
        for (let i = oldest(C, t); i < t; i++) tail0 = tail0 * 4 + S0.hist[i];
        const pos = [first];
        const tail = [tail0];
        const from = [-1];
        const move = [-1];
        const ways = [1];
        const seen = /* @__PURE__ */ new Map();
        let layer = [0];
        const p = new Array(V);
        const q = new Array(V);
        while (layer.length && t - S0.t < maxDepth) {
          const next = [];
          const hits = [];
          const fresh = /* @__PURE__ */ new Map();
          const lo = oldest(C, t + 1);
          const keep = 4 ** (t + 1 - lo);
          const ph = phase(C, t + 1);
          const reads = voices.map((f) => readIndex(f, t));
          const spent = [];
          if (crab) {
            const N = crab.delay;
            const bar = Math.floor((t + 1) / N);
            if (bar >= 1) for (let j = 0; j < (t + 1) % N; j++) spent.push(4 ** (t - (bar * N - 1 - j)));
          }
          for (const node of layer) {
            let k = pos[node];
            let press = 0;
            for (let v = V - 1; v >= 0; v--) {
              p[v] = k % n;
              k = Math.floor(k / n);
              press |= C.pedal[p[v]];
            }
            for (let u = 0; u < 4; u++) {
              for (let v = 0; v < V; v++) {
                let d = u;
                if (v) {
                  const f = voices[v - 1];
                  const r = reads[v - 1];
                  if (f.kind === "tape") d = (_a = f.map[f.keys[t]]) != null ? _a : -1;
                  else d = r < 0 ? -1 : f.map[r === t ? u : Math.floor(tail[node] / 4 ** (t - 1 - r)) % 4];
                }
                const to = d < 0 ? -1 : C.next[d][p[v]];
                const b = to < 0 ? 0 : C.bridge[to];
                const ok = to >= 0 && (!b || (b < 16 ? (press & b) !== 0 : (press & b >> 4) === 0) || p.includes(to));
                q[v] = ok ? to : p[v];
              }
              let h = (tail[node] * 4 + u) % keep;
              for (const e of spent) h -= Math.floor(h / e) % 4 * e;
              const at = pack(q);
              const id = "".concat(ph, " ").concat(at, " ").concat(t + 1 - lo, " ").concat(h);
              const old = seen.get(id);
              if (old !== void 0) {
                if (fresh.has(id)) ways[old] += ways[node];
                continue;
              }
              const me = pos.length;
              pos.push(at);
              tail.push(h);
              from.push(node);
              move.push(u);
              ways.push(ways[node]);
              seen.set(id, me);
              fresh.set(id, me);
              next.push(me);
              if (at === goal) hits.push(me);
            }
          }
          t++;
          layer = next;
          if (hits.length) {
            const path = [];
            for (let i = hits[0]; from[i] >= 0; i = from[i]) path.push(move[i]);
            return { len: t - S0.t, path: path.reverse(), states: pos.length, ways: hits.reduce((s, i) => s + ways[i], 0) };
          }
          if (pos.length > maxStates) return { len: -1, states: pos.length, over: true };
        }
        return { len: -1, states: pos.length, over: layer.length > 0 };
      }
      return { solve };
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
        opts: { music: 0.8, fx: 0.8, arrows: true, clear: false, move: "auto", all: false }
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
          store.data = { ...d, opts: store.data.opts };
          return;
        }
        for (const [id, r] of Object.entries(d.solved)) if (!(((_a = store.data.solved[id]) == null ? void 0 : _a.n) <= r.n)) store.data.solved[id] = r;
        store.data.seen = { ...d.seen, ...store.data.seen };
      }
      let ok = true;
      const store = {
        data: fresh(),
        get persistent() {
          return ok;
        },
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
    $m["guide.js"] = (() => {
      const { initial, step, won, pressed, heard, open, key } = $m["core.js"];
      const { solve } = $m["solve.js"];
      function ahead(C, S) {
        const at = S.pos[1];
        const d = heard(C.voices[0], S.t, S.hist);
        if (d < 0) return at;
        const to = C.next[d][at];
        return open(C, to, pressed(C, S.pos), S.pos) ? to : at;
      }
      const GUIDED = ["c1", "c2", "c3"];
      function walk(C, S, from, there, on = []) {
        const press = pressed(C, S.pos);
        const came = /* @__PURE__ */ new Map([[from, null]]);
        for (const i of came.keys())
          C.next.forEach((f, d) => {
            const to = f[i];
            if (to >= 0 && !came.has(to) && open(C, to, press, on)) came.set(to, [i, d]);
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
      function lesson(L, C, S, bump) {
        var _a, _b, _c;
        const m = lines(L, C);
        const line = (_a = m.get(spot(C, S, bump))) != null ? _a : L.lost;
        if (Array.isArray(line)) return line;
        const left = (q) => won(C, q) ? 0 : solve(C, q).len;
        const now = left(S);
        const good = [0, 1, 2, 3].map((u) => ({ u, ...step(C, S, u) })).filter((r) => left(r.S) === now - 1);
        const best = (_c = (_b = good.find((r) => Array.isArray(m.get(spot(C, r.S, r.act[0].bump))))) != null ? _b : good.find((r) => !r.act[0].bump)) != null ? _c : good[0];
        return [line, best.u];
      }
      return { GUIDED, route, arrows, stray, guide, fits, TIPS, lesson };
    })();
    $m["course.js"] = (() => {
      const { LEVELS } = $m["levels.js"];
      const { compile, initial, step, won, key } = $m["core.js"];
      const { solve } = $m["solve.js"];
      const { store } = $m["store.js"];
      const { GUIDED } = $m["guide.js"];
      const CHAPTERS = {
        canon: { no: "第一章", name: "卡农", line: "一个先走，一个慢几拍，照着再走一遍。\n音乐里，这叫卡农。" },
        inv: { no: "第二章", name: "倒影", line: "你往上，它往下。" },
        crab: { no: "第三章", name: "逆行", line: "你走几步，它再把这几步倒着走回去。" },
        fugue: { no: "第四章", name: "赋格", line: "又来了一个回声。" },
        coda: { no: "终曲", name: "二重奏", line: "这一次，你是回声。" }
      };
      const NEED = 4;
      const levelOf = (id) => LEVELS.find((l) => l.id === id);
      const chapterOf = (l) => CHAPTERS[l.ch];
      const numberOf = (l) => LEVELS.indexOf(l) + 1;
      const two = (l) => String(numberOf(l)).padStart(2, "0");
      const inChapter = (ch) => LEVELS.filter((l) => l.ch === ch);
      const solved = (l) => !!store.data.solved[l.id];
      const led = (l) => GUIDED.includes(l.id) && !solved(l);
      const fork = (ch) => inChapter(ch).find((l) => l.name === "音叉");
      function isExtra(l) {
        const all = inChapter(l.ch);
        const at = all.indexOf(fork(l.ch));
        return at >= 0 && all.indexOf(l) > at;
      }
      const encoreOf = (l) => l === fork(l.ch) && inChapter(l.ch).find((q) => isExtra(q) && !solved(q)) || null;
      function chapterOpen(ch) {
        const all = Object.keys(CHAPTERS);
        const i = all.indexOf(ch);
        if (ch === "coda") return all.slice(0, i).every((c) => solved(fork(c))) && solved(levelOf(inChapter(ch)[0].tape));
        return i === 0 || chapterOpen(all[i - 1]) && inChapter(all[i - 1]).filter(solved).length >= NEED;
      }
      const unlocked = (l) => store.data.opts.all || solved(l) || chapterOpen(l.ch);
      function lockOf(l) {
        if (l.ch === "coda") return "四章的「音叉」和「送行」都解开才开";
        const c = Object.keys(CHAPTERS).find((c2) => inChapter(c2).filter(solved).length < NEED);
        return "先在「".concat(CHAPTERS[c].name, "」里再解开 ").concat(NEED - inChapter(c).filter(solved).length, " 关");
      }
      function nextAfter(l) {
        var _a, _b;
        const free = LEVELS.filter((q) => q !== l && !solved(q) && unlocked(q));
        const main = free.filter((q) => !isExtra(q));
        const pool = main.length ? main : free;
        return (_b = (_a = pool.find((q) => numberOf(q) > numberOf(l))) != null ? _a : pool[0]) != null ? _b : null;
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
        const from = levelOf(l.tape);
        return { ...l, grid: from.grid, start: swap(from.start), mark: swap(from.mark), echo: [{ kind: "tape", keys }] };
      }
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
        return (_b = mine.find((path) => path.length <= LONGEST && !idle(l, path))) != null ? _b : [...l.take].map((c) => "URDL".indexOf(c));
      }
      let dealt = null;
      function deal(l) {
        if (!l.tape) return { L: l, C: compile(l), skin: [0, 1, 2], rows: [0, 1, 2] };
        const from = levelOf(l.tape);
        const keys = recording(l);
        const id = keys.join("");
        if ((dealt == null ? void 0 : dealt.id) === id) return dealt;
        const L = stage(l, keys);
        const C = compile(L);
        L.par = solve(C, initial(C)).len;
        dealt = { id, L, C, skin: [1, 0], rows: [1, 0], origin: compile(from), late: from.echo[0].delay };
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
      const how = (f) => {
        var _a;
        return f.kind === "crab" ? "".concat(f.delay, " 拍一节，倒着走回去") : "慢 ".concat(f.delay, " 拍").concat((_a = { v: "，上下反着走", both: "，处处反着走" }[f.mirror]) != null ? _a : "");
      };
      function ruleOf(l) {
        if (l.rule) return l.rule;
        const [f, g] = l.echo;
        const say = (who, f2) => who + (f2.kind === "crab" ? " " : "") + how(f2);
        if (g) return say("蓝环", f) + (f.mirror || g.mirror ? "；" : "，") + say("黄环", g);
        return f.kind === "crab" ? "".concat(f.delay, " 拍一节，回声把上一节倒着走回去") : "回声慢你".concat(how(f).slice(1));
      }
      const noteOf = (l) => {
        var _a;
        return (_a = l.note) != null ? _a : isExtra(l) ? "加演。难一点，跳过也行。" : "";
      };
      return { CHAPTERS, levelOf, chapterOf, numberOf, two, inChapter, solved, led, isExtra, encoreOf, chapterOpen, unlocked, lockOf, nextAfter, trim, deal, parOf, checkSave, ruleOf, noteOf, LEVELS };
    })();
    $m["piece.js"] = (() => {
      const document = { createElement: $m["plat.js"].makeCanvas };
      const { LOOKS } = $m["looks.js"];
      const { trace } = $m["core.js"];
      const { compose, tuning } = $m["music.js"];
      const { sheet, blankSheet, coverSheet, caption } = $m["poster.js"];
      const { store } = $m["store.js"];
      const { deal, chapterOf, numberOf, inChapter, unlocked, solved } = $m["course.js"];
      const { press } = $m["view.js"];
      const place = (l) => Math.max(
        0,
        inChapter(l.ch).findIndex((q) => q.id === l.id)
      );
      const FIELD = {
        canon: ["blue", "red", "dark"],
        inv: ["blue", "dark", "red"],
        fugue: ["yellow", "blue", "dark", "red"],
        coda: ["dark"],
        crab: ["blue"]
      };
      const lookOf = (l) => LOOKS[l.ch];
      const modeOf = (l) => l.ch === "coda" ? "canon" : l.ch;
      const fieldOf = (l) => {
        var _a;
        return (_a = l.field) != null ? _a : FIELD[l.ch][place(l) % FIELD[l.ch].length];
      };
      const artOf = (l, d = deal(l)) => {
        var _a, _b, _c;
        return { ch: l.ch, alt: place(l), n: (_c = (_b = d.late) != null ? _b : (_a = d.L.echo[0]) == null ? void 0 : _a.delay) != null ? _c : 1 };
      };
      function tuneOf(l, d) {
        if (!d.origin) return tuning(d.C, l.ch);
        const t = tuning(d.origin, "canon");
        return {
          ...t,
          table: [t.table[1], t.table[0]],
          at: (v, i) => t.at(1 - v, i),
          ghost: (v, i, u) => t.ghost(1 - v, i, u)
        };
      }
      function manner(echo) {
        if (echo.length === 1) return echo[0].kind === "crab" ? "".concat(echo[0].delay, " 拍一节") : "慢 ".concat(echo[0].delay, " 拍");
        if (echo.every((f) => f.kind === "canon" && !f.mirror)) return "慢 ".concat(echo.map((f) => f.delay).join("、"), " 拍");
        return echo.map((f) => f.kind === "crab" ? "".concat(f.delay, " 拍逆行") : "慢 ".concat(f.delay, " 拍").concat(f.mirror ? "倒影" : "")).join("、");
      }
      function words(l, d, beats, score, log) {
        var _a;
        const kind = l.ch === "coda" ? "和从前的自己" : manner(d.L.echo);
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
      const forgetThumbs = () => kept.clear();
      function thumb(l, w = 420, { reveal = [1, 1, 1], bare = false } = {}) {
        const path = store.path(l.id);
        const key = [l.id, w, path == null ? void 0 : path.join(""), JSON.stringify(store.log(l.id)), unlocked(l), reveal, bare].join("|");
        if (kept.has(key)) return kept.get(key);
        const o = { dpr: w / 210, reveal, bare };
        const c = path ? print(pieceOf(l, path), w, o) : press.printSheet(blankSheet(w, numberOf(l), unlocked(l)), lookOf(l), { ...o, dot: 4.4, line: 0 });
        kept.set(key, c);
        return c;
      }
      function cover(ch, no, w) {
        const ls = inChapter(ch);
        const done = ls.filter(solved).length / ls.length;
        const key = [ch, w, done].join("|");
        if (!kept.has(key))
          kept.set(
            key,
            press.printSheet(coverSheet(w, no, done, ch === "fugue"), LOOKS[ch], { dpr: w / 210, dot: 4.4, line: 0 })
          );
        return kept.get(key);
      }
      const copyOf = (c) => {
        const d = document.createElement("canvas");
        d.width = c.width;
        d.height = c.height;
        d.getContext("2d").drawImage(c, 0, 0);
        return d;
      };
      return { lookOf, modeOf, fieldOf, artOf, tuneOf, pieceOf, print, forgetThumbs, thumb, cover, copyOf };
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
    $m["refs.js"] = /* @__PURE__ */ (() => {
      const REFS = {
        c3: "1912451a13461a13471a13461a13461b13471b13471a13471b13481a13471b13471b13471a12461b13471b13471b14481a13471a13471a12451a13461b13461a12461a12461a12461a13471a13471b13471b13471a13471a13471b13471a13471a13471a13471a13471a12461a12451b13461b13471a12461b12461b12461b13471a12461b13471a13461b14481a13481a13481b14481a13471a13471a13471a13461c13461b13461b13461a12461a12461a12461b13461a12461a12461b13461b13471a13481a13481a13481a13471b13471a12461a12461c13461b13461c13461b13461c13461b13461b13461b13461b13461a13461a13471b14491b14491b14491b14481b13471b12461b13461c13461c13461c13461b13461b13461b13461b13461b13461b13461a12461a13471a13491b14491b13491a13481b13471b13461b13461c13461c13461c13461b13461b13461b13461c13461c13461b13461b13461b13481a13491a14491a13491a13471a13461a12461c13461d13461d13461d14471b13461b13461b13461c14471b13461c13461b13461b14481b14491a14491a13491b13481b13461a12461b13461d13461c13461c13461b13461b13461b134623154755204973274b72264b54204a2215491b144a1a13481a13471a13461b13461b13461c13461d13461b13461b13462515478e2d4de94153f44454f44554f44453f44554e844559030512415491b14481b13471b13461b13461e14471d13461b1346331948d03c51f44554f44453f44453f44453e04052ad34509631509d32509f33502f18491b13471a12461b13461d13461c1346221446cd3c52f44453f44453f44453e145587b3054351f4f331d4d451d4a3d1b491e14481d18521a257a1a13481b13471d13461c1346872c4df44454f44554f44554bc3850cc9bb0d49db0cd98b0d29aaef44554f44655e64354922f4f272e8e1a34a51a144a1e13461f1446e14053f44554f44554d23d52251547e9ebf0c0a6bb8073afc0c3e7f44453f44554f34454f34554d3425e1e3ec11b319d1e1346471d49f34554f44655f4465552204a5f224af4dde1b6445d943b5de8d3dff44454f44554f44453f44655f447564627661b43cf1e134663234af34453f44655ce3d531c1448d53e52eedde3ed8692e67887eedce3d95a70ce5f77ce627acf627aef4a5a62254e1b329f1f134661234ae1445e8d8ed24d5fc86277cd9a68a9eedfe5bdc0e5bec0e5ecdde4b9879d7d73976357818c85a8ef5b6b5f244e1a22721f1346401b48dd45614264d81a43d12048d27d60b2b4b9e5ccd6f2ccd6f2b4b9e5a5778e2c23531c134657527cf1606f3e1d4d1a1b5e1f14461d1346bf3f608097e32b51d45977dc9373b7dad9ecbcc9efbcc9efd9d8ecad7f9539305d1e154869668bd3596d1b144a1b1c611f13461d13466a365eb4add6a7a1d39592cfc38fb2f47d88f0808df07f8cf47d88e05a6bca556abc475fd35f72712f551a144a1b257a1f13461d13463c3561b6bedc3c50af3f51adb999c2f44554f44554f44453f44454f44453f44554f44453b536501c14491a144a1b36ab1e13461e14473b35617d91d8aebcea93a5e0a493bdef4454f44554f44554f44453f44453f44454b336502515471b14491b23741b43cf1e13461c1346322c5a99a1ca2736943d4ea69598b95d224ae94253f44453f44453cb3b516a254b1d13461b13471a216f1a41cb1a29881d13461c13461b13461a13471a13471b13471b19591c38ae333db04e3485311e581c13461c154b1c1f691b32a01a42cf1b2b8c1b14491b13461c13461a12461b13471a13471b13471b13461c154b1d2b891c3fc11c44d11c44d01b44d11b43ce1b35a81a1e661a13481b14491a12461b13461b13461a12461b13461c13461c13461c13461d14461c13461c1a591c1f671b1d631b154d1b13471b14481b14491a13481a13461b13461b13461c13461c13461c13461c13461d13461d13461c13461c13461b12461a12461a13461a13471b13471a13471a13471a13471a13461b13461d13461d14461d14471d13461d13461e14471d13461c13461a12461b13471b13471b13471b13471a13471b1347221548912e4e68254b78284c1d13461d13461e14461f14471e14461e14471b13461a13461a13471b13471b13471b13471a12461b13462f18497c294d5e224a892c4d1e13461f14471f14471e13461f14471d13461b13461b13471b14481b14481b13471b13471a12461a13461b134871274c4c1e495a214a1f14471f14472014471e13461f14471e13471b13461b13471b13481a13481b13471b13471b13461a12451a14481a13471c13461e13461f13462014472014471f13461e13461e14471b13461a13471b14481a13481a13471a12461b13461a1245",
        r1: "14121b14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121ca8889dcba1b9c7a1b8c6a0b81c182214121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c1a141fcccdd2aac9d46da4b6b8d1db1c1a2414121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c381d2c6e2e4594b6c197628177486b90c2ce1e293516283414121c14121c14121c14121c14121c14121c14121c16141e6a54656c55667457695e4959c4cacfd67491db597dd8e3e91d1a2416232e17303d14121c14121c14121c14121c14121c14121c1d1b25e1d0deb9b7c9a9afc2b3aab9c3bbc5e2d7e2e0d4dfe2d8e21f283314151f16253016273314121c14121c14121c14121c14121c1f1d27a8c7d24d92a7438ca17797a6cccdd2eceef2eceef2eceef21f2d3819414e14121c18354214121c14121c14121c14121c14121c1f1d2789becb7ba8b984b0bf88aab6cccdd2eceef2eceef2eceef21d1b251b526115182317313e14131e14121c14121c14121c14121c1d1b25cfd0dc6795ab75a0b4bdb5c180808796969c95969c94959b1816201a4755151f2a172b3715192414121c14121c14121c14121c1f1d27eceef2eceef2eceef2cacacf14121c14121c14121c14121c14141e1b526014162018334014141e14121c14121c14121c14121c1f1d27eceef2eceef2eceef2cacad014121c14121c14121c14141e193c4a183b4814121c18354114121c14121c14121c14121c14121c1e1d27eceef2eceef2eceef2cbcad0321b29422031172d391b4d5b193c4914141e17293516232e14121c14121c14121c14121c14121c1d1b25e1d5e0e1cbd8e1d6e1c0b5c114121c15121c151d2815182214121c172935172d3914121c14121c14121c14121c14121c14121c1f1d27ecdee6ecaabdecbccbcbbec73d1f2f4c2335151e29172e3a18354116232f14121c14121c14121c14121c14121c14121c14121c1f1d27eceaefecb3c4ecc8d4cac8ce2718253b1e2e15182215182214121c14121c14121c14121c14121c14121c14121c14121c14121c18162088898f8b818a8b8b9275747b14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c5c5b63403f486f6e7614121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c16141e8a8a9147464e69687014121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c67676e39384156555d14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c13121b14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121c14121b",
        f1: "fadb01fcdd01fddf01fedf00fee000fee001fee001fee000fee001fee001fee001fee001fee000fee001fee001fddf01fcdd00fadc02fbdd01fddf01fedf01fee000fee000fee000ffe000fee000fee001fee001fee001fee000fee001fee000fedf00fedf00fdde00fbdd01fcde01fedf01fee002fee000fee001fee001ffe102fee000ffe101fee000fee001ffe001fee001fee001fee001fee001fedf00fdde01fdde01fedf00fee001fee000fee000fee000fee001fee000ffe001fee001fee001fee000fee000fee001fee000fee001fee000fddf01fedf01fedf00fee001fee000ffe001fee000ffe001ffe001fee001ffe001fee001fee002fee002fee001fee002fee001fee001fedf01fee000fee000fee000fee000fee000fee000fee001ffe000fee000fee000fee000fee001fee001fee001fee001fee001fee001fee001fee000fee000fee001fee000ffe000fee000fee001fee001fee001fee001fee001fee001fee001ffe001fee000ffe000fee000fee001fee001ffe001fee001fee000fee000fee001fee001f2d400d7bf01d6be01d9bf02e7cc01ffe001fee000fee001fee001fee000ffe001fee001ffe000fee001fee000fee000fee000fbdd00564c4734334b35344c353647a39600ffe002fee000fedf00fee000fee001ffe000fee000fedf01fee000ffe001fee001fed807f9a12dd4cbde898dd06671cdaaacdc44638d879878c8bf36fee002fee001fee001ffe001fee002fee001fee000fee002fea42cfb3c78911f7dacb7e96581e2728be2778cdc90872bb8b54671898d456fb8c2bb3dfee000fee001fee001fee001fee000fea82af32d7f52177b8e1f7daeb9f1586fd26b81d9a4b4f0aa4269fed905fee001e8d317597ba5909c6efee001fee000fee000fedb05fc3f7454187bb5247ef92d80bdaed45c5094554e96aba2d08b1f7dfe8b40fee001fee001fddf026b86929ea560fee001fee000feaf2599217d881f7dfe2e81f92d80d2a869f1e29ef2e19ebc96669e217dfe4f7afeeb5efee73bfee109fadd054770b7ffe001ffe000fa97363e157bf82f82fe2f81f62d80b3a85fd9e0cbdbe1cabcb260ac237efe3683feef7ffeef7ffeee75fee52ac3bd3cfee000fee000be97317e1e7efe3082fe3082fa2e81ceae74bc9d59cbaa5ac8af74a5227efe4181fef07ffeef7ffeef7ffeef7ffee527fee001fee0018a9367b62781fe3182fe3082f92e81e0d4e8b8c1e3bac2e3d7cfe7a3227dfe7480feef7ffeef7ffeef7ffef07ffeee78fee000fee000768d88ce5d7bff3183fe3082fa2e81b5bff4d2defcd2defcafbef4a7287dffd080feef7ffef080fff080fef080feef7ffee001fedf007c9182c7b93cfe665dfe3183fc2f81e0def6c0d1fbc0d1fbd8ddf6ab8479feef7ffeef7ffeef7ffeef7ffeef7ffeef7ffee000fee001a0a65d9fa65ffedf01fea331f96480c5b9d9c7bedec5bddebdb8d6a5a175feef7ffeef7ffeef7ffeef80feef7ffeef7fffe000fee001e2cf1d5579a8fee001fee001f9ea7bfcfbf8fecce0fecce0f5f6f7a39e74feef7ffeef7ffeef7ffeef7ffeef7feee485fee000fee003fee0015a7ca4d1c52efee002fae75dfde8ecffa7caffa6c9f5e2ebb0aa76feef7ffeef7ffeef7ffeef7ffeef80849dbafee001fee000fee000dccb23456fb8f4da0afae12dd4cfe1d4c7e1d4c7e1cbc8dfa5a074feef80feef7ffeef7ffeef7fcccd954c77ccffe000fee001fee001fee001b3b24b4f75aee9d111efececdedff2a2acebc6cbeba39f74feef7ffef080feef7fc9cc994170dae6d644fee000fee001fee000fee001ffe001c0ba403f6abef6f7f98f4092733491cfd6f2aba776feef7fe6df8b7b97be517ad0e8d848fee002fee000fee001fee001fee000fee001fee001f2d80dfbfbf4f95498de4390f5f7fa5d80c74774d5537ac3b2b673fde218fee002fee001fedf01fee001fee001fee001fee001ffe101fee000fee73bfed434fed334fde63ddfcd20fadd05fee001fee001fee001fee001fedf01fedf01fee001fee000fee001fee001ffe001fee000fee000ffe001fee001fee001fee000fee001fee002fee001fee001fee001fedf01f3d800697f01909802989d01ffe000fee000fee001ffe102fee001fee002ffe001fee000fee000ffe001fee001fee001fedf00fddf01f8db009ea100c0b7018d9601fee000fee001fee002fee001ffe002fee001fee001fee001fee001fee001fee001fee001fedf01fcde01fadc009ca001c9bd01b8b202fee001fee001fee002fee000fee001ffe001fee001fee001fee001fee001fee001fee001fddf02fcdd01f9db01fcdd01fddf01fee001fee000fee002ffe001fee000fee000fee002fee001fee000fee001fee001fee001fddf01fcdd01fadc01",
        sheet: "eff1f3f1f4f6f3f6f8f3f6f8f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f2f5f7f1f4f6eff2f4f0f3f57d7997655f82dfe1e8585076a19eb4f4f7f9f4f7f9f4f7f9f4f7f9e7edf7d5def4d3dcf3dde4f5f3f6f9f3f6f8f2f5f7f0f3f5e2e4ea5b557b7f7a97a39fb5bcbbca544c73f4f7f9f4f7f9d9e0f4a6b6eb93a7e793a7e793a7e793a7e799ace8becbefedf1f7f2f4f6dddfe6716d8d9692aab9b7c8c3c2d0595278f3f6f9bdc9ef93a7e794a8e7aebdecc4d0f0c8d2f1bdc9ef9eb0e992a6e79eb0e9e0e6f4dee0e76f6a8b9491a9b3b0c2e5e6ec514971bcc8ed948dc6a980afe6a8b8f4d0d5f4f5f7f4f7f9f4f7f9f3f6f9c8d3f194a8e799ace7f1f3f6463f6a403964b2b1c3423a65412452953c5eb1354ff14453f44554f44554f35865f4a9b1f4f4f6f4f7f9f4f7f9d9e1f496a9e7f3f6f8e6e8eee0e1e8f4e9ecd65d6f972f4ea3324ef04353f44453f44453f44454f44554f44655f4717df4e9ecf4f7f9f4f7f9cdd7f2f4f7f9f4f7f9f4eef1f46673cd3b51a5526ddd6172f46471f44453f44454f44554f44554f44756f44756f46874f4eef1f4f7f9f3f6f9f4f7f9f4f7f9f48c96f44655a93450dcddeda5b6ebe3d7e6f44554f44454f44453f44554f44756f44957f34655f48c96f4f7f9f4f7f9f4f7f9f4d5d9f44756ed4556942f4fdadced95a9e7b0addcf44554f44453f44554f44554f44756f44958f44756f44655f4d4d9f4f7f9f4f7f9f4818cf44655dd4154922f4fdadcedaabaecddd2e4f44454f44554f44554f44655f44857f44958f44655f44453f4818cf4f7f9f4eef0f44958f44655d24055933050dcddedadbcecdee5f5bfcbefbecbefe2e8f6e0e6f5e5e1eef44a59f44756f44453f44a58f4edf0f4c3c9f44453f44655cd3e54923050dcdded93a7e790a4e65972d27761a0db9caed99aaedfadbdf44958f44655f44453f44453f4c3c9f4a1aaf34454f44756d14055913050dbdcedd9e1f4ced8f2797cc47871b5dbcfe1d9899ce0cadaf44a59f44756f44453f44453f4a1aaf48c96f44453f44655da415594304fdea5b3ebadb9e6c5d2ddc2d4dbc2d4e8c6d3ea9aa8eda9b6f44957f44655f44453f44554f48d97f4848ef44453f44655ec4555922f4fcb3b51f44453ee8b98d996a9da96a9ee8a98f44554f44857f44958f44655f44453f44453f4848ef48b95f44453f44655f44655a3334fad3550f44453ee8a98d997abd997abee8a98f44554f44756f44857f44655f44554f44453f48b94f49ea6f44453f44554f44655c43b52942f4ee44052f0808de4cddbe4cddcf07f8df44554f44756f54857f44655f44453f44453f49ea6f4bec4f44453f44554f44554ec4353982f4eab334ff44453f44554f44554f44554f34756f44655f44857f44554f44453f44453d9a8bff4eaedf44857f44453f44554f44554c93a51932e4ebf3850f44454f44554f44655f44655f44655f44655f44554f44453e543559ca3ddf4f7f9f4e2e5f4dfe3f4e0e3f4dfe3f3dfe3eadde3e8dde3f2dfe3f4dfe3f4d9ddf4e0e3f4e0e4f4dfe3f4e0e4f4dfe3ecdfe5e9eef7f4f7f9f3f6f8f4dce0f4f7f9f4e8ebf3c4cbf4f7f9f4f7f9f4f7f9f4f7f9eccfd9f4f7f9f4e3e6f4f2f4f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9efcbd3e8edf7f4f7f9dfe6f5f1f4f8f3ced4f1f4f8f4f7f9e7ecf6eaeff7f4d9dde7e3eef4f7f9f4bdc3f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9e0e6f5edf1f8f4f7f9dbe2f4f4f7f9dce3f4f4f7f9f4f7f9dce3f4f4f7f9dee5f5f2f5f9f4eef1f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9dee4f5e4eaf6e9eef7e6ecf7e7ecf7e9eef7f4f7f9e5ebf6ebeff7f4f7f9dce4f5f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f0f4f8dde4f5f4f7f9c4d0f0f4f7f9dae2f4f4f7f9f3f6f8d3dcf3eff3f8e6ebf6eef2f8f4f7f9f3f6f8f3f6f8f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9e0e6f5acbcecf4f7f9c1cdf0d0d9f2f4f7f9c4cff0f4f7f9f3f6f8f3f6f8f4f7f9f4f7f9f5f8faf4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f3f6f9e1e8f6f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f3f6f8f2f5f7f3f6f8f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f3f6f8f2f5f7f1f4f6f3f6f8f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f3f6f8f1f4f6f1f4f6f3f5f7f3f6f8f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f3f6f8f0f3f5eff2f4f1f4f6f3f6f8f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f4f7f9f3f6f8f4f7f9f4f7f9f4f7f9f2f5f7f1f4f6eff2f4"
      };
      return { REFS };
    })();
    $m["check.js"] = (() => {
      const { paper } = $m["view.js"];
      const { text, wide, wrap, box, button, clear, settle } = $m["ui.js"];
      const { ears, awake, now, share, stay, size, disk, risky, rouse, hear, makeCanvas, blank, attempt, blends, remark, remarks, troubles } = $m["plat.js"];
      const { given, distrust } = $m["ramp.js"];
      const { tank } = $m["tank.js"];
      const { stat, waiting } = $m["notes.js"];
      const { VOICES } = $m["synth.js"];
      const { store } = $m["store.js"];
      const { REFS } = $m["refs.js"];
      const LAST = "duiwei.exam";
      const read = () => {
        const d = attempt("读上次的体检", () => JSON.parse(disk.getItem(LAST)));
        return (d == null ? void 0 : d.build) === BUILD && d.rows.length ? d : null;
      };
      let keep = null;
      let gone = false;
      hear("blur", () => (gone = true, keep == null ? void 0 : keep()));
      hear("focus", () => (gone = false, keep == null ? void 0 : keep()));
      attempt("监听内存", () => wx.onMemoryWarning((e) => {
        var _a;
        return remark("内存告急 ".concat((_a = e == null ? void 0 : e.level) != null ? _a : "")), keep == null ? void 0 : keep();
      }));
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
      function report(K, rows, wrong) {
        const { G, P } = K;
        const { css } = G.look;
        const look = { ink: css.ink, sheet: css.paper };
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
        return (doing, extra, head = "做完了，把这一页截图发回来", again = false) => made = paper("page", [0, 0, P.W, P.H], (g) => {
          var _a;
          clear("page");
          box(g, 0, 0, P.W, P.H, 0, css.paper);
          text(g, "真机体检", 18, P.top + 12, { size: 20, color: css.ink });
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
          button(g, "page", 16, b, w, 46, "发给自己", () => share(made), { ...look, big: true });
          again ? button(g, "page", 26 + w, b, w, 46, "重做一遍", K.check, look) : button(g, "page", 26 + w, b, w, 46, "看第三关", () => K.open(2), look);
          button(g, "page", 36 + w * 2, b, w, 46, "回首页", K.home, look);
        });
      }
      function kept(K) {
        const last = read();
        if (!last) return null;
        if (!last.at) return report(K, last.rows, []);
        const show = report(K, last.bad ? [...last.rows, ["当时报过", last.bad, -1]] : last.rows, []);
        return () => show(null, null, "上次到「".concat(last.at, "」").concat(last.out ? "切出去了" : "就断了", "，没做完"), true);
      }
      const BACK = "退出去再回来";
      function examine(K) {
        return __async(this, null, function* () {
          var _a, _b;
          const { G, P, press } = K;
          const { gl } = press;
          const rows = [];
          const wrong = [];
          const page = report(K, rows, wrong);
          const cut = read();
          let at = "";
          const left = [];
          gone = false;
          const save = () => {
            if (gone && at && !G.asking && !left.includes(at)) left.push(at);
            disk.setItem(LAST, JSON.stringify({ build: BUILD, rows, at, out: gone, bad: why() }));
          };
          keep = () => at && save();
          const show = (doing, extra) => {
            if (G.page !== "check") return;
            save();
            page(doing, extra);
          };
          const put = (n, v, ok = 0) => (rows.push([n, v, ok]), save());
          const step = (name, f) => __async(null, null, function* () {
            if (G.page !== "check") throw Error("中途离开了");
            at = name;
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
            G.asking = q;
            show("还有几个问题要你回答", (g) => {
              const y = P.H - P.foot - 196;
              box(g, 12, y, P.W - 24, 184, 4, css.ink);
              const size2 = wrap(g, q, 17, P.W - 64).length > 3 ? 15 : 17;
              wrap(g, q, size2, P.W - 64).forEach((l, i) => text(g, l, 32, y + 34 + i * (size2 + 9), { size: size2, color: css.paper }));
              const w = (P.W - 64 - (answers.length - 1) * 10) / answers.length;
              answers.forEach((a, i) => button(g, "page", 32 + i * (w + 10), y + 114, w, 50, a, () => ok(a), { ink: css.paper, sheet: css.ink, big: true, size: 16 }));
            });
          });
          const { css } = G.look;
          stay(true);
          yield step("手机", () => __async(null, null, function* () {
            var _a2, _b2, _c, _d, _e;
            const d = ((_a2 = wx.getDeviceInfo) != null ? _a2 : wx.getSystemInfoSync)();
            const a = ((_b2 = wx.getAppBaseInfo) != null ? _b2 : wx.getSystemInfoSync)();
            const power = yield new Promise((ok) => {
              setTimeout(ok, 600);
              attempt("读电量", () => wx.getBatteryInfo({ success: ok, fail: () => ok() }));
            });
            const model = String((_c = d.model) != null ? _c : "");
            const more = [
              d.memorySize > 0 && "内存 ".concat(round(d.memorySize / 1024), " GB"),
              d.cpuType,
              d.benchmarkLevel > 0 && "性能分 ".concat(d.benchmarkLevel),
              (power == null ? void 0 : power.isLowPowerModeEnabled) && "开着省电模式，帧数可能被压低",
              a.enableDebug && "开着调试"
            ].filter(Boolean);
            put("手机", ["".concat(model.toLowerCase().includes(String(d.brand).toLowerCase()) ? "" : "".concat((_d = d.brand) != null ? _d : "", " ")).concat(model), (_e = d.system) != null ? _e : "", "微信 ".concat(a.version), "基础库 ".concat(a.SDKVersion), ...more].join("，"));
            if (cut == null ? void 0 : cut.at) put("上次体检", "到「".concat(cut.at, "」").concat(cut.out ? "时切到后台，没再回来" : "就断了").concat(cut.bad ? "；当时报过：".concat(cut.bad) : ""), cut.out && cut.at !== BACK && !cut.bad ? 0 : -1);
            const s = size();
            const moved = s.windowWidth !== P.W || s.windowHeight !== P.H;
            put("屏幕", "".concat(P.W, "×").concat(P.H, "，").concat(round(P.ratio, 2), " 倍").concat(moved ? "，现在变成 ".concat(s.windowWidth, "×").concat(s.windowHeight) : "", "；试跑包 ").concat(BUILD, "；胶囊 ").concat(Math.round(P.top), "～").concat(Math.round(P.under - 8), "，底边留 ").concat(Math.round(P.foot), "；画成 ").concat(round(P.dpr, 2), " 倍"), moved ? -1 : 0);
            put("启动", "从第一行代码到首页画出来 ".concat(G.boot, " 毫秒，开场量显卡一帧 ").concat(round(G.gauge), " 毫秒"), G.boot < 2500 ? 1 : -1);
            const t = now();
            for (let i = 0; i < 3; i++) VOICES.celesta(48e3, 72 + i);
            const ms = (now() - t) / 3;
            const hot = GameGlobal.isIOSHighPerformanceMode;
            put("脚本", "现算一个音 ".concat(Math.round(ms), " 毫秒").concat(hot === void 0 ? "" : hot ? "，高性能模式开着" : "，高性能模式没开"));
            disk.setItem("probe", "ok");
            const back = disk.getItem("probe") === "ok";
            disk.removeItem("probe");
            put("头三关", "过了 ".concat(Object.keys(store.data.solved).length, " 关，存档").concat(back ? "读得回来" : "读不回来").concat(G.sung === void 0 ? "" : "，排一首曲子 ".concat(G.sung, " 毫秒")), back ? 1 : -1);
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
                K.drop(b);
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
                shot = id === "sheet" ? K.sheet() : K.still(id, SHOTS[id]);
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
            for (const d of K.scales()) {
              ms.push([d, K.cost(d, 5)]);
              yield frames(1);
            }
            put("画一帧", ms.map(([d, t]) => "".concat(round(d, 2), " 倍 ").concat(round(t), " 毫秒")).join("，"), ((_a2 = ms.find(([d]) => d === P.dpr)) == null ? void 0 : _a2[1]) < 16 ? 1 : -1);
            const t0 = now();
            for (let i = 0; i < 3; i++) page("正在测：快慢……"), K.tick(), K.drain();
            put("整屏界面", "重画加重传 ".concat(round((now() - t0) / 3), " 毫秒"));
            const keys = [0, 1, 2, 3, 3, 0, 2, 0, 2, 0];
            const gaps = [];
            G.auto = true;
            try {
              K.open(2);
              yield sleep(200);
              Object.assign(G, { js: 0, frames: 0 });
              let i = 0;
              const from = now();
              let was = from;
              let next = from;
              while (now() - from < 3200) {
                if (now() >= next) {
                  K.act(keys[i++ % keys.length]);
                  next += 330;
                  if (G.won) K.open(2);
                }
                yield frames(1);
                gaps.push(now() - was);
                was = now();
              }
            } finally {
              G.page = "check";
              K.wipe();
              G.auto = false;
              K.audio.quiet();
            }
            const slow = gaps.filter((d) => d > 25).length;
            const top = Math.max(...gaps);
            const fps = 1e3 / mean([...gaps].sort((a, b) => a - b).slice(0, -1));
            put("连着走三秒", "平均每秒 ".concat(Math.round(fps), " 帧，").concat(gaps.length, " 帧里慢的有 ").concat(slow, " 帧，最慢 ").concat(top, " 毫秒，脚本每帧 ").concat(round(G.js / G.frames), " 毫秒"), fps > 50 && slow < gaps.length * 0.12 ? 1 : -1);
          }));
          let runs = false;
          yield step("声音", () => __async(null, null, function* () {
            var _a2;
            const c = ears();
            if (!c) return put("声音", "声卡没开起来", -1);
            rouse(c);
            for (let i = 0; i < 90 && (waiting() || !awake(c)); i++) yield sleep(50);
            const a = c.currentTime;
            const seen = /* @__PURE__ */ new Set();
            const from = now();
            while (now() - from < 500) {
              yield frames(1);
              seen.add(c.currentTime);
            }
            const moved = c.currentTime - a;
            runs = moved > 0.2;
            put("声卡", "".concat(c.sampleRate, " Hz，状态 ").concat((_a2 = c.state) != null ? _a2 : "没写", "，时钟半秒走了 ").concat(round(moved, 2), " 秒、跳 ").concat(seen.size, " 次"), runs ? 1 : -1);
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
          if (G.page !== "check") return;
          if (left.length) put("中途切出去过", "正在量".concat(left.map((t) => "「".concat(t, "」")).join(""), "，这几步的数不算，要再做一遍"), -1);
          const tune = () => {
            if (ears()) rouse(ears());
            K.audio.step([{ voice: 0, midi: 60 }]);
            setTimeout(() => K.audio.step([{ voice: 0, midi: 64 }]), 350);
            setTimeout(() => K.audio.step([{ voice: 0, midi: 67 }, { voice: 1, midi: 48 }]), 700);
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
              K.audio.step([{ voice: 0, midi: [60, 64, 67, 64][n++ % 4] }]);
            }
          }
          const trips = G.trips;
          if ((yield ask(BACK, "回到手机桌面，数三下，再打开微信，回到这个小游戏（没看见就在微信首页往下拉）。回来了就点「回来了」。", ["回来了", "不试了"])) === "回来了") {
            const c = ears();
            const out = G.trips - trips;
            const t = c == null ? void 0 : c.currentTime;
            yield sleep(500);
            const ran = c ? c.currentTime - t : 0;
            const lost = (_a = gl.isContextLost) == null ? void 0 : _a.call(gl);
            const e = gl.getError();
            const yet = sings ? yield heard(BACK, "再放一遍琴声，还听得到吗？") : "";
            const said = [
              out ? "出去过 ".concat(out, " 次") : "没收到出去和回来的通知",
              yet && (yet === "听到了" ? "声音还在" : "没声音了"),
              c && "声卡 ".concat((_b = c.state) != null ? _b : "没写状态", "，时钟半秒走 ").concat(round(ran, 2), " 秒"),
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
          G.asking = null;
          G.report = rows;
          G.review = () => left.length ? page(null, null, "量到一半切出去过，请再做一遍", true) : page();
          if (G.page !== "check") return;
          save();
          G.review();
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
        const thin = word(false);
        const dot = ink(() => {
          x.fillStyle = "rgb(0,0,0)";
          x.beginPath();
          x.arc(W / 2, H / 2, 20, 0, Math.PI * 2);
          x.fill();
        });
        const [a, b, d] = [11, 11.5, 12].map((n) => wide(x, "对位一个人的二重奏啊", n, false));
        return { bold: word(true).sum > thin.sum * 1.06, off: round(thin.off), fine: b > a + 1 && b < d - 1, smooth: dot.gray > 20, whole: Math.abs(dot.sum / (Math.PI * 400) - 1) < 0.04 };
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
      return { SHOTS, grid, differ, kept, examine };
    })();
    $m["main.js"] = (() => {
      const { P, fine, press, aside, strip, stripAt, paper, cover } = $m["view.js"];
      const { finger, listenTouch, letGo, comeBack, now, buzz, share, attempt, trouble, remarks, born } = $m["plat.js"];
      const { text, wide, wrap, box, keycap, button, spot, clear, wipe, shown, hit, where } = $m["ui.js"];
      const { createScene } = $m["scene.js"];
      const { initial, step, won, pressed, heard, open: canEnter } = $m["core.js"];
      const { createAudio, INST, endParts } = $m["audio.js"];
      const { MODES, pickChord, voicing } = $m["music.js"];
      const { FIELDS, background, plate, ink } = $m["poster.js"];
      const { numeralWidth, lettering, letteringWidth } = $m["letter.js"];
      const { LOOKS } = $m["looks.js"];
      const { LEVELS, two, ruleOf } = $m["course.js"];
      const { guide, arrows, stray } = $m["guide.js"];
      const { pieceOf, print, lookOf, modeOf, fieldOf, tuneOf, artOf } = $m["piece.js"];
      const { store } = $m["store.js"];
      const { createInput } = $m["input.js"];
      const { examine, kept, grid, SHOTS } = $m["check.js"];
      const FIRST = 3;
      const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
      const audio = createAudio();
      for (const k in audio) {
        const f = Object.getOwnPropertyDescriptor(audio, k).value;
        if (typeof f === "function") audio[k] = (...a) => attempt("声音 " + k, () => f(...a));
      }
      const LANE = Math.round(clamp(P.H * 0.15, 84, 126));
      const ROW = 56;
      const BAND = LANE + ROW + P.foot;
      const G = {
        page: "home",
        // home 首页、play 玩、sheet 海报、check 体检
        L: null,
        C: null,
        S: null,
        stack: [],
        scene: null,
        look: LOOKS.canon,
        field: "blue",
        cam: null,
        won: false,
        auto: false,
        trips: 0,
        dirty: 2,
        stepAt: -1e9,
        spring: [0, 1, 2].map(() => ({ x: 0, y: 0, vx: 0, vy: 0 })),
        chord: null,
        tune: null,
        art: null,
        js: 0,
        frames: 0,
        redo: true
      };
      const go = (page) => {
        G.page = page;
        G.since = now();
        wipe();
        G.dirty = 3;
        attempt("收内存", () => wx.triggerGC());
      };
      const bin = [];
      const drop = (c) => bin.push([c, 3]);
      function empty() {
        for (let i = bin.length; i--; )
          if (!--bin[i][1]) {
            const [[c]] = bin.splice(i, 1);
            c.width = c.height = 1;
          }
      }
      function home() {
        audio.quiet();
        G.look = LOOKS.canon;
        go("home");
        const { css } = G.look;
        const size = Math.min(P.W * 0.36, 190);
        const top = P.under + P.H * 0.06;
        const tall = size * 1.5;
        if (!G.art) {
          const [c, x] = plate(Math.round(P.W * P.dpr), Math.round(P.H * P.dpr));
          lettering(x, (P.W - letteringWidth(size)) / 2 * P.dpr, (top + size * 0.25) * P.dpr, size * P.dpr, ink(1, 0), ink(0, 1));
          G.art = attempt("印标题", () => press.printSheet(c, G.look, { dpr: P.dpr, off: [-3, 2, 3, -2, 0, 0], line: 0 }));
          drop(c);
        }
        paper("page", [0, 0, P.W, P.H], (g) => {
          clear("page");
          if (G.art) g.drawImage(G.art, 0, 0, P.W, P.H);
          else {
            box(g, 0, 0, P.W, P.H, 0, css.paper);
            lettering(g, (P.W - letteringWidth(size)) / 2, top + size * 0.25, size, css.a, css.b);
          }
          const mid = P.W / 2;
          let y = top + tall + 6;
          text(g, "一个人的二重奏", mid, y, { size: 20, color: css.ink, align: "center" });
          y += 34;
          text(g, "微信小游戏试跑包　".concat(BUILD), mid, y, { size: 13, bold: false, color: css.ink, align: "center" });
          y = Math.min(P.H - P.foot - 230, y + P.H * 0.09);
          button(g, "page", mid - 110, y, 220, 56, "玩头三关", () => open(0), { ink: css.ink, sheet: css.paper, big: true, size: 18 });
          button(g, "page", mid - 110, y + 72, 220, 52, "真机体检", check, { ink: css.ink, sheet: css.paper, size: 17 });
          if (G.review) return button(g, "page", mid - 110, y + 140, 220, 44, "看刚才的体检结果", () => (go("check"), G.review()), { ink: css.ink, sheet: css.paper, size: 15 });
          text(g, "iPhone 先关掉静音键，不然没有声音", mid, y + 156, { size: 13, bold: false, color: css.ink, align: "center" });
          text(g, "体检一两分钟，做完截图发回来", mid, y + 178, { size: 13, bold: false, color: css.ink, align: "center" });
        });
      }
      const before = () => {
        var _a, _b;
        return G.stack.length ? (_b = (_a = G.stack[G.stack.length - 2]) == null ? void 0 : _a.S) != null ? _b : initial(G.C) : null;
      };
      const how = () => G.S.t ? "" : G.poked ? "手指滑一下：往哪滑，就往哪走。" : G.L === LEVELS[0] ? "往哪滑就往哪走，回声下一拍照着走。" : "";
      const spoken = () => how() + guide(G.L.id, G.C, G.S, before()).replaceAll("按", "滑");
      const area = () => [20, P.under + 26, P.W - 20, P.H - BAND - 104];
      function stage(L, C, S, { W, H, dpr, area: a, number }) {
        var _a;
        const look = lookOf(L);
        const field = fieldOf(L);
        const scene = createScene(C, look);
        Object.assign(scene, { pace: 540, wall: 700 });
        scene.set(S);
        const cam = scene.camera(W, H, scene.fit(W, H, a));
        const m = Math.ceil(8 * dpr);
        const bg = background(Math.round(W * dpr) + 2 * m, Math.round(H * dpr) + 2 * m, {
          ...artOf(L),
          field,
          night: look.night,
          cx: (a[0] + a[2]) / 2 * dpr + m,
          cy: (a[1] + a[3]) / 2 * dpr + m,
          unit: Math.min(W, H - BAND) / 100 * dpr * 0.85,
          plain: false,
          aside: [26, 18],
          number: number && { text: two(L), x: number[0] * dpr + m, y: number[1] * dpr + m, h: number[2] * dpr }
        });
        press.setBackground(bg, m);
        drop(bg);
        const F = FIELDS[field];
        Object.assign(scene, { side: F.side, line: F.line, base: (_a = F.hole) != null ? _a : F.f });
        return { look, field, scene, cam };
      }
      const flat = () => G.spring.flatMap((s) => [s.x, s.y]);
      const draw = ({ scene, cam, look, field }, t, dpr, skew, cut) => press.render({
        ...scene.build(t),
        bgOff: skew.map((q) => q * 0.85),
        cast: FIELDS[field].cast,
        cam,
        look,
        dpr,
        print: { off: skew.map((q) => q * 0.15), dotOff: skew, reveal: [1, 1, 1], feed: 0, paperNext: look.paper, grain: 1, flat: 0, cut }
      });
      function open(i) {
        const L = LEVELS[i];
        const p = pieceOf(L, []);
        const C = p.C;
        const S = initial(C);
        audio.quiet();
        Object.assign(G, { L, C, S, stack: [], won: false, poked: false, stepAt: -1e9, chord: null, tune: tuneOf(L, p) });
        Object.assign(G, stage(L, C, S, { W: P.W, H: P.H, dpr: P.dpr, area: area(), number: [18, P.top, 46] }));
        go("play");
        strip.size(P.W, LANE, P.dpr);
        strip.reset();
        stripAt([0, P.H - BAND, P.W, LANE]);
        need(L, C);
        heading();
        queue();
      }
      function need(L, C) {
        const t = tuneOf(L, pieceOf(L, []));
        audio.prepare([
          ...C.start.flatMap((_, v) => C.cells.map((_2, k) => [INST[v], t.at(v, k)])),
          ...C.start.flatMap((_, v) => C.cells.flatMap((_2, k) => [0, 1, 2, 3].map((d) => ["mute", t.ghost(v, k, d)]))),
          ...endParts(t.end),
          ...Object.keys(MODES[modeOf(L)].chords).flatMap((c) => {
            const { bass, pad } = voicing(modeOf(L), c);
            return [["bass", bass], ...pad.map((m) => ["pad", m])];
          })
        ]);
      }
      const label = { bold: true, align: "center" };
      function heading() {
        var _a;
        const { css, night } = G.look;
        const fg = night || FIELDS[G.field].fg === "ink" ? css.ink : css.paper;
        const x = 18 + numeralWidth("00", 46) + 15;
        paper("head", [0, P.top - 4, P.W, 60], (g) => {
          text(g, G.L.name, x, P.top + 13, { size: 20, color: fg });
          text(g, ruleOf(G.L), x, P.top + 37, { size: 13, color: fg });
        });
        const tags = ((_a = G.L.tags) != null ? _a : []).map(([at, word]) => [...G.cam.project(at[0], at[1] + 0.47, -0.34), word]);
        const ys = tags.map((t) => t[1]);
        G.tags = tags.length > 0;
        if (G.tags)
          paper("tags", [0, Math.min(...ys), P.W, Math.max(...ys) - Math.min(...ys) + 34], (g) => {
            for (const [x2, y2, word] of tags) {
              const w = wide(g, word, 13) + 14;
              box(g, x2 - w / 2, y2 + 6, w, 22, 2, css.ink);
              text(g, word, x2, y2 + 17.5, { ...label, size: 13, color: css.paper });
            }
          });
        const y = P.H - P.foot - ROW;
        paper("foot", [0, y, P.W, ROW], (g) => {
          clear("foot");
          [["退一步", undo], ["从头来", restart], ["首页", home]].forEach(([t, f], i) => {
            text(g, t, P.W / 3 * (i + 0.5), y + (ROW - 6) / 2, { ...label, size: 15, color: css.ink });
            spot("foot", P.W / 3 * i, y, P.W / 3, ROW, f, t);
          });
        });
      }
      const NOTE = 150;
      function saying() {
        var _a, _b;
        const { css } = G.look;
        const bottom = P.H - BAND - 16;
        const oops = !G.auto && !!stray(G.C, G.S, before());
        const said = G.auto ? "体检正在自己走，先别碰屏幕" : spoken();
        const d = !oops && said.includes("方框里") ? (_b = (_a = arrows(G.L.id, G.C, G.S)[0]) == null ? void 0 : _a[1]) != null ? _b : -1 : -1;
        paper("note", [0, bottom - NOTE, P.W, NOTE], (g) => {
          clear("note");
          if (G.won) return;
          const lines = wrap(g, said, 16, P.W - 76);
          const tail = oops ? 62 : d >= 0 ? 32 : 0;
          const last2 = wide(g, lines[lines.length - 1], 16);
          const spill = tail && last2 + tail > P.W - 76;
          const w = Math.max(...lines.map((l) => wide(g, l, 16)), last2 + (spill ? 0 : tail)) + 28;
          const h = lines.length * 25 + (spill ? 30 : 0) + 16;
          const x = (P.W - w) / 2;
          const y = bottom - h;
          box(g, x, y, w, h, 2, css.paper);
          lines.forEach((l, i) => text(g, l, x + 14, y + 21 + i * 25, { size: 16, color: css.ink }));
          if (!tail) return;
          const kx = spill ? x + 14 : x + 14 + last2 + 8;
          const ky = spill ? y + 12 + lines.length * 25 : y + 9 + (lines.length - 1) * 25;
          if (oops) {
            box(g, kx, ky, 56, 25, 5, css.ink);
            text(g, "退一步", kx + 28, ky + 13.5, { ...label, size: 13, color: css.paper });
            spot("note", kx - 8, ky - 8, 72, 41, undo, "字条上的退一步");
          } else {
            keycap(g, kx, ky, d, 24, css.ink, css.paper);
            spot("note", kx - 8, ky - 8, 40, 40, () => act(d), "键帽");
          }
        });
      }
      function queue() {
        const { C, S, scene } = G;
        const pr = pressed(C, S.pos);
        scene.queue = C.voices.map((f, i) => {
          const d = heard(f, S.t, S.hist);
          return { v: i + 1, d, stop: d >= 0 && !canEnter(C, C.next[d][S.pos[i + 1]], pr, S.pos), wait: d < 0 && S.t < f.delay };
        });
        scene.trail = stray(C, S, before()) ? [] : arrows(G.L.id, C, S);
        saying();
        G.dirty = 3;
        G.redo = true;
      }
      function act(u) {
        if (G.page !== "play" || G.won) return;
        const { C, tune, scene } = G;
        const was = G.S;
        const { S, act: moves } = step(C, was, u);
        const done = won(C, S);
        G.S = S;
        G.stack.push({ S, b: { act: moves } });
        G.stepAt = now();
        scene.set(S, moves, G.stepAt);
        audio.step(
          moves.map((a2, v) => ({ voice: v, mute: a2.bump && !done, d: a2.d, midi: a2.bump && !done ? tune.ghost(v, a2.from, a2.d) : tune.at(v, a2.to) })).filter((a2) => a2.d >= 0)
        );
        buzz(moves[0].bump ? "medium" : "light");
        const [a, b] = [pressed(C, was.pos), pressed(C, S.pos)];
        if (a !== b) {
          audio.fx(b & ~a ? "up" : "down", 0.4, { delay: 0.05 });
          audio.pedal(b, MODES[modeOf(G.L)].tonic - 12);
        }
        if (!done && S.t % 4 === 1) {
          const c = pickChord(modeOf(G.L), G.stack.slice(-3).flatMap((q) => q.b.act.map((m, v) => tune.at(v, m.to))), G.chord);
          G.chord = c.name;
          audio.chord(c.pad, c.bass);
        }
        if (done) finish();
        queue();
      }
      function undo() {
        var _a, _b;
        if (!G.stack.length || G.won) return;
        const top = G.stack.pop();
        G.S = (_b = (_a = G.stack[G.stack.length - 1]) == null ? void 0 : _a.S) != null ? _b : initial(G.C);
        G.scene.back(G.S, top.b.act, now());
        G.stepAt = -1e9;
        audio.fx("tick", 0.35, { rate: 0.8 });
        audio.pedal(pressed(G.C, G.S.pos), MODES[modeOf(G.L)].tonic - 12);
        queue();
      }
      function restart() {
        if (G.won) return;
        G.stack = [];
        G.S = initial(G.C);
        G.scene.set(G.S);
        strip.reset();
        audio.quiet();
        queue();
      }
      function finish() {
        const { L } = G;
        const path = [...G.S.hist];
        const keys = path.map((u) => "URDL"[u]).join("");
        G.won = true;
        G.scene.burst = now();
        buzz("heavy");
        audio.pedal(0);
        store.data.solved[L.id] = { n: path.length, p: keys, a: keys, l: null };
        store.save();
        const p = pieceOf(L, path);
        const mine = G.scene;
        setTimeout(() => {
          if (G.scene !== mine || G.page !== "play") return;
          const t = now();
          audio.perform(p.score);
          G.sung = now() - t;
        }, 500);
        setTimeout(() => G.scene === mine && G.page === "play" && poster(p), 1500);
      }
      function poster(p) {
        const { css } = G.look;
        const w = Math.min(P.W * 0.74, (P.H - P.under - P.foot - 230) / 1.4);
        const c = attempt("画海报", () => print(p, Math.round(w * P.dpr), { dpr: w * P.dpr * 1.6 / 900 }));
        const h = c ? w * c.height / c.width : w * 1.4;
        const at = LEVELS.indexOf(G.L);
        go("sheet");
        paper("page", [0, 0, P.W, P.H], (g) => {
          clear("page");
          const mid = P.W / 2;
          const top = P.under + 12;
          box(g, 0, 0, P.W, P.H, 0, css.paper);
          box(g, mid - w / 2 + 5, top + 6, w, h, 0, css.b);
          if (c) {
            g.drawImage(c, mid - w / 2, top, w, h);
            drop(c);
          } else {
            box(g, mid - w / 2, top, w, h, 0, css.a);
            text(g, "海报没画出来", mid, top + h / 2, { ...label, size: 20, color: css.paper });
          }
          text(g, "第 ".concat(+two(G.L), " 关　").concat(G.L.name), mid, top + h + 34, { ...label, size: 18, color: css.ink });
          const y = top + h + 60;
          const look = { ink: css.ink, sheet: css.paper };
          if (at + 1 < FIRST) button(g, "page", mid - 80, y, 160, 50, "下一关", () => open(at + 1), { ...look, big: true, size: 17 });
          else button(g, "page", mid - 80, y, 160, 50, "去做真机体检", check, { ...look, big: true, size: 17 });
          const half = Math.min(148, (P.W - 44) / 2);
          button(g, "page", mid - 8 - half, y + 64, half, 46, "存下海报", () => save(p), look);
          button(g, "page", mid + 8, y + 64, half, 46, "回首页", home, look);
        });
      }
      const save = (p) => {
        const c = print(p, 1080, { dpr: 1.92 });
        share(c, () => drop(c));
      };
      const pixel = new Uint8Array(4);
      const drain = () => press.gl.readPixels(0, 0, 1, 1, press.gl.RGBA, press.gl.UNSIGNED_BYTE, pixel);
      function cost(dpr, times = 6) {
        const L = LEVELS[2];
        const C = pieceOf(L, []).C;
        return aside(Math.round(P.W * dpr), Math.round(P.H * dpr), () => {
          const s = stage(L, C, initial(C), { W: P.W, H: P.H, dpr, area: area() });
          const once = (i) => draw(s, 1e6 + i * 16, dpr, [0, 0, 0, 0, 0, 0], 1 - BAND / P.H);
          s.scene.update(1e6, 0.016);
          once(0);
          drain();
          const t = now();
          for (let i = 1; i <= times; i++) once(i);
          drain();
          return (now() - t) / times;
        });
      }
      const scales = () => [.../* @__PURE__ */ new Set([Math.min(3, P.ratio), 2.5, 2, 1.5])].filter((d) => d <= P.ratio && d <= 3);
      function gauge() {
        var _a;
        const base = Math.min(2, P.ratio);
        const ms = attempt("量显卡", () => cost(base), 8);
        G.gauge = ms;
        const list = scales();
        fine((_a = list.find((d) => ms * (d / base) ** 2 <= 11)) != null ? _a : list[list.length - 1]);
        console.log("量完显卡：一帧 ".concat(ms, " 毫秒，画成 ").concat(P.dpr, " 倍"));
      }
      function still(id, path, dpr = 1) {
        const [w, h] = [360, 640];
        const [W, H] = [w * dpr, h * dpr];
        const L = LEVELS.find((l) => l.id === id);
        const C = pieceOf(L, []).C;
        let S = initial(C);
        for (const u of path) ({ S } = step(C, S, u));
        return aside(W, H, () => {
          const s = stage(L, C, S, { W: w, H: h, dpr, area: [20, 70, 340, 500], number: [18, 30, 46] });
          s.scene.update(1e6, 0.016);
          draw(s, 1e6, dpr, [0, 0, 0, 0, 0, 0], 2);
          const px = new Uint8Array(W * H * 4);
          press.gl.readPixels(0, 0, W, H, press.gl.RGBA, press.gl.UNSIGNED_BYTE, px);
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
      const K = { G, P, press, audio, cost, scales, still, sheet, drain, open, act, home, tick, wipe, drop };
      const check = () => {
        audio.quiet();
        G.look = LOOKS.canon;
        go("check");
        examine(K).catch((e) => G.page === "check" && trouble("体检", e));
      };
      K.check = check;
      const SKEW = [[-0.86, 0.5], [0.86, -0.5], [0.35, 0.94]];
      let last = now();
      let [beat, lost] = [0, 0];
      function watch() {
        var _a, _b;
        if (++beat % 60) return;
        lost = ((_b = (_a = press.gl).isContextLost) == null ? void 0 : _b.call(_a)) === true ? lost + 1 : 0;
        if (lost === 2) trouble("画面", "显卡把画面收走了，所以是黑的。截完图，把微信从手机后台划掉再打开");
      }
      function tick() {
        const t = now();
        const dt = Math.min(0.05, (t - last) / 1e3 || 0.016);
        last = t;
        empty();
        watch();
        audio.idle();
        if (G.page !== "play") {
          cover(["page"], true);
          shown();
          if (G.boot === void 0) {
            G.boot = now() - born;
            attempt("读屏幕", drain);
            console.log("首页画完了，用了 ".concat(G.boot, " 毫秒，读回来的颜色 ").concat(pixel.slice(0, 3).join(",")));
          }
          return;
        }
        G.spring.forEach((s, v) => {
          const off = !G.won && v < G.S.pos.length && G.S.pos[v] !== G.C.mark[v];
          const to = off ? SKEW[v].map((q) => q * 8) : [0, 0];
          s.vx += ((to[0] - s.x) * 240 - s.vx * 25) * dt;
          s.vy += ((to[1] - s.y) * 240 - s.vy * 25) * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          if (Math.abs(s.vx) + Math.abs(s.vy) > 0.05) G.dirty = 2;
        });
        if (G.scene.update(t, dt)) G.dirty = 2;
        const over = ["strip", "head", ...G.tags ? ["tags"] : [], "foot", "note"];
        if (G.dirty <= 0) {
          press.reprint();
          cover(over);
          return;
        }
        G.dirty--;
        if (G.redo) {
          const turn = clamp((t - G.stepAt) / 130);
          G.redo = strip.draw({ C: G.C, beats: G.stack.map((q) => q.b), look: G.look, frac: turn, names: ["你", "它"], pad: 24, tell: [] }) || turn < 1;
          stripAt([0, P.H - BAND, P.W, LANE]);
          if (G.redo) G.dirty = Math.max(G.dirty, 1);
        }
        draw(G, t, P.dpr, flat(), 1 - BAND / P.H);
        cover(over);
      }
      let broken = 0;
      function frame() {
        requestAnimationFrame(frame);
        try {
          const a = now();
          tick();
          G.js += now() - a;
          G.frames++;
          broken = 0;
        } catch (e) {
          if (++broken < 3) trouble("画面", e);
        }
      }
      const guard = (f) => (...a) => {
        try {
          return f(...a);
        } catch (e) {
          trouble("操作", e);
        }
      };
      listenTouch(
        guard((x, y) => {
          audio.unlock();
          if (G.auto) return true;
          const b = hit(x, y);
          b == null ? void 0 : b.f();
          return !!b || G.page !== "play";
        })
      );
      createInput(
        finger,
        guard((kind, d) => {
          if (G.page !== "play" || G.auto) return;
          audio.unlock();
          if (kind === "move") act(d);
          else if (kind === "undo") undo();
          else if (kind === "tap" && !G.won && !G.S.t && now() - G.since > 600) {
            G.poked = true;
            saying();
          }
        })
      );
      const reopen = attempt("读系统", () => {
        var _a, _b;
        const [, a, b] = (_b = /iOS (\d+)\.?(\d+)?/i.exec(((_a = wx.getDeviceInfo) != null ? _a : wx.getSystemInfoSync)().system)) != null ? _b : [];
        return !!GameGlobal.isIOSHighPerformanceMode && +a + +(b != null ? b : 0) / 10 >= 17.5;
      }, false);
      let away = false;
      wx.onShow(() => {
        G.dirty = 3;
        comeBack();
        if (away) G.trips++;
        if (away && reopen) audio.again();
        else audio.suspend(false);
        away = false;
      });
      wx.onHide(() => {
        away = true;
        letGo();
        audio.suspend(true);
      });
      attempt("监听来电", () => wx.onAudioInterruptionEnd(() => audio.suspend(false)));
      gauge();
      attempt("读存档", () => store.load());
      G.review = kept(K);
      home();
      requestAnimationFrame(frame);
      setTimeout(() => {
        attempt("开声卡", () => audio.open());
        need(LEVELS[0], pieceOf(LEVELS[0], []).C);
      }, 60);
      GameGlobal.probe = { G, P, remarks, act, undo, open, home, check, audio, tick, still, sheet, grid, SHOTS, cost, where, spoken };
      return {};
    })();
  })();
} catch (e) {
  console.error(e);
  wx.showModal({ title: "没启动起来，请截图发回来", content: (e + "\n" + String(e && e.stack || "").replace(String(e), "")).slice(0, 700), showCancel: false, success() {
  }, fail() {
  } });
}
