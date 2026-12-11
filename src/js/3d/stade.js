/* Moteur 3D partagé (three.js) : stade de nuit, terrain, joueurs, ballon, flèches, colonnes de zones, caméras.
   Coordonnées des vues : x de 0 (notre but) à 100 (but adverse), y de 0 (touche gauche) à 100. */
var A3D = (function () {
  var T = typeof THREE !== 'undefined' ? THREE : null;
  var support = (function () {
    if (!T) return false;
    try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
  })();
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = function (x, y) { return [(x / 100 - 0.5) * 105, (y / 100 - 0.5) * 68]; };

  function canvasTex(w, h, draw) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  var pitchTex = null, crowdTex = null;
  function pitchTexture() {
    if (pitchTex) return pitchTex;
    pitchTex = canvasTex(2100, 1360, function (g, w, h) {
      var s = w / 105;
      for (var k = 0; k < 12; k++) { g.fillStyle = k % 2 ? '#2f8a50' : '#2a7f49'; g.fillRect(k * w / 12, 0, w / 12 + 1, h); }
      var grd = g.createRadialGradient(w / 2, h / 2, h * 0.1, w / 2, h / 2, w * 0.7); grd.addColorStop(0, 'rgba(255,255,255,0.05)'); grd.addColorStop(1, 'rgba(0,0,0,0.18)'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,0.92)'; g.lineWidth = 0.14 * s; var M = function (v) { return v * s; };
      g.strokeRect(M(0.2), M(0.2), w - M(0.4), h - M(0.4));
      g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
      g.beginPath(); g.arc(w / 2, h / 2, M(9.15), 0, 7); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, M(0.3), 0, 7); g.fill();
      [[0, 1], [105, -1]].forEach(function (e) {
        var x0 = M(e[0]), d = e[1];
        g.strokeRect(Math.min(x0, x0 + d * M(16.5)), M(13.84), M(16.5), M(40.32));
        g.strokeRect(Math.min(x0, x0 + d * M(5.5)), M(24.84), M(5.5), M(18.32));
        g.beginPath(); g.arc(x0 + d * M(11), h / 2, M(0.3), 0, 7); g.fill();
        g.beginPath(); g.arc(x0 + d * M(11), h / 2, M(9.15), d > 0 ? -0.93 : Math.PI - 0.93, d > 0 ? 0.93 : Math.PI + 0.93); g.stroke();
      });
      [[0, 0], [w, 0], [0, h], [w, h]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], M(1), 0, 7); g.stroke(); });
    });
    return pitchTex;
  }
  function crowdTexture() {
    if (crowdTex) return crowdTex;
    crowdTex = canvasTex(1024, 256, function (g, w, h) {
      g.fillStyle = '#121a17'; g.fillRect(0, 0, w, h);
      var cols = ['#e8ecea', '#2a52c9', '#3ccf80', '#d23a26', '#c9a227', '#8fa8f5', '#5c6b64', '#1d6a46'];
      var a = 7;
      for (var i = 0; i < 9000; i++) { a = (a * 16807) % 2147483647; var x = a % w; a = (a * 16807) % 2147483647; var y = a % h; a = (a * 16807) % 2147483647; g.fillStyle = cols[a % cols.length]; g.globalAlpha = 0.55 + (a % 40) / 100; g.fillRect(x, y, 2, 3); }
      g.globalAlpha = 1; for (var r = 0; r < h; r += 16) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, r, w, 2); }
    });
    crowdTex.wrapS = crowdTex.wrapT = T.RepeatWrapping;
    return crowdTex;
  }
  function labelTex(text, bg, fg) {
    return canvasTex(160, 72, function (g, w, h) {
      g.fillStyle = bg; var r = 18; g.beginPath(); g.moveTo(r, 4); g.arcTo(w - 4, 4, w - 4, h - 4, r); g.arcTo(w - 4, h - 4, 4, h - 4, r); g.arcTo(4, h - 4, 4, 4, r); g.arcTo(4, 4, w - 4, 4, r); g.fill();
      g.fillStyle = fg; g.font = '700 38px "Barlow Condensed","Arial Narrow",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 2);
    });
  }

  function buildStadium(scene, lite) {
    var ground = new T.Mesh(new T.PlaneGeometry(400, 300), new T.MeshStandardMaterial({ color: '#0d2117', roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);
    var pitch = new T.Mesh(new T.PlaneGeometry(105, 68), new T.MeshStandardMaterial({ map: pitchTexture(), roughness: 0.92, metalness: 0 }));
    pitch.rotation.x = -Math.PI / 2; pitch.receiveShadow = true; scene.add(pitch);
    var apron = new T.Mesh(new T.PlaneGeometry(125, 86), new T.MeshStandardMaterial({ color: '#246b3e', roughness: 1 }));
    apron.rotation.x = -Math.PI / 2; apron.position.y = -0.01; apron.receiveShadow = true; scene.add(apron);
    var post = new T.MeshStandardMaterial({ color: '#f4f6f5', roughness: 0.4 }), net = new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35 });
    [-1, 1].forEach(function (d) {
      var gx = d * 52.5, g = new T.Group();
      [[-3.66], [3.66]].forEach(function (z) { var p = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.44, 10), post); p.position.set(gx, 1.22, z[0]); p.castShadow = true; g.add(p); });
      var bar = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 7.32, 10), post); bar.rotation.x = Math.PI / 2; bar.position.set(gx, 2.44, 0); g.add(bar);
      var pts = [], depth = 2 * d;
      for (var k = -3.66; k <= 3.67; k += 0.61) { pts.push(gx, 2.44, k, gx + depth, 0, k); }
      for (var y = 0; y <= 2.44; y += 0.4) { pts.push(gx + depth * (1 - y / 2.44), y, -3.66, gx + depth * (1 - y / 2.44), y, 3.66); }
      var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.add(new T.LineSegments(geo, net));
      scene.add(g);
    });
    if (lite) return;
    var seat = new T.MeshStandardMaterial({ map: crowdTexture(), roughness: 0.9 }), wall = new T.MeshStandardMaterial({ color: '#0e1713', roughness: 0.8 }), roofM = new T.MeshStandardMaterial({ color: '#17211c', roughness: 0.6, metalness: 0.3 });
    var sides = [{ len: 135, off: 48, rot: 0 }, { len: 135, off: 48, rot: Math.PI }, { len: 92, off: 66, rot: Math.PI / 2 }, { len: 92, off: 66, rot: -Math.PI / 2 }];
    sides.forEach(function (s) {
      var g = new T.Group(), tex = seat.clone(); tex.map = crowdTexture().clone(); tex.map.needsUpdate = true; tex.map.repeat.set(s.len / 22, 3);
      var stand = new T.Mesh(new T.PlaneGeometry(s.len, 34), tex); stand.rotation.x = -Math.PI / 2 + 0.55; stand.position.set(0, 8.2, 14.2); g.add(stand);
      var back = new T.Mesh(new T.BoxGeometry(s.len, 18, 1.5), wall); back.position.set(0, 9, 29); g.add(back);
      var roof = new T.Mesh(new T.BoxGeometry(s.len + 4, 0.8, 22), roofM); roof.position.set(0, 21, 20); roof.rotation.x = -0.08; g.add(roof);
      var lip = new T.Mesh(new T.BoxGeometry(s.len, 1.2, 0.8), wall); lip.position.set(0, 0.6, -0.2); g.add(lip);
      g.rotation.y = s.rot; var dir = new T.Vector3(0, 0, 1).applyAxisAngle(new T.Vector3(0, 1, 0), s.rot); g.position.copy(dir.multiplyScalar(s.off)); scene.add(g);
    });
    var glow = canvasTex(64, 64, function (g, w) { var r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,240,1)'); r.addColorStop(0.3, 'rgba(255,250,220,.45)'); r.addColorStop(1, 'rgba(255,250,220,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) {
      var x = c[0] * 70, z = c[1] * 52, mast = new T.Mesh(new T.CylinderGeometry(0.5, 0.8, 42, 8), wall); mast.position.set(x, 21, z); scene.add(mast);
      var head = new T.Mesh(new T.BoxGeometry(7, 3, 1), new T.MeshBasicMaterial({ color: '#fffbe8' })); head.position.set(x, 42, z); head.lookAt(0, 0, 0); scene.add(head);
      var sp = new T.Sprite(new T.SpriteMaterial({ map: glow, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); sp.scale.set(26, 26, 1); sp.position.set(x, 42, z); scene.add(sp);
    });
  }

  /* ---------- Stade animé ---------- */
  function Stadium(host, o) {
    o = o || {};
    if (!support) { host.classList.add('no3d'); host.setAttribute('data-no3d', 'WebGL is not available in this browser: the 2D view stays available.'); return null; }
    var canvas = document.createElement('canvas'); canvas.className = 'a3d'; host.appendChild(canvas);
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, preserveDrawingBuffer: !!o.capture, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    var scene = new T.Scene(); scene.background = new T.Color(o.sky || '#07110c'); scene.fog = new T.Fog(o.sky || '#07110c', 140, 320);
    var camera = new T.PerspectiveCamera(o.fov || 38, 1, 0.1, 800);
    scene.add(new T.HemisphereLight('#cfe8ff', '#0b2416', 0.85));
    var sun = new T.DirectionalLight('#fff7e6', 2.1); sun.position.set(-40, 80, 35); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); var sc = sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 50; sc.bottom = -50; sc.near = 10; sc.far = 220; sun.shadow.bias = -0.0005; scene.add(sun);
    var fill = new T.DirectionalLight('#9fb4ff', 0.35); fill.position.set(60, 40, -40); scene.add(fill);
    buildStadium(scene, o.lite);

    // Joueurs
    var bodyGeo = new T.CapsuleGeometry(0.42, 1.0, 4, 12), headGeo = new T.SphereGeometry(0.3, 16, 12), skin = new T.MeshStandardMaterial({ color: '#c99a78', roughness: 0.7 });
    var kits = { us: new T.MeshStandardMaterial({ color: o.usColor || '#f2f5f3', roughness: 0.55 }), th: new T.MeshStandardMaterial({ color: o.thColor || '#2a52c9', roughness: 0.55 }) };
    var ring = new T.Mesh(new T.RingGeometry(0.9, 1.25, 40), new T.MeshBasicMaterial({ color: '#ffd84d', transparent: true, opacity: 0.95, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; ring.visible = false; scene.add(ring);
    var players = [];
    function makePlayer(us) {
      var g = new T.Group(), b = new T.Mesh(bodyGeo, kits[us ? 'us' : 'th']); b.position.y = 0.95; b.castShadow = true; g.add(b);
      var h = new T.Mesh(headGeo, skin); h.position.y = 2.0; h.castShadow = true; g.add(h);
      var sp = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false })); sp.position.y = 3.15; sp.scale.set(2.3, 1.03, 1); g.add(sp);
      g.userData = { us: us, sprite: sp, label: '', cur: null, tgt: null }; scene.add(g); return g;
    }
    for (var i = 0; i < 22; i++) players.push(makePlayer(i < 11));
    function setLabel(p, text, sel) {
      var key = text + (sel ? '*' : '');
      if (p.userData.label === key) return; p.userData.label = key;
      var us = p.userData.us, mat = p.userData.sprite.material;
      if (mat.map) mat.map.dispose();
      mat.map = labelTex(text, sel ? '#ffd84d' : us ? 'rgba(244,247,245,.94)' : 'rgba(42,82,201,.94)', sel ? '#1a1400' : us ? '#0d4a2e' : '#ffffff'); mat.needsUpdate = true;
    }
    var ball = new T.Mesh(new T.SphereGeometry(0.36, 20, 14), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35, emissive: '#333', emissiveIntensity: 0.3 })); ball.castShadow = true; scene.add(ball);
    var ballShadow = new T.Mesh(new T.CircleGeometry(0.5, 20), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.35 })); ballShadow.rotation.x = -Math.PI / 2; ballShadow.position.y = 0.03; scene.add(ballShadow);
    var fx = new T.Group(); scene.add(fx);
    var zones = new T.Group(); scene.add(zones);
    function clearGroup(g) { while (g.children.length) { var c = g.children.pop(); if (c.geometry) c.geometry.dispose(); if (c.material) { if (c.material.map) c.material.map.dispose(); c.material.dispose(); } } }
    function arrow(x1, z1, x2, z2, color, dashed, width) {
      var dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz); if (len < 1.2) return;
      var ux = dx / len, uz = dz / len, ex = x2 - ux * 0.9, ez = z2 - uz * 0.9;
      var geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([x1 + ux * 0.7, 0.08, z1 + uz * 0.7, ex, 0.08, ez], 3));
      var line = new T.Line(geo, dashed ? new T.LineDashedMaterial({ color: color, dashSize: 0.9, gapSize: 0.6, transparent: true, opacity: 0.85 }) : new T.LineBasicMaterial({ color: color, transparent: true, opacity: 0.9 }));
      if (dashed) line.computeLineDistances(); fx.add(line);
      var cone = new T.Mesh(new T.ConeGeometry(0.42 * (width || 1), 1.2, 12), new T.MeshBasicMaterial({ color: color })); cone.position.set(ex, 0.12, ez); cone.rotation.z = -Math.PI / 2; cone.rotation.y = -Math.atan2(dz, dx) + 0; cone.rotation.order = 'YZX'; cone.rotation.set(0, -Math.atan2(dz, dx), -Math.PI / 2); fx.add(cone);
    }
    function passArc(a, b, h) {
      var A = W(a[0], a[1]), B = W(b[0], b[1]), curve = new T.QuadraticBezierCurve3(new T.Vector3(A[0], 0.4, A[1]), new T.Vector3((A[0] + B[0]) / 2, h * 2, (A[1] + B[1]) / 2), new T.Vector3(B[0], 0.4, B[1]));
      var tube = new T.Mesh(new T.TubeGeometry(curve, 40, 0.09, 6, false), new T.MeshBasicMaterial({ color: '#ffd84d', transparent: true, opacity: 0.75 })); fx.add(tube); return curve;
    }

    // Caméra : modes et orbite
    var view = { mode: o.cam || 'broadcast', az: 0.0, el: 0.42, dist: 105, target: new T.Vector3(0, 0, 0), auto: !!o.auto && !reduce, pov: null };
    var camPos = new T.Vector3(0, 45, 90), camTgt = new T.Vector3(0, 0, 0), wantPos = new T.Vector3(), wantTgt = new T.Vector3();
    var PRESETS = { broadcast: { az: 0, el: 0.55, dist: 84 }, tactical: { az: -Math.PI / 2, el: 0.62, dist: 92 }, top: { az: 0, el: 1.5, dist: 118 }, low: { az: 0.5, el: 0.12, dist: 70 } };
    function setCam(mode) {
      view.mode = mode;
      if (PRESETS[mode]) { var p = PRESETS[mode]; view.az = p.az; view.el = p.el; view.dist = p.dist; view.target.set(0, 0, 0); }
    }
    setCam(view.mode);
    var drag = null;
    canvas.addEventListener('pointerdown', function (e) { if (o.noOrbit) return; drag = { x: e.clientX, y: e.clientY, az: view.az, el: view.el }; try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* ignoré */ } if (view.mode === 'pov') setCam('broadcast'); view.auto = false; });
    canvas.addEventListener('pointermove', function (e) { if (!drag) return; view.az = drag.az - (e.clientX - drag.x) * 0.006; view.el = Math.max(0.06, Math.min(1.52, drag.el + (e.clientY - drag.y) * 0.005)); view.mode = 'free'; kick(); });
    canvas.addEventListener('pointerup', function () { drag = null; });
    canvas.addEventListener('wheel', function (e) { if (o.noOrbit) return; e.preventDefault(); view.dist = Math.max(30, Math.min(190, view.dist * (1 + Math.sign(e.deltaY) * 0.08))); if (view.mode === 'pov') setCam('broadcast'); kick(); }, { passive: false });
    canvas.addEventListener('dblclick', function () { setCam('broadcast'); kick(); });

    // État de la scène
    var state = { us: [], th: [], ball: [50, 50, 0], sel: null, labelsUs: [], labelsTh: [] };
    var smooth = false;
    function place() {
      for (var k = 0; k < 22; k++) {
        var p = players[k], us = k < 11, d = us ? state.us[k] : state.th[k - 11];
        if (!d) { p.visible = false; continue; }
        p.visible = true;
        var w = W(d.x, d.y), u = p.userData;
        u.tgt = w;
        if (!u.cur || !smooth) u.cur = w.slice();
        setLabel(p, (us ? state.labelsUs[k] : state.labelsTh[k - 11]) || '', us && k === state.sel);
      }
      var b = W(state.ball[0], state.ball[1]); ball.position.set(b[0], 0.36 + (state.ball[2] || 0), b[1]); ballShadow.position.set(b[0], 0.03, b[1]);
      ballShadow.material.opacity = 0.35 / (1 + (state.ball[2] || 0) * 0.3);
      if (state.sel != null && state.us[state.sel]) { var s = W(state.us[state.sel].x, state.us[state.sel].y); ring.visible = true; ring.position.x = s[0]; ring.position.z = s[1]; } else ring.visible = false;
    }
    function setFrame(f) {
      state.us = f.us || state.us; state.th = f.th || state.th; state.ball = f.ball || state.ball;
      if (f.labelsUs) state.labelsUs = f.labelsUs; if (f.labelsTh) state.labelsTh = f.labelsTh;
      state.sel = f.sel === undefined ? state.sel : f.sel;
      smooth = !!f.smooth;
      clearGroup(fx);
      (f.arrows || []).forEach(function (a) { var A = W(a.x1, a.y1), B = W(a.x2, a.y2); arrow(A[0], A[1], B[0], B[1], a.sel ? '#ffd84d' : a.us ? '#ffffff' : '#9fb4ff', !a.us, a.sel ? 1.3 : 1); });
      if (f.pass) passArc(f.pass.a, f.pass.b, f.pass.h || 3);
      place(); kick();
    }
    function setZones(list) {
      clearGroup(zones);
      (list || []).forEach(function (z) {
        var a = W(z.x0, z.y0), b = W(z.x1, z.y1), w = Math.abs(b[0] - a[0]) - 0.8, d = Math.abs(b[1] - a[1]) - 0.8, h = Math.max(0.05, z.h);
        var m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: z.color, transparent: true, opacity: z.opacity == null ? 0.55 : z.opacity, roughness: 0.4, metalness: 0.1, emissive: z.color, emissiveIntensity: 0.18 }));
        m.position.set((a[0] + b[0]) / 2, h / 2, (a[1] + b[1]) / 2); zones.add(m);
      });
      kick();
    }

    // Vue du joueur : œil à hauteur de tête, corps et anneau masqués, regard vers le ballon.
    function povOn() { var on = view.mode === 'pov' && state.sel != null && !!state.us[state.sel]; players.forEach(function (p, k) { p.visible = !!(k < 11 ? state.us[k] : state.th[k - 11]) && !(on && k === state.sel); }); ring.visible = !on && state.sel != null && !!state.us[state.sel]; return on; }
    function pov(pos, tgt) {
      var s = players[state.sel].position, bp = ball.position, dir = new T.Vector3(bp.x - s.x, 0, bp.z - s.z), d = dir.length();
      if (d < 0.5) dir.set(1, 0, 0); else dir.divideScalar(d);
      pos.set(s.x + dir.x * 0.35, 1.75, s.z + dir.z * 0.35);
      tgt.set(bp.x + dir.x * 6, 0.9, bp.z + dir.z * 6);
    }
    var running = false, last = 0, visible = true, raf = 0, idleFrames = 0;
    function frame(ts) {
      raf = 0; if (!running) return;
      var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016; last = ts;
      if (view.auto) view.az += dt * 0.07;
      // Joueurs lissés
      players.forEach(function (p) {
        var u = p.userData; if (!u.cur || !u.tgt) return;
        if (smooth) { var k = 1 - Math.exp(-dt * 5); u.cur[0] += (u.tgt[0] - u.cur[0]) * k; u.cur[1] += (u.tgt[1] - u.cur[1]) * k; }
        p.position.set(u.cur[0], 0, u.cur[1]);
        var tb = ball.position; p.rotation.y = Math.atan2(tb.x - u.cur[0], tb.z - u.cur[1]);
      });
      // Caméra
      if (povOn()) { pov(wantPos, wantTgt); }
      else {
        var t = view.target, ce = Math.cos(view.el);
        wantPos.set(t.x + Math.sin(view.az) * ce * view.dist, Math.sin(view.el) * view.dist + 2, t.z + Math.cos(view.az) * ce * view.dist); wantTgt.copy(t);
      }
      var kk = 1 - Math.exp(-dt * 4);
      camPos.lerp(wantPos, kk); camTgt.lerp(wantTgt, kk);
      camera.position.copy(camPos); camera.lookAt(camTgt);
      renderer.render(scene, camera);
      var moving = view.auto || camPos.distanceTo(wantPos) > 0.05 || players.some(function (p) { var u = p.userData; return u.cur && u.tgt && Math.abs(u.tgt[0] - u.cur[0]) + Math.abs(u.tgt[1] - u.cur[1]) > 0.02; });
      idleFrames = moving ? 0 : idleFrames + 1;
      if (visible && idleFrames < 30) raf = requestAnimationFrame(frame); else running = false;
    }
    function kick() { idleFrames = 0; if (!running && visible) { running = true; last = 0; raf = requestAnimationFrame(frame); } }
    function resize() {
      var w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      camera.fov = (o.fov || 38) * (w < h ? 1.45 : 1); camera.updateProjectionMatrix(); kick();
    }
    var ro = new ResizeObserver(resize); ro.observe(host);
    var io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) kick(); }); io.observe(host);
    resize();
    function renderNow(w, h) {
      if (w && h) { renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = (o.fov || 38) * (w < h ? 1.3 : 1); camera.updateProjectionMatrix(); }
      players.forEach(function (p) { var u = p.userData; if (u.tgt) { u.cur = u.tgt.slice(); p.position.set(u.cur[0], 0, u.cur[1]); } });
      var t = view.target, ce = Math.cos(view.el);
      if (povOn()) { pov(wantPos, wantTgt); camera.position.copy(wantPos); camera.lookAt(wantTgt); }
      else { camera.position.set(t.x + Math.sin(view.az) * ce * view.dist, Math.sin(view.el) * view.dist + 2, t.z + Math.cos(view.az) * ce * view.dist); camera.lookAt(t); }
      camPos.copy(camera.position); camTgt.copy(t);
      renderer.render(scene, camera);
      return canvas;
    }
    return {
      canvas: canvas, setFrame: setFrame, setZones: setZones,
      setCam: function (m) { setCam(m); kick(); }, mode: function () { return view.mode; },
      setAuto: function (v) { view.auto = !!v && !reduce; kick(); },
      setView: function (az, el, dist) { view.az = az; view.el = el; view.dist = dist; view.mode = 'free'; kick(); },
      render: renderNow, kick: kick,
      dispose: function () { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) { /* ignoré */ } canvas.remove(); }
    };
  }

  /* ---------- Skyline : une grille de barres en 3D (probabilités) ---------- */
  function Skyline(host, o) {
    if (!support) { host.classList.add('no3d'); host.setAttribute('data-no3d', 'WebGL is not available in this browser.'); return null; }
    var canvas = document.createElement('canvas'); canvas.className = 'a3d'; host.appendChild(canvas);
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, preserveDrawingBuffer: !!o.capture });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    var scene = new T.Scene(); scene.background = new T.Color(o.bg || '#07110c');
    var camera = new T.PerspectiveCamera(34, 1, 0.1, 600);
    scene.add(new T.HemisphereLight('#e6fff0', '#06140d', 1.0));
    var sun = new T.DirectionalLight('#ffffff', 1.6); sun.position.set(-30, 60, 40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    var sc = sun.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; scene.add(sun);
    var R = o.rows.length, C = o.cols, cell = 2.2, gap = 0.35, w = C * cell, d = R * cell;
    var base = new T.Mesh(new T.PlaneGeometry(w + 14, d + 8), new T.MeshStandardMaterial({ color: '#0f2219', roughness: 1 })); base.rotation.x = -Math.PI / 2; base.position.set(-1.5, -0.01, 0); base.receiveShadow = true; scene.add(base);
    var bars = new T.Group(); scene.add(bars);
    var geo = new T.BoxGeometry(cell - gap, 1, cell - gap); geo.translate(0, 0.5, 0);
    var meshes = [];
    function color(v) { var c1 = new T.Color('#1d4d34'), c2 = new T.Color(o.color || '#3ccf80'), c3 = new T.Color('#ffe58a'); return v < 0.5 ? c1.lerp(c2, v / 0.5) : c2.lerp(c3, (v - 0.5) / 0.5); }
    for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) {
      var v = o.value(r, c), m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: color(Math.sqrt(v)), roughness: 0.45, metalness: 0.05 }));
      m.position.set(-w / 2 + c * cell + cell / 2, 0, -d / 2 + r * cell + cell / 2); m.scale.y = 0.02 + v * (o.height || 16); m.castShadow = true; m.receiveShadow = true; m.userData = { r: r, c: c, v: v };
      bars.add(m); meshes.push(m);
    }
    function sprite(text, x, z, size, color) {
      var t = canvasTex(512, 96, function (g, cw, ch) { g.fillStyle = color || '#e8f0eb'; g.font = '600 56px "Barlow Condensed","Arial Narrow",sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText(text, cw - 8, ch / 2); });
      var s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(size * 5.33, size, 1); s.position.set(x, 0.6, z); scene.add(s); return s;
    }
    o.rows.forEach(function (name, r2) { sprite(name, -w / 2 - 6.2, -d / 2 + r2 * cell + cell / 2, 1.3); });
    for (var c2 = 0; c2 < C; c2++) if (c2 === 0 || (c2 + 1) % 5 === 0 || c2 === C - 1) { var lab = sprite(String(c2 + 1), -w / 2 + c2 * cell + cell / 2 + 2.6, d / 2 + 1.6, 1.2, '#97a69d'); lab.material.map.needsUpdate = true; }
    var view = { az: -0.35, el: 0.75, dist: Math.max(w, d) * 1.55 };
    var drag = null, ray = new T.Raycaster(), mouse = new T.Vector2(), hover = null;
    canvas.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, az: view.az, el: view.el }; try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* ignoré */ } });
    canvas.addEventListener('pointermove', function (e) {
      if (drag) { view.az = drag.az - (e.clientX - drag.x) * 0.006; view.el = Math.max(0.15, Math.min(1.45, drag.el + (e.clientY - drag.y) * 0.005)); draw(); return; }
      var rc = canvas.getBoundingClientRect(); mouse.set((e.clientX - rc.left) / rc.width * 2 - 1, -(e.clientY - rc.top) / rc.height * 2 + 1);
      ray.setFromCamera(mouse, camera); var hit = ray.intersectObjects(meshes)[0], m = hit ? hit.object : null;
      if (m !== hover) { if (hover) hover.material.emissive.set('#000'); hover = m; if (m) m.material.emissive.set('#335'); draw(); if (o.onHover) o.onHover(m ? m.userData : null, e); }
    });
    canvas.addEventListener('pointerup', function () { drag = null; });
    canvas.addEventListener('pointerleave', function () { if (hover) { hover.material.emissive.set('#000'); hover = null; draw(); } if (o.onHover) o.onHover(null); });
    canvas.addEventListener('wheel', function (e) { e.preventDefault(); view.dist = Math.max(20, Math.min(160, view.dist * (1 + Math.sign(e.deltaY) * 0.08))); draw(); }, { passive: false });
    function draw() {
      var hf = 2 * Math.atan(Math.tan(T.MathUtils.degToRad(camera.fov) / 2) * camera.aspect), need = (Math.max(w + 12, d + 8) / 2) / Math.tan(hf / 2) * 0.8, dist = Math.max(view.dist, need);
      var ce = Math.cos(view.el); camera.position.set(Math.sin(view.az) * ce * dist - 3, Math.sin(view.el) * dist, Math.cos(view.az) * ce * dist); camera.lookAt(-3, 0, 0);
      renderer.render(scene, camera);
    }
    function resize() { var cw = host.clientWidth, ch = host.clientHeight; if (!cw || !ch) return; renderer.setSize(cw, ch, false); camera.aspect = cw / ch; camera.updateProjectionMatrix(); draw(); }
    var ro = new ResizeObserver(resize); ro.observe(host); resize();
    // Montée des barres
    if (!reduce && !o.static) { var t0 = performance.now(); var grow = function (ts) { var p = Math.min(1, (ts - t0) / 1100), e = 1 - Math.pow(1 - p, 3); meshes.forEach(function (m, i) { var q = Math.max(0, Math.min(1, e * 1.4 - (i % C) * 0.012)); m.scale.y = 0.02 + m.userData.v * (o.height || 16) * q; }); draw(); if (p < 1) requestAnimationFrame(grow); }; requestAnimationFrame(grow); }
    function setGrow(g) { meshes.forEach(function (m) { m.scale.y = 0.02 + m.userData.v * (o.height || 16) * Math.max(0, Math.min(1, g * 1.4 - (m.userData.c) * 0.012)); }); }
    return { canvas: canvas, setGrow: setGrow, setAngle: function (az, el) { view.az = az; view.el = el; }, render: function (cw, ch) { if (cw && ch) { renderer.setPixelRatio(1); renderer.setSize(cw, ch, false); camera.aspect = cw / ch; camera.updateProjectionMatrix(); } draw(); return canvas; }, dispose: function () { ro.disconnect(); renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) { /* ignoré */ } canvas.remove(); } };
  }

  return { support: support, Stadium: Stadium, Skyline: Skyline, W: W };
})();
