// All the browser code of the site. It is placed inline at the end of every page (see RootShell.tsx),
// so a page works from a single HTML file: no framework is downloaded or started in the browser.
// Plain JavaScript on purpose: this file is not compiled, only minified by scripts/finish-build.mjs.
(function () {
  "use strict";
  var doc = document;

  // ---- Sections fade in when scrolled into view -------------------------------------------------
  var revealItems = doc.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var revealWatch = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          revealWatch.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (el) { revealWatch.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add("in"); });
  }

  var root = doc.documentElement;

  // ---- Orbit header: the comet flies along the orbit with the scroll and reaches a planet when its section comes up.
  // The page moves the arc like a finger: down, and it straightens into a line at the top; up, and it bends back. The logo's moons speed up with the page. --------
  var hdr = doc.querySelector("[data-orbit]");
  if (hdr) (function () {
    var links = [].slice.call(hdr.querySelectorAll("[data-sec]")).map(function (a) {
      return { a: a, t: parseFloat(a.style.getPropertyValue("--t")), s: a.getAttribute("href").charAt(0) === "#" ? doc.getElementById(a.getAttribute("data-sec")) : null };
    });
    var home = links.some(function (l) { return l.s; });
    var pos = 0.02, last = window.scrollY, run = false, speed = 0, active = null, fold = 0, goal = 0, idle = 0;
    function bend(f) {
      fold = f;
      hdr.style.setProperty("--f", f.toFixed(3));
      hdr.classList.toggle("fold", f > 0.55);
    }
    var moons = [].slice.call(hdr.querySelectorAll(".moon"));
    function aim() {
      var y = window.scrollY, max = Math.max(1, doc.documentElement.scrollHeight - window.innerHeight), now = null, from = [0, 0.02], to = [max, 0.98];
      if (!home) return [0.02 + 0.96 * Math.min(1, y / max), null];
      for (var i = 0; i < links.length; i++) {
        if (!links[i].s) continue;
        var top = Math.min(max, links[i].s.getBoundingClientRect().top + y - 110);
        if (y >= top - 2) { now = links[i]; from = [top, links[i].t]; } else { to = [top, links[i].t]; break; }
      }
      return [from[1] + (to[1] - from[1]) * Math.min(1, Math.max(0, (y - from[0]) / Math.max(1, to[0] - from[0]))), now];
    }
    function frame() {
      var g = aim(), d = g[0] - pos, still = root.hasAttribute("data-a11y-still") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      pos = still || Math.abs(d) < 0.0006 ? g[0] : pos + d * 0.16;
      root.style.setProperty("--p", pos.toFixed(4));
      if (g[1] !== active) {
        if (active) { active.a.classList.remove("on"); active.a.removeAttribute("aria-current"); }
        active = g[1];
        if (active) { active.a.classList.add("on"); active.a.setAttribute("aria-current", "true"); }
      }
      if (fold !== goal) bend(still || Math.abs(goal - fold) < 0.004 ? goal : fold + (goal - fold) * 0.2);
      speed *= 0.93;
      moons.forEach(function (m) { if (m.getAnimations) m.getAnimations().forEach(function (x) { x.playbackRate = 1 + Math.min(9, speed); }); });
      if (pos !== g[0] || fold !== goal || speed > 0.02) requestAnimationFrame(frame); else run = false;
    }
    function wake() { if (!run) { run = true; requestAnimationFrame(frame); } }
    window.addEventListener("scroll", function () {
      var y = window.scrollY, d = y - last;
      speed = Math.min(9, speed + Math.abs(d) * 0.04);
      hdr.classList.toggle("over", y > 24);
      goal = y < 12 ? 0 : Math.min(1, Math.max(0, goal + d / 130));
      clearTimeout(idle); // the finger is gone: finish the move to the nearer end
      idle = setTimeout(function () { goal = goal > 0.4 && window.scrollY > 60 ? 1 : 0; wake(); }, 140);
      last = y; wake();
    }, { passive: true });
    hdr.classList.toggle("over", last > 24); // a page opened in the middle
    hdr.addEventListener("focusin", function (e) { if (e.target.matches(":focus-visible") && !e.target.hasAttribute("data-top")) { goal = 0; wake(); } }); // keyboard: show everything
    var up = hdr.querySelector("[data-top]"); // the small arrow of the folded arc: back to the top of the page
    if (up) up.addEventListener("click", function (e) {
      e.preventDefault();
      var still = root.hasAttribute("data-a11y-still") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
    });
    if (last > 120) { goal = 1; bend(1); }
    window.addEventListener("resize", wake);
    window.addEventListener("load", wake);
    wake();
  })();

  // ---- Glow that follows the mouse on app cards (devices with a mouse only) -----------------------
  if (window.matchMedia("(hover: hover)").matches) {
    doc.querySelectorAll(".app").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
        card.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
      });
    });
  }

  // ---- Language menu: remember the choice and open the same page in that language ----------------
  doc.querySelectorAll("select[data-lang-path]").forEach(function (select) {
    select.addEventListener("change", function () {
      var lang = select.value;
      try { localStorage.setItem("mx-lang", lang); } catch (e) { /* storage can be blocked */ }
      var path = select.getAttribute("data-lang-path");
      location.assign((select.getAttribute("data-base") || "") + (lang === "en" ? path : "/" + lang + path) + location.hash);
    });
  });

  // ---- Accessibility settings (the tab at the edge of the screen) --------------------------------
  // Each setting is an attribute on <html>; globals.css gives it its look. The settings are kept in
  // this browser only and are put back before the first paint by the small script in <head>.
  var onMotionSetting = null; // set by the hero animation below
  function a11yState() {
    try { return JSON.parse(localStorage.getItem("mx-a11y") || "{}"); } catch (e) { return {}; }
  }
  function a11yApply(state) {
    doc.querySelectorAll("[data-a11y]").forEach(function (b) {
      var name = b.getAttribute("data-a11y");
      var value = state[name] || 0;
      if (value) root.setAttribute("data-a11y-" + name, value); else root.removeAttribute("data-a11y-" + name);
      b.setAttribute("aria-pressed", value ? "true" : "false");
      b.setAttribute("data-level", value);
    });
    // Site colour: one of the themes in globals.css; "graphite" is the default and is not stored.
    var theme = state.theme || "";
    if (theme) root.setAttribute("data-a11y-theme", theme); else root.removeAttribute("data-a11y-theme");
    doc.querySelectorAll("[data-theme]").forEach(function (b) {
      var on = b.getAttribute("data-theme") === (theme || "graphite");
      b.setAttribute("aria-pressed", on ? "true" : "false");
      if (on) doc.querySelectorAll("[data-theme-name]").forEach(function (n) { n.textContent = b.getAttribute("aria-label"); });
    });
    var bar = doc.querySelector('meta[name="theme-color"]');
    if (bar) bar.setAttribute("content", getComputedStyle(root).getPropertyValue("--bg").trim() || "#222429");
    try { localStorage.setItem("mx-a11y", JSON.stringify(state)); } catch (e) { /* storage can be blocked */ }
    if (onMotionSetting) onMotionSetting();
  }
  doc.querySelectorAll("[data-a11y]").forEach(function (b) {
    b.addEventListener("click", function () {
      var state = a11yState();
      var name = b.getAttribute("data-a11y");
      var steps = +b.getAttribute("data-steps") || 1; // "larger text" has two sizes, the rest are on/off
      state[name] = ((state[name] || 0) + 1) % (steps + 1);
      a11yApply(state);
    });
  });
  doc.querySelectorAll("[data-theme]").forEach(function (b) {
    b.addEventListener("click", function () {
      var state = a11yState();
      var theme = b.getAttribute("data-theme");
      if (theme === "graphite") delete state.theme; else state.theme = theme;
      a11yApply(state);
    });
  });
  var a11yReset = doc.querySelector("[data-a11y-reset]");
  if (a11yReset) a11yReset.addEventListener("click", function () { a11yApply({}); });
  if (doc.querySelector("[data-a11y]")) a11yApply(a11yState());

  // ---- Small storage note: shown only once. It counts as seen as soon as it appears, so a visitor who
  // scrolls past it without pressing the button does not get it again on the next visit (owner, 18.12).
  var note = doc.getElementById("note");
  if (note) {
    var seen = true;
    try { seen = !!localStorage.getItem("mx-note"); } catch (e) { /* no storage: do not nag on every page */ }
    if (!seen) setTimeout(function () {
      note.hidden = false;
      try { localStorage.setItem("mx-note", "1"); } catch (e) { /* storage can be blocked */ }
      // Owner, 19.12: nobody should have to press anything. Safari's private tabs forget everything, so there the
      // note would come back in every new tab; it therefore leaves by itself after 8 s or once the visitor scrolls.
      var y0 = window.scrollY, done = false;
      function away() {
        if (done) return; done = true;
        window.removeEventListener("scroll", onScroll);
        note.classList.add("leaving");
        setTimeout(function () { note.hidden = true; }, 400);
      }
      function onScroll() { if (Math.abs(window.scrollY - y0) > 120) away(); }
      window.addEventListener("scroll", onScroll, { passive: true });
      setTimeout(away, 8000);
    }, 1500);
    note.querySelector("[data-note-ok]").addEventListener("click", function () {
      note.hidden = true;
      try { localStorage.setItem("mx-note", "1"); } catch (e) { /* storage can be blocked */ }
    });
  }

  // ---- Back to the very point of the home page (owner, 24.12.2026) ------------------------------------
  // The home page notes how far the visitor has scrolled when they leave it. Links back home (data-home: the brand,
  // the back tab) return there instead of to the top; the back tab simply goes back when the visitor came from that page.
  (function () {
    var KEY = "mx-y:";
    function put(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* storage can be blocked */ } }
    function get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
    function drop(k) { try { sessionStorage.removeItem(k); } catch (e) { /* ignore */ } }
    if (doc.querySelector("header.is-home")) {
      var path = location.pathname;
      var note = function () { put(KEY + path, String(Math.round(window.scrollY))); };
      window.addEventListener("pagehide", note);
      doc.addEventListener("visibilitychange", function () { if (doc.hidden) note(); });
      doc.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("a[href]")) note(); }, true);
      if (get("mx-go") === path) {
        drop("mx-go");
        var y = parseInt(get(KEY + path), 10) || 0;
        var go = function () { if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, left: 0, behavior: "instant" }); };
        go();
        requestAnimationFrame(go);
        window.addEventListener("load", go, { once: true });
      }
      return;
    }
    doc.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[data-home],a[data-back]");
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var to = new URL(a.href, location.href), from = null;
      try { from = doc.referrer ? new URL(doc.referrer) : null; } catch (x) { from = null; }
      if (a.hasAttribute("data-back") && from && from.origin === location.origin && from.pathname === to.pathname && history.length > 1) {
        e.preventDefault();
        history.back(); // the browser itself puts the page back as it was
        return;
      }
      if (a.hasAttribute("data-home") && get(KEY + to.pathname) !== null) {
        e.preventDefault();
        put("mx-go", to.pathname);
        location.assign(to.pathname);
      }
    });
  })();

  // ---- The skin of the site: a barely visible living universe far behind everything (owner, 24.12.2026) ----
  // A short dim loop filmed from the 3D ecosystem (public/bg/universe.mp4, no text). It is added only after the page has loaded
  // and rested, so it costs the first screen nothing; not on light themes, with motion switched off, or on a saving connection.
  (function () {
    var v = null, quiet = window.matchMedia("(prefers-reduced-motion: reduce)");
    function fits() {
      var th = root.getAttribute("data-a11y-theme");
      return !(th === "mist" || th === "sand" || th === "white") && !root.hasAttribute("data-a11y-still") && !root.hasAttribute("data-a11y-contrast") &&
        !quiet.matches && !doc.hidden && !root.classList.contains("cab-lock");
    }
    function sync() {
      if (!fits()) { if (v && !v.paused) v.pause(); return; }
      if (!v) {
        var c = navigator.connection;
        if (c && (c.saveData || /2g/.test(c.effectiveType || ""))) return;
        v = doc.createElement("video");
        v.className = "skin";
        v.muted = true; v.loop = true; v.playsInline = true;
        v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true"); v.setAttribute("tabindex", "-1");
        v.setAttribute("disablepictureinpicture", ""); v.setAttribute("disableremoteplayback", "");
        v.preload = "auto";
        v.poster = "/bg/universe.jpg";
        v.src = "/bg/universe.mp4";
        doc.body.insertBefore(v, doc.body.firstChild);
        requestAnimationFrame(function () { requestAnimationFrame(function () { v.classList.add("on"); }); });
      }
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* the phone saves power: the still picture stays */ });
    }
    function later() { setTimeout(sync, 1400); }
    if (doc.readyState === "complete") later(); else window.addEventListener("load", later);
    doc.addEventListener("visibilitychange", function () { if (v) sync(); });
    if ("MutationObserver" in window) new MutationObserver(function () { if (v) sync(); }).observe(root, { attributes: true, attributeFilter: ["data-a11y-theme", "data-a11y-still", "data-a11y-contrast", "class"] });
  })();

  // ---- The 3D platform: a full-screen game ----------------------------------------------------------
  // Every plate with data-cab (the black hole of the first screen and the one lower on the page) opens the live 3D page over the
  // whole screen at once, on a phone and on a computer: the browser's own full screen where it has one, otherwise a layer over
  // the page (iPhone). Only the picture is there; the small cross inside it, Back or Esc close it. The press also starts the sound
  // (an iPhone plays sound only from a press on the page itself). Closed, it stops drawing and playing; opened again, it goes on
  // from where it was. The page stays light: nothing loads before the press.
  (function () {
    var links = doc.querySelectorAll("[data-cab]");
    if (!links.length) return;
    var layer = null, frame = null, on = false, fs = false, from = null;
    function tell(m) { if (frame && frame.contentWindow) frame.contentWindow.postMessage(m, location.origin); }
    function fsEl() { return doc.fullscreenElement || doc.webkitFullscreenElement; }
    // The press pulls the visitor in (owner, 24.12.2026 18:21): a black ball grows out of the black hole (or out of the plate that was
    // pressed) until it covers the screen, and the universe opens out of that darkness. Half a second, one timer straight from the press,
    // so the browser still lets the page take the whole screen. With "no animation" the universe opens at once.
    var ball = null, diving = false;
    function dive(a, done) {
      var r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      var d0 = a.classList.contains("hole") ? r.width * 0.29 : 16;
      var far = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      if (!ball) { ball = doc.createElement("i"); ball.className = "dive"; ball.setAttribute("aria-hidden", "true"); doc.body.appendChild(ball); }
      diving = true;
      ball.style.cssText = "display:block;left:" + x.toFixed(1) + "px;top:" + y.toFixed(1) + "px;opacity:1;transition:none;transform:scale(" + (d0 / 100).toFixed(3) + ")";
      void ball.offsetWidth;
      ball.style.transition = "transform .52s cubic-bezier(.6,0,.9,.4)";
      ball.style.transform = "scale(" + ((far * 2.2) / 100).toFixed(2) + ")";
      setTimeout(function () {
        done();
        ball.style.transition = "opacity .45s ease .15s";
        ball.style.opacity = "0";
        setTimeout(function () { ball.style.display = "none"; diving = false; }, 650);
      }, 540);
    }
    function open(e) {
      e.preventDefault();
      if (on || diving) return;
      from = e.currentTarget;
      try {
        var X = window.AudioContext || window.webkitAudioContext;
        if (X && !window.__mxAudio) window.__mxAudio = new X();
        if (window.__mxAudio && window.__mxAudio.resume) window.__mxAudio.resume();
      } catch (x) { /* no sound, the picture still works */ }
      if (stillMotion()) show(); else dive(from, show);
    }
    function show() {
      if (!layer) {
        var src = from.getAttribute("href");
        layer = doc.createElement("div");
        layer.className = "cab-game";
        layer.style.backgroundImage = "url(" + src.split("?")[0] + "poster.webp)";
        frame = doc.createElement("iframe");
        frame.src = src.replace("#show", "") + "&embed=1";
        frame.title = (from.textContent || "").trim() || "Multiodix 3D";
        frame.setAttribute("allow", "fullscreen; autoplay");
        frame.addEventListener("load", function () { frame.classList.add("on"); });
        layer.appendChild(frame);
        doc.body.appendChild(layer);
      } else tell("mx:vis:1");
      on = true;
      layer.classList.add("on");
      root.classList.add("cab-lock");
      var rq = layer.requestFullscreen || layer.webkitRequestFullscreen;
      if (rq) { try { var p = rq.call(layer); if (p && p.catch) p.catch(function () {}); } catch (x) { /* stays a layer over the page */ } }
      try { history.pushState({ mxCab: 1 }, ""); } catch (x) { /* Back then leaves the page as before */ }
      try { frame.focus(); } catch (x) { /* keys still reach the page */ }
    }
    function close(byBack) {
      if (!on) return;
      on = false;
      fs = false;
      tell("mx:vis:0");
      layer.classList.remove("on");
      root.classList.remove("cab-lock");
      if (fsEl()) { try { (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc); } catch (x) { /* already out */ } }
      if (!byBack && history.state && history.state.mxCab) history.back();
      if (from && from.focus) from.focus({ preventScroll: true });
    }
    links.forEach(function (a) { a.addEventListener("click", open); });
    window.addEventListener("message", function (e) {
      if (frame && e.source === frame.contentWindow && e.origin === location.origin && e.data === "mx:close") close();
    });
    window.addEventListener("popstate", function () { close(true); });
    ["fullscreenchange", "webkitfullscreenchange"].forEach(function (ev) {
      doc.addEventListener(ev, function () { if (fsEl() === layer) fs = true; else if (fs) close(); }); // Esc or the system gesture left the full screen
    });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && on && !fsEl()) close(); });
  })();

  // ---- Carousels (landings, bots): endless in both directions, arrows at the sides -----------------
  // The tiles are copied twice on each side. When a swipe settles inside the copies, the strip jumps by
  // exactly one full set, which looks the same, so the visitor never reaches an end. Copies are hidden
  // from screen readers and the keyboard; the original tiles stay in the middle.
  var COPIES = 2;
  function stillMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches || root.hasAttribute("data-a11y-still");
  }

