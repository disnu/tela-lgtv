(function () {
  var CFG = window.CONFIG || {}, DEF = CFG.apps || [];
  var STORE = 'com.webos.app.discovery', SELF = 'br.casa.inicio', KEY = 'inicio.v1';
  var SHORT = { 'spotify-beehive': 'Spotify' };
  var SMALL = { 'io.strem.tv': 1, 'tv.twitch.tv.starshot.lg': 1 };
  var GEAR = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96a7 7 0 0 0-1.62-.94l-.36-2.54A.48.48 0 0 0 13.92 2.4h-3.84a.47.47 0 0 0-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.47.47 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54a6.9 6.9 0 0 0 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.47.47 0 0 0-.12-.61zM12 15.6a3.6 3.6 0 1 1 0-7.2 3.6 3.6 0 0 1 0 7.2z"/></svg>';
  var HD = [1, 2, 3].map(function (n) { return ['com.webos.app.hdmi' + n, (CFG.hdmi || {})[n] || 'HDMI ' + n, 'HDMI_' + n]; });
  var $ = function (id) { return document.getElementById(id); };
  var view = 'home', R = { home: [[], [], []], add: [[]] }, cur = null, last = {}, busy = false, all = {}, order = [], sig = '';
  var st = null; try { st = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!st || !st.home) st = { home: DEF.slice(), seen: null };
  // Last use of each HDMI.
  if (!st.hd) st.hd = {};
  function save() { localStorage.setItem(KEY, JSON.stringify(st)); }

  function luna(uri, params, cb) {
    var B = window.PalmServiceBridge || window.WebOSServiceBridge, b;
    if (!B) return cb({ returnValue: false });
    b = new B();
    b.onservicecallback = function (m) { var r; try { r = JSON.parse(m); } catch (e) { r = { returnValue: false }; } var c = cb; cb = null; if (c) c(r); };
    b.call(uri, JSON.stringify(params));
  }
  function root(cmd, cb) { luna('luna://org.webosbrew.hbchannel.service/exec', { command: cmd }, function (r) { cb(r.stdoutString || ''); }); }
  function call(uri, params, cb) {
    luna(uri, params, function (r) {
      if (r.returnValue) return cb(r);
      var j = JSON.stringify(params); if (j.indexOf("'") >= 0) return cb(r);
      root("luna-send -n 1 -w 5000 '" + uri + "' '" + j + "' </dev/null", function (s) { var o = {}; try { o = JSON.parse(s); } catch (e) {} cb(o); });
    });
  }
  function icon(im, path) {
    var tried = false;
    im.onerror = function () {
      if (tried || !/^\/[\w.\/ -]+\.(png|jpg|jpeg)$/i.test(path) || path.indexOf('..') >= 0) { im.style.display = 'none'; return; }
      tried = true; root("base64 '" + path + "' | tr -d '\\n'", function (s) { if (!s) im.style.display = 'none'; else im.src = 'data:image/' + (/png$/i.test(path) ? 'png' : 'jpeg') + ';base64,' + s; });
    };
    im.src = 'file://' + path;
  }

  // Cuts the logo out of its icon and redraws it crisp, so it can sit on a wide block. Results are cached.
  // Bigger artwork shipped inside each app; falls back to the regular icon if an update removes it.
  var ART = {
    netflix: { f: 'data/img/Netflix_Splash_Static_1080.png' },
    amazon: { f: 'RECENTS.png' },
    'com.disney.disneyplus-prod': { f: 'lg-preview-small.png', white: true },
    'youtube.leanback.v4': { f: '9262051307371701_youtube_leanback_splash.png', dark: true }
  };
  var DARK = { 'tv.twitch.tv.starshot.lg': 1 }, LK = 'logo9:', queue = [], working = false;
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function chroma(c) { return Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]); }
  function cut(id, im, color, art) {
    var k = Math.min(1, (art ? 1920 : 400) / Math.max(im.width, im.height)), w = Math.round(im.width * k), h = Math.round(im.height * k);
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var g = cv.getContext('2d'); g.drawImage(im, 0, 0, w, h);
    var data = g.getImageData(0, 0, w, h), p = data.data, i, x, y, px = function (x, y) { var q = (y * w + x) * 4; return [p[q], p[q + 1], p[q + 2], p[q + 3]]; };
    var B = px(2, 2), edge = [px(w - 3, 2), px(2, h - 3), px(w - 3, h - 3), px(w >> 1, 2), px(w >> 1, h - 3)], clear = B[3] < 20;
    if (!(art && art.white) && !clear && (B[3] < 250 || edge.some(function (e) { return Math.abs(e[0] - B[0]) + Math.abs(e[1] - B[1]) + Math.abs(e[2] - B[2]) > 40; }))) return null;
    var T = [255, 255, 255], acc = [0, 0, 0], n = 0, solid = 0, light = DARK[id] || (!clear && lum(B) > 160);
    var badge = -1; if (art && art.dark) for (i = 0; i < w * h; i++) if (p[i * 4] > 180 && p[i * 4 + 1] < 60) badge = Math.max(badge, i % w);
    function diff(o) { var a = 0; for (var c = 0; c < 3; c++) { var v = p[o + c], d = v > B[c] ? (v - B[c]) / (255 - B[c]) : B[c] ? (B[c] - v) / B[c] : 0; if (d > a) a = d; } return a; }
    var peak = 0.3; if (!clear) for (i = 0; i < w * h; i++) peak = Math.max(peak, diff(i * 4));
    var x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (i = 0; i < w * h; i++) {
      var o = i * 4, C = [p[o], p[o + 1], p[o + 2]], a = p[o + 3] / 255;
      if (art && art.white) { a = Math.max(0, Math.min(1, (Math.min(C[0], C[1], C[2]) - 140) / 90)); C = [255, 255, 255]; }
      else if (!clear) {
        var c; a = Math.min(1, diff(o) / peak); a = a < 0.14 ? 0 : a;
        if (a) for (c = 0; c < 3; c++) C[c] = Math.max(0, Math.min(255, B[c] + (C[c] - B[c]) / a));
        var m = light ? 0 : Math.max(0, 1 - chroma(C) / 60), v = (C[0] + C[1] + C[2]) / 765;
        for (c = 0; c < 3; c++) C[c] = C[c] * (1 - m) + (T[c] + (255 - T[c]) * v) * m;
        if (badge >= 0 && i % w > badge) C = [40, 40, 40];
      }
      p[o] = C[0]; p[o + 1] = C[1]; p[o + 2] = C[2]; p[o + 3] = Math.round(a * 255);
      if (a > 0.15) { x = i % w; y = (i / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (a > 0.6) solid++; if (a > 0.6 && chroma(C) > 80) { acc[0] += C[0]; acc[1] += C[1]; acc[2] += C[2]; n++; } }
    }
    if (x1 - x0 < 8 || y1 - y0 < 8) return null;
    g.putImageData(data, 0, 0); var cw = x1 - x0 + 1, ch = y1 - y0 + 1, c2 = document.createElement('canvas'); c2.width = cw; c2.height = ch; c2.getContext('2d').drawImage(cv, -x0, -y0);
    return bake(c2, cw, ch);
  }
  function bake(src, w, h) {
    var Q = 1.35, N = 3, s = Math.min(244 / w, 128 / h), dw = w * s * Q * N, dh = h * s * Q * N, pad = 2 * N, i;
    var W = Math.ceil((dw + 2 * pad) / N) * N, H = Math.ceil((dh + 2 * pad) / N) * N, mk = function (w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    // Work at 3x: enlarge, soften the pixel steps, then re-sharpen the edge into a clean curve.
    var big = mk(W, H), g = big.getContext('2d'), up = dw / w; g.imageSmoothingQuality = 'high'; if (up > 1.5) g.filter = 'blur(' + (up * 0.42).toFixed(2) + 'px)'; g.drawImage(src, pad, pad, dw, dh); g.filter = 'none';
    var D = g.getImageData(0, 0, W, H), P = D.data, soft = Math.min(0.3, 0.9 / Math.max(1.5, up)); for (i = 3; i < P.length; i += 4) if (P[i]) { var t = (P[i] / 255 - 0.46 + soft) / (2 * soft); P[i] = t <= 0 ? 0 : t >= 1 ? 255 : Math.round(t * t * (3 - 2 * t) * 255); } g.putImageData(D, 0, 0);
    var o = mk(W / N, H / N), q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(big, 0, 0, W / N, H / N);
    return { u: o.toDataURL('image/png'), w: W / N / Q };
  }
  function dress(e, r) {
    var im = e.querySelector('img'); im.onerror = null; im.className = ''; im.style.cssText = 'width:' + (r.w / 3.3).toFixed(2) + '%;height:auto'; im.src = r.u;
  }
  Object.keys(localStorage).forEach(function (k) { if (/^logo[1-8]:/.test(k)) localStorage.removeItem(k); });
  // Optional logos from config.js. If one fails to load, the cut-out icon is used.
  var VEC = CFG.logos || {};
  function logo(e, a) {
    if (VEC[a.id]) {
      var v = e.querySelector('img'); v.className = 'v'; v.onerror = function () { delete VEC[a.id]; v.className = ''; icon(v, a.icon); logo(e, a); };
      v.src = 'icons/' + VEC[a.id]; return;
    }
    var r = null; try { r = JSON.parse(localStorage.getItem(LK + a.id)); } catch (x) {}
    if (r && r.p === a.icon) { if (r.u) dress(e, r, a); return; }
    queue.push([e, a]); work();
  }
  function work() {
    if (working || !queue.length) return; working = true; var q = queue.shift(), a = q[1], next = function () { working = false; setTimeout(work, 30); };
    var art = ART[a.id], list = [a.icon]; if (art) list.unshift(a.icon.replace(/[^\/]*$/, '') + art.f);
    (function attempt() {
      var f = list.shift(); if (!f) return next(); if (!/^\/[\w.\/ -]+\.(png|jpg|jpeg)$/i.test(f) || f.indexOf('..') >= 0) return attempt();
      root("base64 '" + f + "' | tr -d '\\n'", function (s) {
        if (!s) return attempt(); var im = new Image(); im.onerror = attempt;
        im.onload = function () {
          var r = null, big = f !== a.icon; try { r = cut(a.id, im, a.color, big ? art : null); } catch (x) {} if (!r && big) return attempt();
          r = r || {}; r.p = a.icon; r.big = big; try { localStorage.setItem(LK + a.id, JSON.stringify(r)); } catch (x) {} if (r.u) dress(q[0], r); next();
        };
        im.src = 'data:image/' + (/png$/i.test(f) ? 'png' : 'jpeg') + ';base64,' + s;
      });
    })();
  }

  function item(el, act, row) { var o = { el: el, act: act }; el.onmouseenter = function () { if (mv) hoverMove(o); else focus(o, true); };
    el.onmousedown = function () { if (!mv) { focus(o, true); press(); } };
    el.onclick = function () { var l = longed; unpress(); if (l) return; if (mv) return drop(true); focus(o, true); act(o); }; row.push(o); return o; }
  function div(cls, text) { var e = document.createElement('div'); e.className = cls; if (text) e.textContent = text; return e; }
  // Near-black blocks get a touch of light so they stand out from the night background.
  function lift(c) { var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(c); if (!m) return c; m = [1, 2, 3].map(function (i) { return parseInt(m[i], 16); }); return lum(m) < 40 ? 'rgb(' + m.map(function (v) { return v + 20; }).join(',') + ')' : c; }
  function tile(a) {
    var e = div('t'), c = div('c'), im = document.createElement('img'), b = document.createElement('b');
    c.style.background = lift(a.id === 'youtube.leanback.v4' ? '#ffffff' : a.color);
    im.alt = a.id; if (SMALL[a.id] || a.sys) im.className = 's'; icon(im, a.icon);
    b.textContent = a.title; c.appendChild(im); e.appendChild(c); e.appendChild(b); logo(e, a); return e;
  }
  function launch(id) {
    return function (o) {
      if (busy) return; busy = true; o.el.classList.add('go'); if (all[id]) { st.last = id; save(); }
      var end = function () { busy = false; o.el.classList.remove('go'); }; setTimeout(end, 1500);
      call('luna://com.webos.applicationManager/launch', { id: id }, end);
    };
  }

  function focus(o, noscroll) {
    if (!o || o === cur) return; if (cur) cur.el.classList.remove('f'); cur = o; o.el.classList.add('f');
    var rows = rowsOf(); for (var i = 0; i < rows.length; i++) { var k = rows[i].indexOf(o); if (k >= 0) { last[view + i] = k; if (view === 'home' && i === 1) onLast = false; } }
    if (o === LO) onLast = true; $('rest').classList.toggle('push', o === LO);
    if (noscroll) return;
    if (o.el.parentNode === $('apps')) scroll(o); else if (o.el.parentNode === $('grid')) {
      $('grid').style.transform = 'translate3d(0,' + -Math.max(0, o.el.offsetTop - 236) + 'px,0)';
    }
  }
  function scroll(o) {
    var n = R.home[1].length, i = R.home[1].indexOf(o), s = Math.max(0, Math.min((i - 3) * 150, (n - 1) * 150 + 652 - 1824)); $('apps').style.transform = 'translate3d(' + -s + 'px,0,0)';
  }

  // Column on the left with the app opened last. The watcher on the TV notes every app that comes to the front,
  // so apps opened with the remote's own buttons count too.
  var LO = null, onLast = false;
  function drawLast() {
    var a = all[st.last], had = cur && cur === LO; if (LO && a && LO.id === a.id) return;
    $('last').innerHTML = ''; LO = null; $('rest').classList.toggle('solo', !a);
    if (a) { var e = tile(a); $('last').appendChild(e); LO = item(e, launch(a.id), []); LO.id = a.id; }
    if (had) { cur = null; focus(LO || R.home[1][0]); } else if (!LO) onLast = false;
  }
  function syncLast() {
    drawLast();
    root('cat /tmp/inicio-ultimo 2>/dev/null', function (s) { s = s.trim(); if (all[s] && s !== st.last) { st.last = s; save(); drawLast(); } });
  }

  // Hold OK on an app to pick it up, arrows (or pointer) to move, OK to drop, Back to cancel.
  var mv = null, timer = 0, longed = false, held = false, tap = false, hoverAt = 0;
  function isApp(o) { return view === 'home' && R.home[1].indexOf(o) >= 0; }
  function press() { clearTimeout(timer); longed = false; if (isApp(cur)) timer = setTimeout(function () { longed = true; pick(); }, 550); }
  function unpress() { clearTimeout(timer); longed = false; }
  function pick() {
    if (!isApp(cur) || R.home[1].length < 2) return;
    mv = { o: cur, back: st.home.slice() }; cur.el.classList.add('mv'); $('vhome').classList.add('edit');
  }
  function slide(el, from, to, k) { k = ' scale(' + k + ')'; el.animate([{ transform: 'translate3d(' + from + 'px,0,0)' + k }, { transform: 'translate3d(' + to + 'px,0,0)' + k }], { duration: 240, easing: 'cubic-bezier(.2,.8,.3,1)' }); }
  function shift(d) {
    var row = R.home[1], i = row.indexOf(mv.o), n = row[i + d]; if (!n) return;
    var a = mv.o.el, b = n.el, ax = a.offsetLeft, bx = b.offsetLeft;
    row[i] = n; row[i + d] = mv.o; last.home1 = i + d;
    $('apps').insertBefore(d > 0 ? b : a, d > 0 ? a : b);
    st.home = row.map(function (o) { return o.id; });
    var was = d > 0 ? 180 : 0; slide(a, ax - a.offsetLeft + 90, 90, 1.05); slide(b, bx - b.offsetLeft + was, 180 - was, .4215); scroll(mv.o);
  }
  function hoverMove(o) {
    var k = R.home[1].indexOf(o), i = R.home[1].indexOf(mv.o), t = Date.now(); if (k < 0 || k === i || t - hoverAt < 260) return;
    hoverAt = t; shift(k > i ? 1 : -1);
  }
  function drop(keep) {
    if (!mv) return; var id = mv.o.id; if (!keep) st.home = mv.back;
    mv.o.el.classList.remove('mv'); $('vhome').classList.remove('edit'); mv = null;
    if (keep) return save();
    last.home1 = st.home.indexOf(id); drawHome();
  }
  // Down while moving: the app falls off the home row. It stays installed and can be put back in Adicionar apps.
  function toss() {
    var id = mv.o.id, el = mv.o.el, x = el.offsetLeft, i = st.home.indexOf(id);
    mv = null; el.classList.remove('mv'); $('vhome').classList.remove('edit');
    if (i >= 0) st.home.splice(i, 1); last.home1 = Math.max(0, i); save(); drawHome();
    el.className = 't'; el.style.cssText = 'position:absolute;left:' + x + 'px;top:0;margin:0;z-index:4;pointer-events:none;opacity:0'; $('apps').appendChild(el);
    el.animate([{ transform: 'translate3d(90px,0,0) scale(1.05)', opacity: 1 }, { transform: 'translate3d(90px,190px,0) scale(.5)', opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.4,0,.8,.6)' });
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 270);
  }
  function rowsOf() { return view === 'home' ? R.home : [R.home[0]].concat(R.add); }
  function mid(o) { var r = o.el.getBoundingClientRect(); return r.left + r.width / 2; }
  function near(row, x) { var b = null, d = 1e9; row.forEach(function (o) { var q = Math.abs(mid(o) - x); if (q < d) { d = q; b = o; } }); return b; }
  function move(dx, dy) {
    if (cur && cur === LO) {
      if (dx) return dx > 0 ? focus(R.home[1][0]) : undefined;
      return focus(near(R.home[dy < 0 ? 0 : 2], mid(cur)));
    }
    var rows = rowsOf(), r = 0, i = 0; rows.forEach(function (w, n) { var k = w.indexOf(cur); if (k >= 0) { r = n; i = k; } });
    if (dx < 0 && view === 'home' && r === 1 && i === 0 && LO) return focus(LO);
    if (dx) return focus(rows[r][i + dx]);
    var n = r + dy; while (rows[n] && !rows[n].length) n += dy; if (!rows[n]) return;
    if (view === 'home' && n === 1 && onLast && LO) return focus(LO);
    if (view === 'home' && n === 1 && last.home1 != null && rows[1][last.home1]) return focus(rows[1][last.home1]);
    focus(near(rows[n], mid(cur)));
  }
  function show(v) {
    view = v; $('vhome').className = 'view' + (v === 'home' ? ' on' : ''); $('vadd').className = 'view' + (v === 'add' ? ' on' : '');
    R.home[0][0].el.classList.toggle('sel', v === 'home'); R.home[0][1].el.classList.toggle('sel', v === 'add');
    if (v === 'home') { drawHome(); focus(R.home[1][last.home1 || 0] || R.home[2][0]); } else { drawGrid(); focus(R.add[0] && R.add[0][0]); }
  }

  function drawHome() {
    var keep = cur && cur.el.parentNode === $('apps'), k = last.home1 || 0; $('apps').innerHTML = ''; R.home[1] = [];
    st.home.forEach(function (id) { var a = all[id]; if (!a) return; var e = tile(a); $('apps').appendChild(e); item(e, launch(id), R.home[1]).id = id; });
    if (keep) { cur = null; focus(R.home[1][Math.min(k, R.home[1].length - 1)] || R.home[2][0]); }
  }
  function count() { $('msg').textContent = 'Aperte OK para colocar ou tirar da tela inicial. ' + st.home.filter(function (i) { return all[i]; }).length + ' apps na tela.'; }
  function drawGrid() {
    var at = cur && cur.id; $('grid').innerHTML = ''; R.add = []; var row;
    order.forEach(function (id, n) {
      if (n % 6 === 0) R.add.push(row = []);
      var e = tile(all[id]); e.appendChild(div('k')); if (st.home.indexOf(id) >= 0) e.classList.add('in'); $('grid').appendChild(e);
      var o = item(e, function () { var p = st.home.indexOf(id); if (p >= 0) st.home.splice(p, 1); else st.home.push(id); e.classList.toggle('in', p < 0); save(); count(); }, row);
      o.id = id; if (at === id) { cur = null; focus(o); }
    });
    count();
  }
  function apps() {
    call('luna://com.webos.applicationManager/listLaunchPoints', {}, function (r) {
      var L = r.launchPoints; if (mv || !L || !L.length) return;
      var s = JSON.stringify(L.map(function (a) { return [a.id, a.title, a.iconColor]; })); if (s === sig) return; sig = s;
      all = {}; order = [];
      L.forEach(function (a) {
        if (a.id === SELF || a.id === STORE || a.hidden || /hdmi/.test(a.id) || all[a.id]) return;
        all[a.id] = { id: a.id, title: SHORT[a.id] || a.title, color: /^#[0-9a-f]{3,8}$/i.test(a.iconColor) ? a.iconColor : '#2a2d42', sys: a.systemApp, icon: a.extraLargeIcon || a.largeIcon || a.icon || '' };
        order.push(a.id);
      });
      order.sort(function (x, y) { return (all[x].sys ? 1 : 0) - (all[y].sys ? 1 : 0); });
      if (st.seen) order.forEach(function (id) { if (!all[id].sys && st.seen.indexOf(id) < 0 && st.home.indexOf(id) < 0) st.home.push(id); });
      st.home = st.home.filter(function (id) { return all[id]; }); st.seen = order.slice(); save(); LO = cur === LO ? LO : null; syncLast();
      if (view === 'home') { drawHome(); if (!cur) focus(R.home[1][0]); } else drawGrid();
    });
  }
  function sortInputs() {
    var idx = function (o) { return HD.findIndex(function (h) { return h[2] === o.hd; }); };
    R.home[2].sort(function (a, b) { return (st.hd[b.hd] || 0) - (st.hd[a.hd] || 0) || idx(a) - idx(b); });
    R.home[2].forEach(function (o) { $('inputs').appendChild(o.el); });
  }
  function watchInputs() {
    var B = window.PalmServiceBridge || window.WebOSServiceBridge; if (!B) return;
    window.fgBridge = new B();
    window.fgBridge.onservicecallback = function (m) {
      var r; try { r = JSON.parse(m); } catch (e) { return; }
      var h = /^com\.webos\.app\.hdmi([123])$/.exec(r.appId || ''); if (!h) return;
      st.hd['HDMI_' + h[1]] = Date.now(); save(); sortInputs();
    };
    window.fgBridge.call('luna://com.webos.applicationManager/getForegroundAppInfo', '{"subscribe":true}');
  }
  // The TV may close this app while an input is on, so also trust the input it remembers.
  function lastInput() {
    call('luna://com.webos.settingsservice/getSystemSettings', { category: 'general', keys: ['physicalLastInputApp'] }, function (r) {
      var h = /^com\.webos\.app\.hdmi([123])$/.exec((r.settings || {}).physicalLastInputApp || ''); if (!h) return;
      var id = 'HDMI_' + h[1], top = Object.keys(st.hd).sort(function (a, b) { return st.hd[b] - st.hd[a]; })[0];
      if (top !== id) { st.hd[id] = Date.now(); save(); sortInputs(); }
    });
  }
  function inputs() {
    lastInput();
    call('luna://com.webos.service.eim/getAllInputStatus', {}, function (r) {
      (r.devices || []).forEach(function (d) { var e = $(d.id); if (e) e.className = 'dot' + (d.connected ? ' on' : ''); });
    });
  }
  // Weather: only these city-level coordinates are sent to open-meteo.com.
  var CITY = CFG.cidade, WK = 'inicio.clima2', wxBusy = false;
  var SUN = '#ffc93c', GRAY = '#aeb4c4', BLUE = '#4db2ff';
  function cloudAt(y) { return '<path transform="translate(0,' + y + ')" fill="' + GRAY + '" d="M19 40h27a10 10 0 0 0 1.500-19.900A15 15 0 0 0 18.600 18 11 11 0 0 0 19 40z"/>'; }
  var P = {
    sun: '<circle cx="32" cy="32" r="12" fill="' + SUN + '"/><path stroke="' + SUN + '" d="M32 7v7M32 50v7M7 32h7M50 32h7M14.300 14.300l5 5M44.700 44.700l5 5M49.700 14.300l-5 5M19.300 44.700l-5 5"/>',
    moon: '<path fill="#f3e3a6" d="M47 38.500A18 18 0 0 1 25.500 17 18 18 0 1 0 47 38.500z"/>',
    cloud: cloudAt(6),
    psun: '<circle cx="42" cy="21" r="10" fill="' + SUN + '"/><path stroke="' + SUN + '" d="M42 3v4M60 21h-4M54.700 8.300l-2.800 2.800M29.300 8.300l2.800 2.800M54.700 33.700l-2.800-2.800"/>' + cloudAt(14),
    rain: cloudAt(-2) + '<path stroke="' + BLUE + '" d="M23 45l-3 8M33 45l-3 8M43 45l-3 8"/>',
    storm: cloudAt(-2) + '<path fill="' + SUN + '" d="M34 41l-9 12h7l-3 9 11-13h-7l4-8z"/>',
    fog: cloudAt(-4) + '<path stroke="' + GRAY + '" d="M14 44h36M20 52h26"/>'
  };
  function sky(c, day) {
    if (c === 0) return day ? 'sun' : 'moon';
    if (c === 1) return day ? 'psun' : 'moon';
    if (c === 2 || c === 3) return day ? 'psun' : 'cloud';
    if (c === 45 || c === 48) return 'fog';
    if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return 'rain';
    return c >= 95 ? 'storm' : 'cloud';
  }
  // Background follows the weather outside. Only the visible picture is kept in memory once the fade ends.
  var scene = '', layer = 1;
  function paint(w) {
    var h = new Date().getHours(), s = h >= 6 && h < 18 ? 'sol' : 'noite';
    if (w && Date.now() - w.at < 3 * 36e5) {
      var k = sky(w.code, w.day), wet = k === 'rain' || k === 'storm';
      s = w.day ? (wet ? 'chuva' : w.code < 1 ? 'sol' : w.code < 3 ? 'solnuvem' : 'nublado') : (wet ? 'noitechuva' : w.code < 2 ? 'noite' : 'noitenublada');
    }
    if (s === scene) return; scene = s; layer ^= 1;
    var a = $('bg' + layer), b = $('bg' + (layer ^ 1));
    a.onload = function () { if (scene !== s) return; a.classList.add('on'); b.classList.remove('on'); setTimeout(function () { if (scene === s) b.removeAttribute('src'); }, 1500); };
    a.src = 'icons/fundo-' + s + '.jpg';
  }
  window.__paint = paint;
  function drawWx(w) {
    paint(w);
    if (!w || Date.now() - w.at > 3 * 36e5) { $('wx').className = ''; return; }
    var s = sky(w.code, w.day);
    $('wxi').innerHTML = '<svg viewBox="0 0 64 64" fill="none" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">' + P[s] + '</svg>';
    $('wxt').textContent = Math.round(w.t) + '°';
    $('wx').className = 'on';
  }
  function weather() {
    if (!CITY) return drawWx(null);
    var w = null; try { w = JSON.parse(localStorage.getItem(WK)); } catch (e) {}
    drawWx(w); if (wxBusy || (w && Date.now() - w.at < 20 * 6e4)) return; wxBusy = true;
    fetch('https://api.open-meteo.com/v1/forecast?latitude=' + CITY.lat + '&longitude=' + CITY.lon + '&current=temperature_2m,weather_code,is_day')
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) {
        var n = { at: Date.now(), t: j.current.temperature_2m, code: j.current.weather_code, day: j.current.is_day };
        localStorage.setItem(WK, JSON.stringify(n)); drawWx(n);
      }).catch(function () {}).then(function () { wxBusy = false; });
  }
  // One box as wide as the widest possible time. Time and date are both centred in it, so the date never moves as digits change.
  function box() {
    var e = $('clock'), s = e.textContent, w = 0; e.style.width = 'auto';
    for (var i = 0; i < 10; i++) { e.textContent = '' + i + i + ':' + i + i; w = Math.max(w, e.offsetWidth); }
    e.textContent = s; e.style.width = w + 'px'; $('date').style.width = w + 8 + 'px';
  }
  function clock() {
    var n = new Date(), p = function (v) { return (v < 10 ? '0' : '') + v; };
    $('clock').textContent = p(n.getHours()) + ':' + p(n.getMinutes());
    $('date').textContent = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'][n.getDay()] + ', ' + n.getDate() + ' de ' +
      ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'][n.getMonth()];
  }
  box();
  function tick() { clock(); setTimeout(tick, 60050 - Date.now() % 60000); }

  [['Início', function () { show('home'); }], ['Adicionar apps', function () { show('add'); }], ['Loja', launch(STORE)]].forEach(function (d) {
    var e = div('n', d[0]); $('nav').appendChild(e); item(e, d[1], R.home[0]);
  });
  var g = div('n'); g.id = 'gear'; g.innerHTML = GEAR; g.setAttribute('aria-label', 'Configurações'); $('nav').appendChild(g); item(g, launch('com.palm.app.settings'), R.home[0]);
  HD.forEach(function (d) { var e = div('i'), o = div('dot'); o.id = d[2]; e.appendChild(o); e.appendChild(document.createTextNode(d[1])); $('inputs').appendChild(e); item(e, launch(d[0]), R.home[2]).hd = d[2]; });
  sortInputs(); watchInputs();
  R.home[0][0].el.classList.add('sel');
  document.addEventListener('keydown', function (e) {
    if (e.keyCode === 13) {
      e.preventDefault(); if (held) return; held = true;
      if (mv) drop(true); else if (isApp(cur)) { press(); tap = true; } else if (cur) cur.act(cur);
      return;
    }
    if (mv) { e.preventDefault(); if (e.keyCode === 37) shift(-1); else if (e.keyCode === 39) shift(1); else if (e.keyCode === 40) toss(); else if (e.keyCode === 461) drop(false); return; }
    if (tap) { tap = false; unpress(); }
    switch (e.keyCode) {
      case 37: move(-1, 0); break; case 39: move(1, 0); break; case 38: move(0, -1); break; case 40: move(0, 1); break;
      case 461: if (view !== 'home') show('home'); break; default: return;
    }
    e.preventDefault();
  });
  document.addEventListener('keyup', function (e) {
    if (e.keyCode !== 13) return; e.preventDefault(); held = false; var go = tap && !longed; tap = false; unpress();
    if (go && cur) cur.act(cur);
  });
  document.addEventListener('mouseup', function () { clearTimeout(timer); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) { held = tap = false; unpress(); drop(false); } else { clock(); inputs(); apps(); syncLast(); weather(); } });
  weather(); setInterval(function () { if (!document.hidden) weather(); }, 5 * 6e4);
  tick(); inputs(); apps(); setInterval(function () { if (!document.hidden) apps(); }, 30000);
})();
