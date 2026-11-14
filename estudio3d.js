/* ═══ STUDIO51 · estudio3d.js ═══
   "Entrar" no estúdio: paralaxe por mapa de profundidade em WebGL puro
   (sem Three.js, sem CDN, sem dependências).
   - a imagem do setor (img) + o mapa de profundidade (depth: branco = perto)
   - ao abrir a sala a câmera "avança" para dentro (dolly-in) e depois respira
     com o mouse/toque e uma deriva lenta
   - qualquer falha (sem WebGL, arquivo ausente) => remove o canvas e a foto 2D
     continua de pé, como antes
   Uso: Estudio3D.montar(elementoFoto, { img, depth, pos })  ·  Estudio3D.desmontar() */
(function () {
  "use strict";

  var VS = "attribute vec2 p;varying vec2 v;" +
    "void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}";

  var FS = [
    "precision mediump float;",
    "varying vec2 v;",
    "uniform sampler2D img,dep;",
    "uniform vec2 cs,co,cam;",          /* cover (escala/offset), câmera */
    "uniform float forca,zoom,foco,dol;",
    "void main(){",
    "  vec2 q=(v-.5)/zoom+.5;",          /* zoom geral */
    "  vec2 b=q*cs+co;",                 /* uv da imagem (cover) */
    "  vec2 u=b;",
    "  for(int i=0;i<3;i++){",           /* refina a posição pela profundidade */
    "    float d=texture2D(dep,clamp(u,0.,1.)).r-foco;",
    "    u=b+cam*forca*d+(b-.5)*dol*d;",
    "  }",
    "  gl_FragColor=vec4(texture2D(img,clamp(u,0.,1.)).rgb,1.);",
    "}"
  ].join("\n");

  var ativo = null;

  function desmontar() {
    if (!ativo) return;
    ativo.parar = true;
    if (ativo.raf) cancelAnimationFrame(ativo.raf);
    if (ativo.ro) ativo.ro.disconnect();
    ativo.rem.forEach(function (f) { f(); });
    if (ativo.canvas && ativo.canvas.parentNode) ativo.canvas.parentNode.removeChild(ativo.canvas);
    if (ativo.foto) ativo.foto.classList.remove("tem-3d");
    ativo = null;
  }

  function carregar(src) {
    return new Promise(function (ok, erro) {
      var im = new Image();
      im.onload = function () { ok(im); };
      im.onerror = function () { erro(new Error("falhou: " + src)); };
      im.src = src;
    });
  }

  function shader(gl, tipo, src) {
    var s = gl.createShader(tipo);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function textura(gl, unidade, im) {
    var t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unidade);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  /* "center 40%" -> fração vertical do enquadramento (0..1) */
  function posY(pos) {
    var m = /(\d+(?:\.\d+)?)%\s*$/.exec(pos || "");
    return m ? Math.min(1, Math.max(0, parseFloat(m[1]) / 100)) : 0.5;
  }

  function montar(foto, cfg) {
    desmontar();
    if (!foto || !cfg || !cfg.img || !cfg.depth) return;
    var reduzido = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var estado = { foto: foto, rem: [], parar: false };
    ativo = estado;

    Promise.all([carregar(cfg.img), carregar(cfg.depth)]).then(function (r) {
      if (estado.parar) return;
      var im = r[0], dm = r[1];

      var canvas = document.createElement("canvas");
      canvas.className = "palco-3d";
      canvas.setAttribute("aria-hidden", "true");
      var gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
      if (!gl) throw new Error("sem webgl");

      var prog = gl.createProgram();
      gl.attachShader(prog, shader(gl, gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, shader(gl, gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);

      var buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      textura(gl, 0, im);
      textura(gl, 1, dm);
      gl.uniform1i(gl.getUniformLocation(prog, "img"), 0);
      gl.uniform1i(gl.getUniformLocation(prog, "dep"), 1);

      var U = {};
      ["cs", "co", "cam", "forca", "zoom", "foco", "dol"].forEach(function (n) {
        U[n] = gl.getUniformLocation(prog, n);
      });

      var py = posY(cfg.pos);
      function dimensionar() {
        var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        var w = Math.max(2, Math.round(foto.clientWidth * dpr));
        var h = Math.max(2, Math.round(foto.clientHeight * dpr));
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h);
        var s = Math.max(w / im.naturalWidth, h / im.naturalHeight);
        var csx = w / (im.naturalWidth * s), csy = h / (im.naturalHeight * s);
        gl.uniform2f(U.cs, csx, csy);
        gl.uniform2f(U.co, (1 - csx) * 0.5, (1 - csy) * py);
      }

      /* câmera: alvo do ponteiro + deriva lenta */
      var alvo = { x: 0, y: 0 }, cam = { x: 0, y: 0 };
      function mover(ev) {
        var b = foto.getBoundingClientRect();
        if (!b.width) return;
        alvo.x = Math.max(-1, Math.min(1, ((ev.clientX - b.left) / b.width) * 2 - 1));
        alvo.y = Math.max(-1, Math.min(1, ((ev.clientY - b.top) / b.height) * 2 - 1));
      }
      window.addEventListener("pointermove", mover, { passive: true });
      estado.rem.push(function () { window.removeEventListener("pointermove", mover); });

      function quadro(t) {
        var e = reduzido ? 1 : Math.min(t / 2600, 1);
        e = 1 - Math.pow(1 - e, 3);                       /* easeOutCubic */
        cam.x += (alvo.x - cam.x) * 0.06;
        cam.y += (alvo.y - cam.y) * 0.06;
        var sx = reduzido ? 0 : Math.sin(t / 2900) * 0.35;
        var sy = reduzido ? 0 : Math.sin(t / 3700) * 0.18;
        dimensionar();
        gl.uniform2f(U.cam, cam.x * 0.7 + sx, cam.y * 0.4 + sy);
        gl.uniform1f(U.forca, 0.03);
        gl.uniform1f(U.zoom, 1.07 + 0.05 * (1 - e));
        gl.uniform1f(U.foco, 0.45);
        gl.uniform1f(U.dol, 0.14 * (1 - e));              /* câmera avança para dentro */
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      var t0 = performance.now();
      function laco(agora) {
        if (estado.parar) return;
        quadro(agora - t0);
        estado.raf = requestAnimationFrame(laco);
      }

      foto.insertBefore(canvas, foto.firstChild);
      estado.canvas = canvas;
      foto.classList.add("tem-3d");
      var ro = window.ResizeObserver ? new ResizeObserver(function () { if (reduzido) quadro(9e9); }) : null;
      if (ro) { ro.observe(foto); estado.ro = ro; }

      if (reduzido) { quadro(9e9); } else { estado.raf = requestAnimationFrame(laco); }
      requestAnimationFrame(function () { canvas.classList.add("pronto"); });
    }).catch(function (err) {
      if (window.console) console.warn("[estudio3d] mantendo a foto 2D:", err && err.message);
      if (ativo === estado) desmontar();
    });
  }

  window.Estudio3D = { montar: montar, desmontar: desmontar };
})();
