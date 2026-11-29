/* ألعاب فرفشة — تحسينات «القائد الصغير» وقت التشغيل (Apache-2.0).
   1) تلعب بالعرض والطول: نغيّر سياسة دقة التصميم حسب اتجاه الشاشة، وتتحدث مباشرة عند تدوير الجهاز.
   2) القائد ما يطلع برا الجزيرة: نحصره داخل حدود الخريطة (borders).
   3) نخفي زر «ألعاب أكثر» الإعلاني.
   4) شاشة تحميل عربية + دائرة توضح اتجاه السحب. */
(function () {
  'use strict';
  var DW = 720, DH = 1660;          // دقة التصميم الأصلية (بالطول)
  var LAND_H = 1180;                // ارتفاع التصميم بالعرض: يكبّر الواجهة بدون ما تتقص
  var lastMode = '';
  function cc() { return window.cc; }
  function applyFit(force) {
    var c = cc(); if (!c || !c.view || !c.ResolutionPolicy) return false;
    var w = window.innerWidth, h = window.innerHeight; if (!w || !h) return false;
    var land = w > h * 1.05;
    var lh = (w / h) >= 1.9 ? 1060 : LAND_H;   // الجوال بالعرض: نكبّر الواجهة شوي
    var mode = land ? 'land' + lh : 'port';
    if (mode === lastMode && !force) return true;
    lastMode = mode;
    try {
      if (land) c.view.setDesignResolutionSize(DW, lh, c.ResolutionPolicy.FIXED_HEIGHT);
      else c.view.setDesignResolutionSize(DW, DH, c.ResolutionPolicy.FIXED_WIDTH);
      document.documentElement.setAttribute('data-orient', land ? 'land' : 'port');
    } catch (e) { lastMode = ''; return false; }
    return true;
  }
  var rt = null;
  function onResize() { clearTimeout(rt); rt = setTimeout(function () { applyFit(false); }, 60); }
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', function () { setTimeout(function () { applyFit(true); }, 250); });
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', onResize);


  // ---- شاشة تحميل عربية (بدل الشاشة الرمادية وقت تنزيل المحرك) ----
  function splash() {
    if (document.getElementById('twc-splash')) return;
    var st = document.createElement('style');
    st.textContent = "@font-face{font-family:TwcLalezar;src:url(fonts/Lalezar-Regular.ttf) format('truetype');font-display:swap}" +
      "#twc-splash{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#2f7d3a radial-gradient(circle at 50% 40%,#5fc04f,#24602c);color:#fff;font-family:TwcLalezar,'Noto Naskh Arabic',Tahoma,sans-serif;direction:rtl;transition:opacity .4s}" +
      "#twc-splash img{width:min(46vmin,260px);border-radius:22px;box-shadow:0 8px 24px #0006}" +
      "#twc-splash h1{margin:0;font-size:clamp(30px,7vmin,54px);font-weight:400;text-shadow:0 3px 0 #1d2a6b,0 0 2px #1d2a6b}" +
      "#twc-splash p{margin:0;font-size:clamp(16px,3.6vmin,24px)}" +
      "#twc-splash .bar{width:min(60vmin,320px);height:14px;border-radius:9px;background:#0004;overflow:hidden;border:2px solid #fff8}" +
      "#twc-splash .bar i{display:block;height:100%;width:40%;border-radius:9px;background:linear-gradient(90deg,#ffd21a,#ff8a00);animation:twcbar 1.2s ease-in-out infinite}" +
      "@keyframes twcbar{0%{transform:translateX(160%)}100%{transform:translateX(-260%)}}" +
      "#twc-joy{position:fixed;z-index:40;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:3px solid #ffffffaa;background:#ffffff22;pointer-events:none;display:none}" +
      "#twc-joy i{position:absolute;left:50%;top:50%;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;background:#ffffffcc;box-shadow:0 2px 6px #0005}";
    document.head.appendChild(st);
    var d = document.createElement('div'); d.id = 'twc-splash';
    d.innerHTML = '<img src="cover.webp" alt=""><h1>القائد الصغير</h1><div class="bar"><i></i></div><p>نجهّز الجنود… لحظات</p>';
    document.body.appendChild(d);
    var j = document.createElement('div'); j.id = 'twc-joy'; j.innerHTML = '<i></i>'; document.body.appendChild(j);
  }
  function hideSplash() { var d = document.getElementById('twc-splash'); if (d) { d.style.opacity = '0'; setTimeout(function () { d.remove(); }, 450); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', splash); else splash();
  setTimeout(hideSplash, 25000); // احتياط

  // ---- عصا تحكم ظاهرة: دائرة تحت الإصبع توضح اتجاه الحركة ----
  var joy = { id: null, x: 0, y: 0, on: false };
  function jEl() { return document.getElementById('twc-joy'); }
  window.addEventListener('pointerdown', function (e) { if (e.target && e.target.id !== 'GameCanvas') return; joy.id = e.pointerId; joy.x = e.clientX; joy.y = e.clientY; joy.on = false; }, true);
  window.addEventListener('pointermove', function (e) {
    if (e.pointerId !== joy.id) return; var dx = e.clientX - joy.x, dy = e.clientY - joy.y, d = Math.sqrt(dx * dx + dy * dy), el = jEl(); if (!el) return;
    if (!joy.on && d > 10) { joy.on = true; el.style.left = joy.x + 'px'; el.style.top = joy.y + 'px'; el.style.display = 'block'; }
    if (joy.on) { var k = d > 42 ? 42 / d : 1; el.firstChild.style.transform = 'translate(' + dx * k + 'px,' + dy * k + 'px)'; }
  }, true);
  function jEnd(e) { if (e.pointerId !== joy.id) return; joy.id = null; joy.on = false; var el = jEl(); if (el) { el.style.display = 'none'; el.firstChild.style.transform = ''; } }
  window.addEventListener('pointerup', jEnd, true); window.addEventListener('pointercancel', jEnd, true);

  // ---- حدود الجزيرة ----
  var poly = null, polyFor = null;
  function findBorders(scene) {
    var lv = scene.getChildByName('level'); if (!lv) return null;
    var stack = [lv], found = null;
    while (stack.length && !found) { var n = stack.pop(); if (n.name === 'borders' && n.children.length >= 3) found = n; else for (var i = 0; i < n.children.length; i++) stack.push(n.children[i]); }
    return found;
  }
  function buildPoly(b) {
    var pts = b.children.slice().sort(function (a, c) { return (parseInt(a.name.replace(/\D/g, ''), 10) || 0) - (parseInt(c.name.replace(/\D/g, ''), 10) || 0); })
      .map(function (n) { var p = n.worldPosition; return [p.x, p.z]; });
    // ننكمش شوي نحو المركز عشان القائد يوقف على اليابسة مو على حافة الماء
    var cx = 0, cz = 0; pts.forEach(function (p) { cx += p[0]; cz += p[1]; }); cx /= pts.length; cz /= pts.length;
    return pts.map(function (p) { return [cx + (p[0] - cx) * 0.94, cz + (p[1] - cz) * 0.94]; });
  }
  function inside(P, x, z) {
    var c = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) {
      var xi = P[i][0], zi = P[i][1], xj = P[j][0], zj = P[j][1];
      if (((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / (zj - zi) + xi)) c = !c;
    } return c;
  }
  function nearest(P, x, z) {
    var best = null, bd = Infinity;
    for (var i = 0, j = P.length - 1; i < P.length; j = i++) {
      var ax = P[j][0], az = P[j][1], bx = P[i][0], bz = P[i][1], dx = bx - ax, dz = bz - az;
      var t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1); t = Math.max(0, Math.min(1, t));
      var px = ax + t * dx, pz = az + t * dz, d = (px - x) * (px - x) + (pz - z) * (pz - z);
      if (d < bd) { bd = d; best = [px, pz]; }
    } return best;
  }
  function clampNode(n) {
    if (!n || !n.isValid || !poly) return;
    var p = n.worldPosition; if (inside(poly, p.x, p.z)) return;
    var q = nearest(poly, p.x, p.z); if (!q) return;
    n.setWorldPosition(q[0], p.y, q[1]);
    return true;
  }
  function tick() {
    var c = cc(); if (!c || !c.director) return;
    var sc = c.director.getScene(); if (!sc) return;
    var lv = sc.getChildByName('level');
    if (lv !== polyFor || !poly) { var b = findBorders(sc); poly = b ? buildPoly(b) : null; polyFor = b ? lv : null; }
    var pm = sc.getChildByName('playerMgr'), pl = pm && pm.getChildByName('player');
    if (pl && poly) {
      var comp = null, cs = pl.components; for (var i = 0; i < cs.length; i++) if ('moveSpeed' in cs[i]) { comp = cs[i]; break; }
      if (comp && comp._ctlMoveNode) clampNode(comp._ctlMoveNode);
      else if (clampNode(pl) && !(comp && comp._ctlNode)) {
        var cam = pm.getChildByName('Camera3D'); if (cam) { var w = pl.worldPosition, cp = cam.worldPosition; cam.setWorldPosition(w.x, cp.y, w.z); }
      }
    }
    var cv = sc.getChildByName('Canvas');
    // زر إغلاق الإعدادات كان طايح على طرف الشاشة: نرجّعه لزاوية النافذة
    if (++frame % 10 === 0 && cv) {
      var setn = null, q2 = cv.children.slice();
      for (var k = 0; k < q2.length && k < 400; k++) { var nn = q2[k]; if (nn.name === 'setting' && nn.getChildByName('close')) { setn = nn; break; } if (nn.children.length) q2.push.apply(q2, nn.children); }
      if (setn && setn.active) {
        var cl = setn.getChildByName('close'), bgn = setn.getChildByPath('root/bg'), ut = bgn && bgn.getComponent('cc.UITransform');
        if (cl && ut && !cl.__twcFixed) { cl.__twcFixed = true; cl.setPosition(ut.width / 2 - 18, ut.height / 2 + 4, 0); }
      }
    }
    // زر «ألعاب أكثر» (إعلانات صينية) مخفي
    if (cv) { var mg = cv.getChildByPath && cv.getChildByPath('mainPrompt/prompt/rightPrompt/moreGamePrompt'); if (mg && mg.active) mg.active = false; }
  }
  var frame = 0;
  var hooked = false;
  var iv = setInterval(function () {
    var c = cc(); if (!c || !c.director || !c.view || !c.director.getScene()) return;
    if (!hooked) {
      hooked = true;
      c.director.on(c.Director.EVENT_AFTER_UPDATE, tick);
      // إعادة الحساب بعد تحميل كل مشهد
      c.director.on(c.Director.EVENT_AFTER_SCENE_LAUNCH, function () { poly = null; applyFit(true); hideSplash(); });
      hideSplash();
    }
    if (applyFit(false)) clearInterval(iv);
  }, 50);
  window.__twc = { applyFit: applyFit, poly: function () { return poly; } };
})();