// Adapted from aodess/worldtalk public/welcome.js, globe(canvas).
// Source ref: 95fa56b4bb7f54976e43659371422e291cf11659.
// Original Fibonacci point cloud, land patches, tilt, surface and halo.
// The caller owns animation, visibility, motion preferences and resize events.
function createTechGlobe(canvas, scene) {
  var noop = function () {};
  var g = canvas && canvas.getContext("2d");
  if (!g) return { resize: noop, draw: noop };

  var LAND = [
    [48, -100, 22, 32], [20, -100, 10, 12], [72, -40, 8, 14],
    [-10, -60, 16, 14], [-35, -65, 14, 8], [52, 15, 12, 22],
    [8, 20, 20, 22], [-18, 25, 14, 12], [50, 90, 20, 50],
    [25, 80, 12, 14], [30, 110, 14, 18], [15, 102, 10, 8],
    [24, 45, 9, 10], [-25, 134, 10, 16]
  ];
  function isLand(lat, lon) {
    if (lat < -72) return true;
    for (var j = 0; j < LAND.length; j++) {
      var p = LAND[j], d = lon - p[1];
      if (d > 180) d -= 360;
      if (d < -180) d += 360;
      var a = (lat - p[0]) / p[2], b = d / p[3];
      if (a * a + b * b <= 1) return true;
    }
    return false;
  }

  var pts = [], count = 1500;
  for (var i = 0; i < count; i++) {
    var py = 1 - (2 * (i + 0.5)) / count;
    var rr = Math.sqrt(1 - py * py);
    var angle = i * 2.399963229728653;
    var lat = Math.asin(py) * 57.2958;
    var lon = ((angle * 57.2958) % 360) - 180;
    pts.push([Math.cos(angle) * rr, py, Math.sin(angle) * rr, isLand(lat, lon)]);
  }

  var w = 0, h = 0, R = 0, cx = 0, cy = 0, dotScale = 1;
  var surface = null, halo = null, landColor = "#c6f2dc";
  var tiltCos = Math.cos(0.38), tiltSin = Math.sin(0.38);
  var tau = Math.PI * 2, LEVELS = 6, buckets = [];
  for (var n = 0; n < 2 * LEVELS; n++) buckets.push([]);

  function resize() {
    var bounds = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(0, bounds.width);
    h = Math.max(0, bounds.height);
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = Math.min(w, h) * 0.42;
    cx = w / 2;
    cy = h / 2;
    surface = halo = null;
    if (!R) return;

    var style = getComputedStyle(scene);
    function color(name, fallback) {
      return style.getPropertyValue(name).trim() || fallback;
    }
    landColor = color("--planet-land", "#c6f2dc");
    surface = g.createRadialGradient(cx - R * 0.28, cy - R * 0.38, 0, cx, cy, R);
    surface.addColorStop(0, color("--planet-hi", "#27333b"));
    surface.addColorStop(0.78, color("--planet-mid", "#192229"));
    surface.addColorStop(1, color("--planet-lo", "#141b22"));
    halo = g.createRadialGradient(cx, cy, R * 0.55, cx, cy, R * 1.28);
    halo.addColorStop(0, "rgba(0,0,0,0)");
    halo.addColorStop(0.72, landColor);
    halo.addColorStop(1, "rgba(0,0,0,0)");
    dotScale = Math.max(0.55, Math.min(1, R / 135));
  }

  function draw(rotation) {
    if (!surface || !halo || !R) return;
    var c = Math.cos(rotation), s = Math.sin(rotation);
    g.clearRect(0, 0, w, h);
    g.globalAlpha = 0.11;
    g.fillStyle = halo;
    g.beginPath();
    g.arc(cx, cy, R * 1.3, 0, tau);
    g.fill();
    g.globalAlpha = 1;
    g.fillStyle = surface;
    g.beginPath();
    g.arc(cx, cy, R, 0, tau);
    g.fill();
    g.fillStyle = landColor;

    // Dots of the same kind and depth go into one path: a dozen fills per frame instead of a thousand.
    for (var b = 0; b < 2 * LEVELS; b++) buckets[b].length = 0;
    for (var k = 0; k < pts.length; k++) {
      var p = pts[k];
      var Z = -p[0] * s + p[2] * c;
      var depthZ = p[1] * tiltSin + Z * tiltCos;
      if (depthZ < -0.15) continue;
      var level = Math.min(LEVELS - 1, Math.floor((depthZ + 0.15) / 1.15 * LEVELS));
      buckets[level + (p[3] ? LEVELS : 0)].push(cx + (p[0] * c + p[2] * s) * R, cy - (p[1] * tiltCos - Z * tiltSin) * R);
    }
    for (b = 0; b < 2 * LEVELS; b++) {
      var land = b >= LEVELS, depth = (b % LEVELS + 0.5) / LEVELS, dots = buckets[b];
      var dotRadius = (land ? 1.5 : 0.9) * (0.6 + 0.5 * depth) * dotScale;
      g.globalAlpha = (land ? 0.95 : 0.2) * (0.25 + 0.75 * depth);
      g.beginPath();
      for (k = 0; k < dots.length; k += 2) {
        g.moveTo(dots[k] + dotRadius, dots[k + 1]);
        g.arc(dots[k], dots[k + 1], dotRadius, 0, tau);
      }
      g.fill();
    }
    g.globalAlpha = 1;
  }

  resize();
  return { resize: resize, draw: draw };
}

  // ---- Technology orbit: three rings of brand plates around the planet --------------------
  // Owner, 22.12: a finger turns the whole system at once and it never stops; after a swipe it goes on in the
  // same direction. A pressed plate (or one under the mouse) grows and shrinks back when released.
  doc.querySelectorAll("[data-tech-orbit]").forEach(function (scene) {
    var items = Array.prototype.slice.call(scene.querySelector("[data-tech-list]").children);
    var status = scene.querySelector("[data-tech-status]");
    var globe = createTechGlobe(scene.querySelector("[data-tech-globe]"), scene);
    var paths = Array.prototype.slice.call(scene.querySelectorAll(".tech-ring"));
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    var TAU = Math.PI * 2, SPEED = 0.0003, COUNT = paths.length / 2;
    var capacity = 4, rotation = 0.6, pitch = 0, drawnPitch = null;
    var width = 0, height = 0, radiusX = 100, radiusY = 30, rowGap = 100;
    var raf = 0, last = 0, lastGlobe = 0, ignoreClickUntil = 0;
    var velocity = SPEED, dir = 1, flow = 1, held = null, holdUntil = 0;
    var visible = false, keyboardFocus = false, pointerInput = false, paused = false, pointer = null;
    var GROWN = 1.75, roll = -0.1, cr = Math.cos(roll), sr = Math.sin(roll);
    var rings = [];
    for (var r = 0; r < COUNT; r++) {
      rings.push({
        items: items.filter(function (_, i) { return i % COUNT === r; }),
        cursor: (r % 2 ? 0 : 0.5) - 2, target: null, pace: [1, 0.86, 1.12][r % 3]
      });
    }

    function mod(n, length) { return ((n % length) + length) % length; }
    function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
    function clock() { return performance.now(); }
    function limited() { return reduced.matches || root.hasAttribute("data-a11y-still"); }
    function stop() { rings.forEach(function (ring) { ring.target = null; }); velocity = SPEED * dir; }
    function position(angle, row) {
      var z = Math.sin(angle), k = 0.94 + 0.06 * z;
      var x = radiusX * Math.cos(angle) * k, y = radiusY * (1 + pitch * 0.75) * z * k;
      return { x: x * cr - y * sr, y: x * sr + y * cr + (row - (COUNT - 1) / 2) * rowGap * (1 - Math.abs(pitch) * 0.12), z: z };
    }
    function move(ring, delta) {
      ring.cursor += delta;
      rotation += delta * TAU / capacity / COUNT;
    }
    function frontItem(ring) { return ring.items[mod(Math.round(ring.cursor + capacity / 2), ring.items.length)]; }
    function announce() {
      status.textContent = rings.map(function (ring) {
        var front = frontItem(ring).firstElementChild;
        return front.getAttribute("data-tech-name") + ". " + front.getAttribute("data-tech-description");
      }).join(" · ");
    }
    function drawRings() {
      if (drawnPitch === pitch) return;
      drawnPitch = pitch;
      paths.forEach(function (svg) {
        var row = Number(svg.getAttribute("data-tech-ring")), start = svg.classList.contains("tech-ring-front") ? 0 : -Math.PI, d = "";
        for (var i = 0; i <= 48; i++) {
          var p = position(start + Math.PI * i / 48, row);
          d += (i ? "L" : "M") + (width / 2 + p.x).toFixed(1) + " " + (height / 2 + p.y).toFixed(1);
        }
        svg.firstElementChild.setAttribute("d", d);
      });
    }
    function render(forceGlobe, now) {
      rings.forEach(function (ring, row) {
        var first = Math.floor(ring.cursor), shown = [];
        for (var j = 0; j <= capacity; j++) {
          var virtual = first + j, progress = virtual - ring.cursor;
          if (progress < 0 || progress > capacity) continue;
          var item = ring.items[mod(virtual, ring.items.length)];
          var p = position(-Math.PI / 2 + progress * TAU / capacity, row);
          // A plate is replaced by the next one only at the far point of the ring; all the others are fully opaque.
          var fade = clamp((Math.min(progress, capacity - progress) - 0.02) / 0.22, 0, 1), g = item._grow || 0;
          shown.push(item);
          item._orbit = { row: row, virtual: virtual };
          // A grown plate comes forward and towards the middle, so it always fits into the scene.
          var x = p.x * (1 - 0.3 * g), y = p.y * (1 - 0.3 * g), size = 0.84 + 0.16 * p.z;
          item.style.transform = "translate(-50%,-50%) translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0) scale(" + (size + (GROWN - size) * g).toFixed(4) + ")";
          item.style.opacity = Math.max(fade, g).toFixed(3);
          // 10–40: behind the planet and the lines; 60–99: in front of both, so a line never crosses a plate.
          item.style.zIndex = String(g > 0.02 ? 120 : p.z < -0.3 ? Math.round(40 + p.z * 30) : Math.round(75 + p.z * 24));
          item.style.pointerEvents = fade < 0.3 ? "none" : "auto";
          item.setAttribute("aria-hidden", fade < 0.1 ? "true" : "false");
          item.toggleAttribute("data-front", p.z > 0.86);
          item.hidden = false;
        }
        ring.items.forEach(function (item) { if (shown.indexOf(item) < 0 && !item.hidden) item.hidden = true; });
      });
      drawRings();
      if (forceGlobe || now - lastGlobe >= 32) { globe.draw(rotation); lastGlobe = now; }
    }
    function growing() { return held !== null || items.some(function (item) { return item._grow; }); }
    function busy() { return Math.abs(pitch) > 0.002 || growing() || rings.some(function (ring) { return ring.target !== null; }); }
    function idle() { return !limited() && !paused && !keyboardFocus; }
    function canRun() { return visible && !doc.hidden && (busy() || idle()); }
    function update() {
      if (canRun()) {
        if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
      } else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }
    function frame(now) {
      raf = 0;
      if (!canRun()) return;
      if (!last) last = now - 16;
      // Do not double the work on 120 Hz phones. The planet itself is drawn at ~30 fps.
      if (now - last < 12) { raf = requestAnimationFrame(frame); return; }
      var dt = Math.min(40, now - last), dragging = pointer && pointer.locked;
      last = now;
      if (held && !pointer && held._mouse !== true && clock() > holdUntil) held = null;
      items.forEach(function (item) {
        var want = item === held ? 1 : 0, g = item._grow || 0;
        if (g === want) return;
        g += (want - g) * (limited() ? 1 : 1 - Math.exp(-dt / 95));
        item._grow = Math.abs(want - g) < 0.004 ? want : g;
      });
      flow += ((held ? 0 : 1) - flow) * (1 - Math.exp(-dt / 140));
      if (!dragging) {
        // A swipe slows down to the usual pace instead of stopping.
        velocity = SPEED * dir + (velocity - SPEED * dir) * Math.exp(-dt / 700);
        rings.forEach(function (ring) {
          if (ring.target !== null) {
            var distance = ring.target - ring.cursor;
            if (limited() || Math.abs(distance) < 0.003) { move(ring, distance); ring.target = null; announce(); }
            else move(ring, distance * (1 - Math.exp(-dt / 120)));
          } else if (idle()) move(ring, velocity * ring.pace * flow * dt);
        });
        pitch = Math.abs(pitch) > 0.002 && !limited() ? pitch * Math.exp(-dt / 420) : 0;
      }
      render(false, now);
      raf = requestAnimationFrame(frame);
    }
    function go(ring, cursor) {
      if (limited()) { ring.target = null; move(ring, cursor - ring.cursor); render(true, clock()); announce(); }
      else ring.target = cursor;
      update();
    }
    function measure() {
      var rect = scene.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width; height = rect.height;
      var next = width < 300 ? 4 : width < 700 ? 5 : 7;
      if (next !== capacity) {
        rings.forEach(function (ring) { ring.cursor += (capacity - next) / 2; ring.target = null; });
        capacity = next;
      }
      var card = items.filter(function (item) { return !item.hidden; })[0];
      var cardWidth = card.offsetWidth, cardHeight = card.offsetHeight;
      radiusX = Math.max(50, (width - cardWidth) / 2 - 8);
      rowGap = cardHeight * 1.62;
      radiusY = Math.max(12, height / 2 - rowGap - cardHeight / 2 - radiusX * Math.abs(sr) * 0.35 - 6);
      paths.forEach(function (svg) { svg.setAttribute("viewBox", "0 0 " + width + " " + height); });
      drawnPitch = null;
      globe.resize();
      render(true, clock());
      scene.setAttribute("data-ready", "");
      update();
    }
    items.forEach(function (item) { item.style.left = item.style.top = "50%"; });
    scene.addEventListener("click", function (event) {
      if (clock() < ignoreClickUntil) { event.preventDefault(); return; }
      var button = event.target.closest("[data-tech-name]");
      if (!button || !button.parentElement._orbit) return;
      var at = button.parentElement._orbit;
      if (button._byMouse) go(rings[at.row], at.virtual - capacity / 2);
    });
    scene.addEventListener("keydown", function (event) {
      pointerInput = false; keyboardFocus = true; scene.classList.add("is-keys");
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        var step = event.key === "ArrowRight" ? 1 : -1;
        rings.forEach(function (ring) {
          var from = ring.target === null ? ring.cursor : ring.target;
          go(ring, Math.round(from + capacity / 2) + step - capacity / 2);
        });
      } else if (event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        paused = !paused; stop();
        keyboardFocus = paused; // an explicit resume may run while the region keeps the focus
        status.textContent = paused ? "Rotation paused." : "Rotation resumed.";
        update();
      }
    });
    scene.addEventListener("pointerdown", function (event) {
      if (pointer || event.isPrimary === false || event.button !== 0) return;
      pointerInput = true; keyboardFocus = false;
      scene.classList.remove("is-keys");
      rings.forEach(function (ring) { ring.target = null; });
      var card = event.target.closest(".techs li"), mouse = event.pointerType === "mouse";
      if (card) {
        card.firstElementChild._byMouse = mouse;
        if (!mouse) { held = card; held._mouse = false; holdUntil = clock() + 650; }
      }
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, lastTime: clock(), pitch: pitch, locked: false };
      update();
    }, { passive: true });
    scene.addEventListener("pointermove", function (event) {
      if (!pointer || event.pointerId !== pointer.id) return;
      var dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
      if (!pointer.locked) {
        // With a finger a vertical move belongs to the page scroll; with a mouse any direction turns the scene.
        if (event.pointerType !== "mouse" && Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx) * 1.3) { finishPointer(false); return; }
        if (Math.abs(dx) < 5 && (event.pointerType !== "mouse" || Math.abs(dy) < 5)) return;
        pointer.locked = true;
        held = null;
        scene.classList.add("is-dragging");
        try { scene.setPointerCapture(pointer.id); } catch (e) { finishPointer(false); return; }
      }
      if (event.cancelable) event.preventDefault();
      var now = clock(), dt = Math.max(8, now - pointer.lastTime);
      var delta = (event.clientX - pointer.lastX) / (radiusX * TAU / capacity);
      // The near side follows the finger: to the right = towards smaller angles.
      rings.forEach(function (ring) { move(ring, delta); });
      velocity = clamp(velocity * 0.3 + delta / dt * 0.7, -0.007, 0.007);
      if (delta) dir = delta < 0 ? -1 : 1;
      if (!limited()) pitch = clamp(pointer.pitch + dy / 130, -1, 1);
      pointer.lastX = event.clientX; pointer.lastTime = now;
      render(false, now);
    }, { passive: false });
    function finishPointer(inertia) {
      if (!pointer) return;
      var p = pointer;
      pointer = null;
      if (!inertia || !p.locked || limited() || clock() - p.lastTime > 100) velocity = SPEED * dir;
      scene.classList.remove("is-dragging");
      if (p.locked) ignoreClickUntil = clock() + 350;
      try { if (scene.hasPointerCapture(p.id)) scene.releasePointerCapture(p.id); } catch (e) { /* the browser released it */ }
      if (held && !held._mouse && (p.locked || !inertia)) held = null; // a quick tap still shows the plate for a moment
      update();
    }
    scene.addEventListener("pointerup", function (event) { if (pointer && event.pointerId === pointer.id) finishPointer(true); });
    scene.addEventListener("pointercancel", function (event) { if (pointer && event.pointerId === pointer.id) finishPointer(false); });
    // A touched plate holds the pointer first; when the scene takes it over, the plate's own "lost" event is not the end of the drag.
    scene.addEventListener("lostpointercapture", function (event) { if (event.target === scene && pointer && event.pointerId === pointer.id) finishPointer(false); });
    scene.addEventListener("pointerleave", function () { if (pointer && !pointer.locked) finishPointer(false); });
    scene.addEventListener("contextmenu", function (event) { if (held) event.preventDefault(); });
    // With a mouse the plate under the cursor grows by itself.
    scene.addEventListener("pointerover", function (event) {
      if (event.pointerType !== "mouse" || pointer) return;
      held = event.target.closest(".techs li");
      if (held) held._mouse = true;
      update();
    });
    scene.addEventListener("pointerleave", function (event) { if (event.pointerType === "mouse") { held = null; update(); } });
    scene.addEventListener("focusin", function () { if (!pointerInput) { keyboardFocus = true; scene.classList.add("is-keys"); stop(); update(); } });
    scene.addEventListener("focusout", function () {
      setTimeout(function () { if (!scene.contains(doc.activeElement)) { keyboardFocus = false; pointerInput = false; scene.classList.remove("is-keys"); update(); } }, 0);
    });
    doc.addEventListener("visibilitychange", function () { if (doc.hidden) { finishPointer(false); held = null; } update(); });
    window.addEventListener("blur", function () { finishPointer(false); held = null; update(); });
    function motionSetting() {
      if (limited()) { stop(); pitch = 0; }
      globe.resize(); render(true, clock()); update();
    }
    if (reduced.addEventListener) reduced.addEventListener("change", motionSetting);
    else if (reduced.addListener) reduced.addListener(motionSetting);
    if ("MutationObserver" in window) new MutationObserver(motionSetting).observe(root, { attributes: true, attributeFilter: ["data-a11y-still", "data-a11y-theme", "data-a11y-contrast"] });
    if ("ResizeObserver" in window) new ResizeObserver(measure).observe(scene);
    else window.addEventListener("resize", measure, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (!visible) { finishPointer(false); held = null; }
      update();
    }, { threshold: 0.08 }).observe(scene);
    else visible = true;
    measure();
  });

  doc.querySelectorAll("[data-loop]").forEach(function (strip) {
    var originals = Array.prototype.slice.call(strip.children);
    if (originals.length < 2) return;
    function copySet() {
      var frag = doc.createDocumentFragment();
      originals.forEach(function (tile) {
        var c = tile.cloneNode(true);
        c.setAttribute("aria-hidden", "true");
        c.setAttribute("tabindex", "-1");
        c.removeAttribute("id");
        frag.appendChild(c);
      });
      return frag;
    }
    for (var i = 0; i < COPIES; i++) {
      strip.insertBefore(copySet(), strip.firstChild);
      strip.appendChild(copySet());
    }
    // Width of one set, with sign: negative in right-to-left languages, where scrollLeft goes below 0.
    var setWidth = 0;
    function measure() {
      setWidth = originals[0].offsetLeft - strip.children[originals.length * (COPIES - 1)].offsetLeft;
    }
    var target = null; // where the arrows are taking the strip, so quick presses add up
    function settle() {
      target = null;
      measure(); // sizes change with the "larger text" setting, so measure every time
      if (!setWidth) return;
      var p = strip.scrollLeft / setWidth;
      if (p > COPIES - 0.5 && p < COPIES + 0.5) return;
      var prev = strip.style.scrollBehavior;
      strip.style.scrollBehavior = "auto";
      while (p < COPIES - 0.5) { strip.scrollLeft += setWidth; p += 1; }
      while (p > COPIES + 0.5) { strip.scrollLeft -= setWidth; p -= 1; }
      strip.style.scrollBehavior = prev;
    }
    function home() {
      measure();
      strip.style.scrollBehavior = "auto";
      strip.scrollLeft = setWidth * COPIES;
      strip.style.scrollBehavior = "";
    }
    home();
    var timer = 0;
    var onEnd = "onscrollend" in window;
    if (onEnd) strip.addEventListener("scrollend", settle);
    strip.addEventListener("scroll", function () {
      clearTimeout(timer);
      timer = setTimeout(settle, onEnd ? 400 : 140);
    }, { passive: true });
    var w = strip.clientWidth;
    window.addEventListener("resize", function () {
      if (strip.clientWidth === w) return;
      w = strip.clientWidth;
      var p = setWidth ? strip.scrollLeft / setWidth : COPIES;
      measure();
      strip.style.scrollBehavior = "auto";
      strip.scrollLeft = setWidth * (COPIES + (p - Math.round(p)));
      strip.style.scrollBehavior = "";
    });
    // Arrows: one tile per press; left always moves the view to the left, in every language.
    var box = strip.parentElement;
    box.querySelectorAll("[data-step]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var t = originals[0];
        var gap = parseFloat(getComputedStyle(strip).columnGap) || 0;
        target = (target === null ? strip.scrollLeft : target) + Number(btn.getAttribute("data-step")) * (t.offsetWidth + gap);
        strip.scrollTo({ left: target, behavior: stillMotion() ? "auto" : "smooth" });
      });
    });
    box.classList.add("looped");
  });

  // ---- Hero animation ----------------------------------------------------------------------------
  // A black hole with three orbits and a few greetings on them (owner, 23.12.2026: the core with its rings stays, but
  // lower than the header's arc and with far fewer words; 24.12.2026: the core looks like the black hole of the 3D platform
  // and opens it — the link .hole lies over it, and this code keeps the link where the hole is drawn).
  // The words take turns until every language has been shown.
  // A spark carries a word up to one of the planets on the header's arc, and that planet answers with a jump.
  // Runs only while the hero is on screen and the tab is visible; one still frame with reduced motion.
  var cv = doc.getElementById("sky");
  var ctx = cv && cv.getContext && cv.getContext("2d");
  if (!ctx) return;

  var WORDS = [
    "Hello", "Привет", "Привіт", "שלום", "مرحبا", "Hola", "Bonjour", "Hallo", "Ciao", "Olá",
    "Merhaba", "Cześć", "Salut", "Ahoj", "Γειά", "你好", "こんにちは", "안녕하세요", "नमस्ते", "Halo",
    "Xin chào", "สวัสดี", "سلام", "Hej", "Szia", "Jambo"
  ];
  // The three orbits: size relative to the scene radius, flattening, turn speed (rad/s).
  var RINGS = [
    { radius: 0.45, tilt: 0.42, speed: 0.1 },
    { radius: 0.72, tilt: 0.47, speed: -0.075 },
    { radius: 0.99, tilt: 0.52, speed: 0.06 }
  ];
  // Places for the words: orbit and starting angle. Opposite sides of one orbit, so the words never touch.
  var SLOTS = [[2, 0.5], [0, 1.2], [1, 2.6], [2, 2.6], [1, 5.6], [0, 4.3], [2, 4.7]];
  var WORD_SECONDS = 7.5; // how long one word stays, with a slow fade at both ends
  var SAG = 0.32, EDGE = 0.68; // the header's curve, the same numbers as in SiteHeader.tsx
  var TAU = Math.PI * 2;
  var FRAME_MS = 1000 / 30; // the motion is slow: 30 frames a second look the same and cost half
  var PULSE_SECONDS = 2.4;
  // System fonts only: Safari on iPhone keeps a copy of a web font for every size drawn on a canvas.
  var WORD_FONT = '-apple-system, system-ui, "Segoe UI", Roboto, "Noto Sans", sans-serif';

  function makeCanvas(width, height) {
    var c = doc.createElement("canvas");
    c.width = Math.ceil(width);
    c.height = Math.ceil(height);
    return c;
  }

  // A soft round glow, drawn once and then stamped every frame (cheaper than a new gradient per frame).
  function glowSprite(size, stops) {
    var c = makeCanvas(size, size);
    var g = c.getContext("2d");
    var grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(function (s) { grad.addColorStop(s[0], s[1]); });
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    return c;
  }

  var prefersStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var reduce = prefersStill || root.hasAttribute("data-a11y-still");
  var rtl = root.dir === "rtl";
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  // Colours follow the site colour chosen in the accessibility panel (tokens --sky, --sky-word, --sky-star).
  function skyColors() {
    var cs = getComputedStyle(root);
    var light = cs.getPropertyValue("--sky").trim() === "light";
    var word = cs.getPropertyValue("--sky-word").trim() || "225,232,255";
    var star = cs.getPropertyValue("--sky-star").trim() || "#cfd8ff";
    return {
      key: light + "|" + word + "|" + star,
      light: light,
      word: "rgb(" + word + ")",
      star: star,
      ring: light ? "rgba(60,70,150,0.2)" : "rgba(150,165,255,0.17)",
      fall: light ? "rgb(190,110,20)" : "rgb(255,206,140)",
      comet: light ? "#b86a0c" : "#ffd9a0"
    };
  }
  var colors = skyColors();
  var core, spark, disc, ball, cometS;
  // The black hole: a disc of hot matter with streaks (it turns) and a black ball with a ring of light. Drawn once, stamped every frame.
  function makeHole() {
    var S = 512, m = S / 2, seed = 7, i;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    disc = makeCanvas(S, S);
    var g = disc.getContext("2d"), grad = g.createRadialGradient(m, m, m * 0.34, m, m, m);
    [[0, "rgba(255,240,205,0)"], [0.08, "rgba(255,240,205,0.95)"], [0.3, "rgba(255,176,72,0.62)"], [0.62, "rgba(255,110,64,0.24)"], [1, "rgba(255,90,60,0)"]]
      .forEach(function (s) { grad.addColorStop(s[0], s[1]); });
    g.fillStyle = grad;
    g.fillRect(0, 0, S, S);
    g.globalCompositeOperation = "lighter";
    g.lineCap = "round";
    for (i = 0; i < 70; i++) {
      var r = m * (0.4 + rnd() * 0.55), a = rnd() * TAU;
      g.strokeStyle = "rgba(255,226,170," + (0.05 + rnd() * 0.22).toFixed(2) + ")";
      g.lineWidth = 1 + rnd() * 2.6;
      g.beginPath();
      g.arc(m, m, r, a, a + 0.25 + rnd() * 1.3);
      g.stroke();
    }
    var H = 192, h = H / 2, rb = h * 0.58;
    ball = makeCanvas(H, H);
    var q = ball.getContext("2d"), halo = q.createRadialGradient(h, h, rb * 0.9, h, h, h);
    [[0, "rgba(255,246,222,0)"], [0.1, "rgba(255,246,222,0.9)"], [0.34, "rgba(255,190,110,0.3)"], [1, "rgba(255,170,90,0)"]]
      .forEach(function (s) { halo.addColorStop(s[0], s[1]); });
    q.fillStyle = halo;
    q.fillRect(0, 0, H, H);
    q.fillStyle = "#000";
    q.beginPath();
    q.arc(h, h, rb, 0, TAU);
    q.fill();
    q.strokeStyle = "rgba(255,249,235,0.96)";
    q.lineWidth = 2.4;
    q.beginPath();
    q.arc(h, h, rb + 0.6, 0, TAU);
    q.stroke();
  }
  function makeGlows() {
    core = colors.light
      ? glowSprite(256, [[0, "rgba(255,255,255,0.9)"], [0.16, "rgba(140,120,255,0.5)"], [0.45, "rgba(155,92,255,0.16)"], [1, "rgba(69,227,200,0)"]])
      : glowSprite(256, [[0, "rgba(255,255,255,0.95)"], [0.18, "rgba(126,150,255,0.85)"], [0.45, "rgba(155,92,255,0.35)"], [1, "rgba(69,227,200,0)"]]);
    spark = colors.light
      ? glowSprite(40, [[0, "rgba(15,157,132,0.9)"], [1, "rgba(15,157,132,0)"]])
      : glowSprite(40, [[0, "rgba(180,255,240,0.95)"], [1, "rgba(69,227,200,0)"]]);
    cometS = colors.light
      ? glowSprite(48, [[0, "rgba(255,255,255,1)"], [0.25, "rgba(214,130,20,0.9)"], [1, "rgba(214,130,20,0)"]])
      : glowSprite(48, [[0, "rgba(255,255,255,1)"], [0.22, "rgba(255,214,150,0.95)"], [1, "rgba(255,170,70,0)"]]);
  }
  makeGlows();
  makeHole();
  // the pointer or the keyboard is on the hole: it burns a little brighter
  var holeEl = doc.querySelector(".hole"), hot = 0, hotTo = 0;
  if (holeEl) [["pointerenter", 1], ["focus", 1], ["pointerleave", 0], ["blur", 0]].forEach(function (p) {
    holeEl.addEventListener(p[0], function () { hotTo = p[1]; if (reduce) { hot = hotTo; draw(performance.now()); } });
  });

  // ---- The comet with the invitation (owner, 24.12.2026 18:21: not a plate — a comet that flies near the black hole, and it is plain
  // that the hole pulls it in). It passes slowly along the near side of the hole, where its words are easy to read and to press, then
  // spirals into the hole; the ring of light flares, and a new comet comes. The words are the link itself (.hole-word inside .hole): this
  // code only moves them, keeping them clear of the text of the first screen and inside the screen. Under the pointer the comet stops,
  // so it is easy to press. With "no animation" it stands still under the hole.
  var cometEl = holeEl && holeEl.querySelector(".hole-word");
  var C_PASS = 8.4, C_FALL = 2.6, C_GAP = 1.1; // seconds: the slow pass, the fall, the pause before the next comet
  var cClock = 0, cGone = false, cShown = -1, flashAt = -9, lastT = 0;
  if (cometEl) {
    holeEl.classList.add("live");
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { cometBounds(); }); // the words are a little wider or narrower in the site's own font
  }
  function cometPos(u) {
    var ang, rho;
    if (u < C_PASS) {
      var f = Math.max(0, u) / C_PASS;
      ang = 2.8 - 2.55 * f;
      rho = 0.98 - 0.26 * f;
    } else {
      var g = Math.min(1, (u - C_PASS) / C_FALL), e = g * (0.134 + 0.866 * g); // starts at the speed of the slow pass, then faster and faster
      ang = 0.25 - 5.8 * e;
      rho = 0.72 * (1 - e) * (1 - 0.3 * e) + 0.1;
    }
    return { x: scene.cx + (rtl ? -1 : 1) * Math.cos(ang) * rho * scene.R, y: scene.cy + Math.sin(ang) * rho * scene.R * 0.5, near: Math.sin(ang) >= 0 };
  }
  // where the words may stand: right of the text on a wide screen (left of it in right-to-left languages), inside the screen on a phone
  function cometBounds() {
    if (!cometEl || !scene) return;
    var w = cometEl.offsetWidth, W = scene.W, lo, hi;
    if (scene.wide) {
      var sub = doc.querySelector(".hero .sub"), left = cv.getBoundingClientRect().left, sr = sub ? sub.getBoundingClientRect() : null;
      if (rtl) { lo = 18 + w / 2; hi = Math.min(W * 0.44, sr ? sr.left - left - 14 : W) - w / 2; }
      else { lo = Math.max(W * 0.56, sr ? sr.right - left + 14 : 0) + w / 2; hi = W - 18 - w / 2; }
    } else { lo = 10 + w / 2; hi = W - 10 - w / 2; }
    if (lo > hi) lo = hi = (lo + hi) / 2;
    scene.lo = lo;
    scene.hi = hi;
  }
  // moves the comet on by `dt` seconds, puts the words next to it and returns what to draw (nothing while the hole has it)
  function comet(dt, t) {
    if (!cometEl) return null;
    var cycle = C_PASS + C_FALL + C_GAP, u;
    if (reduce) u = C_PASS * 0.52;
    else {
      cClock += dt * (1 - hot);
      if (cClock >= cycle) { cClock -= cycle; cGone = false; cometBounds(); }
      u = cClock;
      if (u >= C_PASS + C_FALL && !cGone) { cGone = true; flashAt = t; }
    }
    var out = u < C_PASS ? 0 : Math.min(1, (u - C_PASS) / 0.5);
    var a = reduce ? 1 : Math.min(1, u / 0.9) * (1 - out);
    var p = cometPos(Math.min(u, C_PASS + 0.5));
    var lx = Math.min(scene.hi, Math.max(scene.lo, p.x)), ly = p.y + 27;
    cometEl.style.opacity = a < 0.02 ? "0" : a.toFixed(2);
    cometEl.style.transform = "translate3d(" + (lx - scene.cx).toFixed(1) + "px," + (ly - scene.cy).toFixed(1) + "px,0) translate(-50%,-50%) scale(" + (1 - 0.25 * out).toFixed(3) + ")";
    var shown = a > 0.25 ? 1 : 0;
    if (shown !== cShown) { cShown = shown; cometEl.style.pointerEvents = shown ? "" : "none"; }
    if (u >= C_PASS + C_FALL) return null;
    var h = cometPos(u);
    h.u = u;
    h.a = reduce ? 1 : Math.min(1, u / 0.6);
    return h;
  }
  function drawComet(cm, t) {
    var n = 22, prev = cm, i;
    ctx.lineCap = "round";
    ctx.strokeStyle = colors.comet;
    for (i = 1; i <= n && cm.u - i * 0.075 >= 0; i++) { // the tail: where the comet was a moment ago
      var q = cometPos(cm.u - i * 0.075);
      ctx.globalAlpha = 0.75 * cm.a * (1 - i / n);
      ctx.lineWidth = 3 * (1 - i / n) + 0.4;
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
      prev = q;
    }
    var hs = 22 + (reduce ? 0 : 4 * Math.sin(t * 5));
    ctx.globalAlpha = cm.a;
    ctx.drawImage(cometS, cm.x - hs / 2, cm.y - hs / 2, hs, hs);
    if (!reduce && cm.u < C_PASS) { // a ring keeps opening around the head: this can be pressed
      var b = (t * 0.8) % 1;
      ctx.globalAlpha = cm.a * (1 - b) * 0.55;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cm.x, cm.y, 6 + 15 * b, 0, TAU);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  var scene = null;   // sizes and stars for the current canvas size
  var atlas = null;   // all words drawn once, at their largest size, onto one hidden canvas
  var atlasPx = 0;
  var words = [];
  var pulses = [];
  var raf = 0;
  var lastDraw = 0;
  var onScreen = true;
  var t0 = performance.now();

  // Each frame copies the words from the atlas scaled and faded, so the browser shapes the text
  // only once instead of in every frame.
  function buildAtlas(px) {
    var font = "600 " + px + "px " + WORD_FONT;
    var probe = makeCanvas(1, 1).getContext("2d");
    probe.font = font;
    var rowH = Math.ceil(px * 1.7);
    var widths = WORDS.map(function (w) { return Math.ceil(probe.measureText(w).width) + 8; });
    atlas = makeCanvas(Math.max.apply(null, widths) * dpr, rowH * WORDS.length * dpr);
    var g = atlas.getContext("2d");
    g.scale(dpr, dpr);
    g.font = font;
    g.fillStyle = colors.word;
    g.textAlign = "center";
    g.textBaseline = "middle";
    words = WORDS.map(function (w, i) {
      g.fillText(w, widths[i] / 2, rowH * i + rowH / 2);
      return { sy: rowH * i * dpr, sw: widths[i] * dpr, sh: rowH * dpr };
    });
    atlasPx = px;
    pulses = [];
  }

  function resize() {
    var W = cv.clientWidth;
    var H = cv.clientHeight;
    if (!W || !H || (scene && scene.W === W && scene.H === H)) return; // phone toolbars fire resize while scrolling
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var wide = W > 860;
    var stars = [];
    for (var n = Math.round((W * H) / 5200); n > 0; n--) {
      stars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.2 + 0.2, phase: Math.random() * TAU });
    }
    var bar = hdr ? hdr.offsetHeight : 96;
    var tints = ["#a795ff", "#ffc46b", "#ff9cc6", "#5fe9d0", "#86b4ff", "#e9e6df"];
    scene = {
      W: W, H: H, stars: stars, bar: bar, wide: wide,
      cx: wide ? (rtl ? W * 0.27 : W * 0.73) : W * 0.5,
      cy: wide ? H * 0.53 : bar + (H * 0.5 - bar) * 0.52,
      R: wide ? Math.min(W * 0.27, H * 0.42) : Math.min(W * 0.45, (H * 0.5 - bar) * 0.86),
      planets: hdr ? [].slice.call(hdr.querySelectorAll(".pl")).map(function (a, i) {
        return { a: a, t: parseFloat(a.style.getPropertyValue("--t")), tint: tints[i] };
      }) : []
    };
    // the link over the hole stands exactly where the hole is drawn
    var hs = cv.parentElement.style;
    hs.setProperty("--hx", scene.cx.toFixed(1) + "px");
    hs.setProperty("--hy", scene.cy.toFixed(1) + "px");
    hs.setProperty("--hr", scene.R.toFixed(1) + "px");
    cometBounds();
    var px = wide ? 22 : 20;
    if (px !== atlasPx) buildAtlas(px);
    if (reduce || !raf) draw(performance.now());
  }

  // A point just under the header's arc, where a planet hangs. Mirrored for right-to-left pages.
  function curve(t, d) {
    return { x: (rtl ? 1 - t : t) * scene.W, y: scene.bar * EDGE + d + scene.bar * SAG * 4 * t * (1 - t) };
  }

  // The word that stands in slot `i` now. Slots start one after another, so two or three are fading while the rest stay.
  function wordIn(i, t) {
    var n = SLOTS.length, cycle = WORD_SECONDS * 1.35, at = t + (i / n) * cycle + 3;
    var turn = Math.floor(at / cycle), k = (at - turn * cycle) / WORD_SECONDS;
    if (k >= 1) return null;
    var ring = RINGS[SLOTS[i][0]], angle = SLOTS[i][1] + ring.speed * t, z = Math.sin(angle), rr = scene.R * ring.radius;
    return {
      w: words[(turn * n + i) % words.length], x: scene.cx + Math.cos(angle) * rr, y: scene.cy + z * rr * ring.tilt,
      depth: (z + 1) / 2, a: Math.min(1, Math.sin(Math.PI * k) * 1.9)
    };
  }

  function bend(A, B, k) { // a soft path: the spark leaves the word sideways and comes to the planet from below
    var cx = B.x, cy = A.y + (B.y - A.y) * 0.25, u = 1 - k;
    return { x: u * u * A.x + 2 * u * k * cx + k * k * B.x, y: u * u * A.y + 2 * u * k * cy + k * k * B.y };
  }

  function draw(now) {
    if (!scene || !atlas) return;
    var W = scene.W, H = scene.H;
    var t = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = colors.star;
    scene.stars.forEach(function (s) {
      ctx.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.8 + s.phase));
      ctx.fillRect(s.x, s.y, s.r, s.r);
    });

    // orbits and the core
    ctx.globalAlpha = 1;
    ctx.strokeStyle = colors.ring;
    ctx.lineWidth = 1;
    RINGS.forEach(function (ring, i) {
      ctx.beginPath();
      ctx.ellipse(scene.cx, scene.cy, scene.R * ring.radius, scene.R * ring.radius * ring.tilt, 0, 0, TAU);
      ctx.stroke();
      if (reduce) return;
      var a = t * ring.speed * 2.4 + i * 2.1, rr = scene.R * ring.radius; // a small moon on each orbit
      ctx.fillStyle = colors.star;
      ctx.globalAlpha = 0.45 + 0.4 * (Math.sin(a) + 1) / 2;
      ctx.beginPath();
      ctx.arc(scene.cx + Math.cos(a) * rr, scene.cy + Math.sin(a) * rr * ring.tilt, 1.6 + (Math.sin(a) + 1) * 0.4, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    });
    // the black hole: a dim halo, the far half of the disc, the ball with its ring of light, the near half of the disc over the ball.
    // Rings of light keep falling into it, and so does the comet with the invitation: the hole pulls things in.
    var dtc = lastT ? Math.min(0.1, Math.max(0, t - lastT)) : 0;
    lastT = t;
    hot += (hotTo - hot) * 0.14;
    var flash = reduce ? 0 : Math.max(0, 1 - (t - flashAt) / 0.8), lit = Math.max(hot, flash); // the hole has just swallowed the comet
    var cm = comet(dtc, t);
    var glow = scene.R * (1 + 0.05 * Math.sin(t * 2)) * 1.12;
    ctx.globalAlpha = 0.62 + 0.3 * lit;
    ctx.drawImage(core, scene.cx - glow / 2, scene.cy - glow / 2, glow, glow);
    ctx.globalAlpha = 1;
    var dr = scene.R * 0.4 * (1 + 0.05 * lit), hb = scene.R * 0.2 * (1 + 0.04 * hot + 0.12 * flash);
    for (var half = 0; half < 2; half++) {
      if (half) {
        if (cm && !cm.near) drawComet(cm, t); // behind the hole
        ctx.drawImage(ball, scene.cx - hb, scene.cy - hb, hb * 2, hb * 2);
      }
      ctx.save();
      ctx.translate(scene.cx, scene.cy);
      ctx.rotate(-0.2);
      ctx.beginPath();
      ctx.rect(-scene.R, half ? 0 : -scene.R, scene.R * 2, scene.R);
      ctx.clip();
      if (!reduce) for (var k = 0; k < 3; k++) { // rings of light fall into the hole, faster and faster
        var fw = (t * 0.26 + k / 3) % 1, fr = scene.R * (0.7 - 0.57 * fw * fw);
        ctx.globalAlpha = Math.sin(Math.PI * fw) * (colors.light ? 0.3 : 0.42);
        ctx.strokeStyle = colors.fall;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, fr, fr * 0.3, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.scale(1, 0.3);
      ctx.rotate(reduce ? 0.6 : t * 0.2);
      ctx.drawImage(disc, -dr, -dr, dr * 2, dr * 2);
      ctx.restore();
    }
    if (cm && cm.near) drawComet(cm, t);
    // each planet of the header casts a little light of its own colour down
    if (!colors.light) scene.planets.forEach(function (p) {
      var c = curve(p.t, 6), r = p.flash && t - p.flash < 0.9 ? 44 + 40 * (1 - (t - p.flash) / 0.9) : 44;
      var g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, r);
      g.addColorStop(0, p.tint + "38"); g.addColorStop(1, p.tint + "00");
      ctx.globalAlpha = 0.8; ctx.fillStyle = g; ctx.fillRect(c.x - r, c.y - r, r * 2, r * 2);
    });

    var shown = SLOTS.map(function (_, i) { return wordIn(i, t); }).filter(Boolean);

    if (!reduce && scene.planets.length && shown.length > 1 && (!pulses.length || t - pulses[pulses.length - 1].born > 2.8)) {
      var from = shown.filter(function (s) { return s.a > 0.9; })[0];
      if (from) pulses.push({ A: { x: from.x, y: from.y - 28 }, p: scene.planets[Math.floor(Math.random() * scene.planets.length)], born: t });
    }
    pulses = pulses.filter(function (p) { return t - p.born < PULSE_SECONDS; });
    pulses.forEach(function (p) {
      var k = (t - p.born) / PULSE_SECONDS, B = curve(p.p.t, 4), fly = Math.min(1, k / 0.7), fade = k < 0.7 ? 1 : (1 - k) / 0.3;
      fly = fly * fly * (3 - 2 * fly);
      ctx.lineCap = "round"; ctx.strokeStyle = p.p.tint;
      for (var i = 0; i < 16; i++) { // the tail
        var k1 = fly - i * 0.022, k0 = k1 - 0.022;
        if (k0 < 0) break;
        var a = bend(p.A, B, k0), b = bend(p.A, B, k1);
        ctx.globalAlpha = 0.75 * fade * (1 - i / 16); ctx.lineWidth = 2.4 * (1 - i / 16) + 0.3;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      if (fly < 1) { var q = bend(p.A, B, fly); ctx.globalAlpha = 1; ctx.drawImage(spark, q.x - 9, q.y - 9, 18, 18); }
      else if (!p.hit) {
        p.hit = true; p.p.flash = t; p.p.a.classList.add("hit");
        setTimeout(function () { p.p.a.classList.remove("hit"); }, 850);
      }
    });

    shown.sort(function (a, b) { return a.depth - b.depth; }).forEach(function (p) {
      var scale = (0.6 + p.depth * 0.36) / dpr, w = p.w.sw * scale, h = p.w.sh * scale;
      var x = Math.min(W - w / 2 - 8, Math.max(w / 2 + 8, p.x));
      ctx.globalAlpha = p.a * (0.36 + p.depth * 0.56);
      ctx.drawImage(atlas, 0, p.w.sy, p.w.sw, p.w.sh, x - w / 2, p.y - h / 2, w, h);
    });
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (now - lastDraw < FRAME_MS - 1) return;
    lastDraw = now;
    draw(now);
  }

  function setRunning() {
    var shouldRun = !reduce && onScreen && !doc.hidden;
    if (shouldRun && !raf) raf = requestAnimationFrame(tick);
    if (!shouldRun && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  resize();
  cv.classList.add("on");
  setRunning();
  // "Stop animations" in the accessibility settings freezes the animation on its current frame;
  // a new site colour redraws the words, stars and glow in that colour.
  onMotionSetting = function () {
    reduce = prefersStill || root.hasAttribute("data-a11y-still");
    var next = skyColors();
    if (next.key !== colors.key) {
      colors = next;
      makeGlows();
      var px = atlasPx;
      atlasPx = 0;
      buildAtlas(px);
      draw(performance.now());
    }
    setRunning();
  };

  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(cv);
  else window.addEventListener("resize", resize);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      setRunning();
    }).observe(cv);
  }
  doc.addEventListener("visibilitychange", setRunning);
})();

