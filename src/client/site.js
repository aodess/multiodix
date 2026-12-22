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
  var root = doc.documentElement;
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

  // ---- "No cookies" note: shown only once. It counts as seen as soon as it appears, so a visitor who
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
  var tau = Math.PI * 2;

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

    for (var k = 0; k < pts.length; k++) {
      var p = pts[k];
      var X = p[0] * c + p[2] * s;
      var Z = -p[0] * s + p[2] * c;
      var Y = p[1] * tiltCos - Z * tiltSin;
      var depthZ = p[1] * tiltSin + Z * tiltCos;
      if (depthZ < -0.15) continue;
      var depth = (depthZ + 0.15) / 1.15;
      var dotRadius = (p[3] ? 1.5 : 0.9) * (0.6 + 0.5 * depth) * dotScale;
      g.globalAlpha = (p[3] ? 0.95 : 0.2) * (0.25 + 0.75 * depth);
      g.beginPath();
      g.arc(cx + X * R, cy - Y * R, dotRadius, 0, tau);
      g.fill();
    }
    g.globalAlpha = 1;
  }

  resize();
  return { resize: resize, draw: draw };
}

  // ---- Technology orbit: two counter-rotating rings, 6–10 plates ---------------------
  doc.querySelectorAll("[data-tech-orbit]").forEach(function (scene) {
    var items = Array.prototype.slice.call(scene.querySelector("[data-tech-list]").children);
    var status = scene.querySelector("[data-tech-status]");
    var lanes = [items.filter(function (_, i) { return i % 2 === 0; }), items.filter(function (_, i) { return i % 2 === 1; })];
    var globe = createTechGlobe(scene.querySelector("[data-tech-globe]"), scene);
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    var TAU = Math.PI * 2, capacity = 4, cursor = -1, rotation = 0.6;
    var width = 0, height = 0, radiusX = 100, radiusY = 42, rowOffset = 55;
    var raf = 0, last = 0, lastGlobe = 0, velocity = 0, target = null;
    var visible = false, hovering = false, keyboardFocus = false, pointerInput = false;
    var paused = false, pointer = null, ignoreClickUntil = 0, resumeAt = 0, resumeTimer = 0;
    var tilt = -0.12, ct = Math.cos(tilt), st = Math.sin(tilt);

    function mod(n, length) { return ((n % length) + length) % length; }
    function clock() { return performance.now(); }
    function limited() { return reduced.matches || root.hasAttribute("data-a11y-still"); }
    function laneDirection(row) { return row === 0 ? 1 : -1; }
    function laneCursor(row) { return cursor * laneDirection(row) + (row === 0 ? 0 : -2); }
    function cursorFor(row, phase) { return (phase - (row === 0 ? 0 : -2)) * laneDirection(row); }
    function position(angle, row) {
      var z = Math.sin(angle), depth = (z + 1) / 2, perspective = 0.92 + 0.08 * depth;
      var x = radiusX * Math.cos(angle) * perspective, y = radiusY * z * perspective;
      return { x: x * ct - y * st, y: x * st + y * ct + (row === 0 ? -rowOffset : rowOffset), z: z, depth: depth };
    }
    function setCursor(next) {
      rotation += (next - cursor) * TAU / capacity * 0.45;
      cursor = next;
    }
    function announce() {
      var names = lanes.map(function (lane, row) {
        var front = lane[mod(Math.round(laneCursor(row) + capacity / 2 - 1), lane.length)].querySelector("button");
        return front.getAttribute("data-tech-name") + ". " + front.getAttribute("data-tech-description");
      });
      status.textContent = names.join(" · ");
    }
    function render(forceGlobe, now) {
      var active = [], poses = [];
      lanes.forEach(function (lane, row) {
        var phase = laneCursor(row), first = Math.floor(phase);
        for (var j = 0; j < capacity; j++) {
          var virtual = first + j, item = lane[mod(virtual, lane.length)];
          var progress = virtual - phase + 1;
          var p = position(-Math.PI / 2 + progress * TAU / capacity, row);
          // Replace only at the back seam; both rings keep their own stable pool.
          var seam = Math.min(progress, capacity - progress);
          var fade = Math.max(0, Math.min(1, (seam - 0.05) / 0.55));
          fade = fade * fade * (3 - 2 * fade);
          active.push(item);
          poses.push({ item: item, virtual: virtual, row: row, p: p, alpha: fade * (0.62 + 0.38 * Math.min(1, p.depth * 2)) });
        }
      });
      // Hide departing nodes before exposing replacements: no clones and no transient 11th logo.
      items.forEach(function (item) {
        if (active.indexOf(item) < 0) item.hidden = true;
      });
      poses.forEach(function (pose) {
        var item = pose.item, p = pose.p;
        item._orbitVirtual = pose.virtual;
        item._orbitRow = pose.row;
        item.style.left = "50%";
        item.style.top = "50%";
        item.style.transform = "translate(-50%,-50%) translate3d(" + p.x.toFixed(2) + "px," + p.y.toFixed(2) + "px,0) scale(" + (0.79 + p.depth * 0.23).toFixed(4) + ")";
        item.style.opacity = pose.alpha.toFixed(3);
        item.style.zIndex = String(Math.round(100 + p.z * 45));
        item.style.pointerEvents = pose.alpha < 0.12 ? "none" : "auto";
        item.setAttribute("aria-hidden", pose.alpha < 0.05 ? "true" : "false");
        item.toggleAttribute("data-front", p.z > 0.7);
        item.hidden = false;
      });
      if (forceGlobe || !lastGlobe || now - lastGlobe >= 32) {
        globe.draw(rotation);
        lastGlobe = now || clock();
      }
    }
    function ringPath(start, row) {
      var path = "";
      for (var i = 0; i <= 64; i++) {
        var p = position(start + Math.PI * i / 64, row);
        path += (i ? "L" : "M") + (width / 2 + p.x).toFixed(2) + " " + (height / 2 + p.y).toFixed(2);
      }
      return path;
    }
    function canRun(now) {
      if (!visible || doc.hidden || pointer) return false;
      if (target !== null) return true;
      if (limited()) return false;
      return Math.abs(velocity) > 0.00002 || (!paused && !hovering && !keyboardFocus && now >= resumeAt);
    }
    function update() {
      if (canRun(clock())) {
        if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
      } else if (raf) {
        cancelAnimationFrame(raf); raf = 0; last = 0;
      }
    }
    function frame(now) {
      raf = 0;
      if (!canRun(now)) { last = 0; return; }
      if (!last) last = now - 16;
      var elapsed = now - last;
      // Do not double the work on 120 Hz phones. The planet itself is drawn at ~30 fps.
      if (elapsed < 15) { raf = requestAnimationFrame(frame); return; }
      var dt = Math.min(40, elapsed); last = now;
      if (target !== null) {
        var distance = target - cursor;
        if (limited() || Math.abs(distance) < 0.003) { setCursor(target); target = null; announce(); }
        else setCursor(cursor + distance * (1 - Math.exp(-dt / 110)));
      } else if (Math.abs(velocity) > 0.00002) {
        setCursor(cursor + velocity * dt);
        velocity *= Math.exp(-dt / 320);
      } else {
        velocity = 0;
        setCursor(cursor + dt * 0.00038);
      }
      render(false, now);
      if (canRun(now)) raf = requestAnimationFrame(frame);
      else last = 0;
    }
    function hold(ms) {
      resumeAt = clock() + ms;
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(update, ms + 20);
    }
    function go(next) {
      velocity = 0;
      hold(3200);
      if (limited()) { target = null; setCursor(next); render(true, clock()); announce(); }
      else target = next;
      update();
    }
    function measure() {
      var rect = scene.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width; height = rect.height;
      var nextCapacity = Math.min(lanes[0].length, lanes[1].length, width < 310 ? 3 : width < 550 ? 4 : 5);
      if (nextCapacity !== capacity) {
        var front = cursor + capacity / 2 - 1;
        cursor = front - nextCapacity / 2 + 1;
        capacity = nextCapacity;
        target = null; velocity = 0;
      }
      var cardWidth = width < 420 ? 84 : width < 550 ? 94 : 104;
      var cardHeight = width < 420 ? 54 : 62;
      scene.style.setProperty("--tech-card-w", cardWidth + "px");
      scene.style.setProperty("--tech-card-h", cardHeight + "px");
      scene.style.setProperty("--planet-size", Math.min(225, Math.max(142, width * 0.41)) + "px");
      radiusX = Math.max(50, (width - cardWidth * 1.02) / 2 - 11);
      rowOffset = width < 420 ? 44 : 55;
      radiusY = Math.min(58, Math.max(31, width * 0.11));
      // Account for the separation of the two tracks and keep complete cards inside the scene.
      var roomY = Math.max(25, height / 2 - rowOffset - cardHeight * 0.51 - 8);
      var sideLift = radiusX * Math.abs(st);
      radiusY = Math.min(radiusY, Math.sqrt(Math.max(625, roomY * roomY - sideLift * sideLift)) / ct);
      scene.querySelectorAll(".tech-ring").forEach(function (ring) {
        ring.setAttribute("viewBox", "0 0 " + width + " " + height);
        var row = Number(ring.getAttribute("data-tech-ring")) || 0;
        var d = ringPath(ring.classList.contains("tech-ring-front") ? 0 : -Math.PI, row);
        ring.querySelectorAll("path").forEach(function (path) { path.setAttribute("d", d); });
      });
      globe.resize();
      render(true, clock());
      scene.setAttribute("data-ready", "");
      update();
    }
    scene.addEventListener("click", function (event) {
      if (clock() < ignoreClickUntil) { event.preventDefault(); return; }
      var button = event.target.closest("[data-tech-name]");
      if (!button || !scene.contains(button)) return;
      var item = button.parentElement;
      scene.focus({ preventScroll: true });
      go(cursorFor(item._orbitRow, item._orbitVirtual + 1 - capacity / 2));
    });
    scene.addEventListener("keydown", function (event) {
      var front = Math.round(cursor + capacity / 2 - 1), next = null;
      pointerInput = false; keyboardFocus = true;
      if (event.key === "ArrowRight") next = front + 1;
      else if (event.key === "ArrowLeft") next = front - 1;
      else if (event.key === "Home" || event.key === "End") {
        var wanted = event.key === "Home" ? 0 : lanes[0].length - 1;
        next = front + mod(wanted - front + Math.floor(lanes[0].length / 2), lanes[0].length) - Math.floor(lanes[0].length / 2);
      } else if (event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        paused = !paused; velocity = 0; target = null;
        // An explicit resume may run while the region retains keyboard focus.
        keyboardFocus = paused;
        resumeAt = 0;
        status.textContent = paused ? "Rotation paused." : "Rotation resumed.";
        update(); return;
      } else return;
      event.preventDefault();
      go(next + 1 - capacity / 2);
    });
    scene.addEventListener("pointerdown", function (event) {
      if (pointer || event.isPrimary === false || event.button !== 0) return;
      pointerInput = true; keyboardFocus = false; velocity = 0; target = null;
      var card = event.target.closest("[data-tech-name]");
      var rect = scene.getBoundingClientRect();
      var row = card && Number.isInteger(card.parentElement._orbitRow) ? card.parentElement._orbitRow : (event.clientY - rect.top < height / 2 ? 0 : 1);
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, lastTime: clock(), locked: false, row: row };
      update();
    }, { passive: true });
    scene.addEventListener("pointermove", function (event) {
      if (!pointer || event.pointerId !== pointer.id) return;
      var dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
      if (!pointer.locked) {
        if (Math.abs(dy) > 6 && Math.abs(dy) > Math.abs(dx) * 1.15) { finishPointer(false); return; }
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy) * 1.15) return;
        pointer.locked = true;
        scene.classList.add("is-dragging");
        try { scene.setPointerCapture(pointer.id); } catch (e) { finishPointer(false); return; }
        scene.focus({ preventScroll: true });
      }
      if (event.cancelable) event.preventDefault();
      var now = clock(), dt = Math.max(8, now - pointer.lastTime);
      var move = laneDirection(pointer.row) * (event.clientX - pointer.lastX) / (radiusX * TAU / capacity);
      setCursor(cursor + move);
      velocity = Math.max(-0.0045, Math.min(0.0045, velocity * 0.3 + move / dt * 0.7));
      pointer.lastX = event.clientX; pointer.lastTime = now;
      render(true, now);
    }, { passive: false });
    function finishPointer(inertia) {
      if (!pointer) return;
      var id = pointer.id, moved = pointer.locked;
      if (!inertia || !moved || limited() || clock() - pointer.lastTime > 100) velocity = 0;
      pointer = null;
      scene.classList.remove("is-dragging");
      if (moved) ignoreClickUntil = clock() + 350;
      try { if (scene.hasPointerCapture(id)) scene.releasePointerCapture(id); } catch (e) { /* capture was released by the browser */ }
      hold(1900); update();
    }
    scene.addEventListener("pointerup", function (event) { if (pointer && event.pointerId === pointer.id) finishPointer(true); });
    scene.addEventListener("pointercancel", function (event) { if (pointer && event.pointerId === pointer.id) finishPointer(false); });
    scene.addEventListener("lostpointercapture", function (event) { if (pointer && event.pointerId === pointer.id) finishPointer(false); });
    scene.addEventListener("pointerleave", function () { if (pointer && !pointer.locked) finishPointer(false); });
    scene.addEventListener("mouseenter", function () { if (window.matchMedia("(hover: hover)").matches) { hovering = true; update(); } });
    scene.addEventListener("mouseleave", function () { hovering = false; update(); });
    scene.addEventListener("focusin", function () { if (!pointerInput) { keyboardFocus = true; velocity = 0; update(); } });
    scene.addEventListener("focusout", function () {
      setTimeout(function () { if (!scene.contains(doc.activeElement)) { keyboardFocus = false; pointerInput = false; update(); } }, 0);
    });
    doc.addEventListener("visibilitychange", function () {
      if (doc.hidden) { finishPointer(false); velocity = 0; target = null; }
      update();
    });
    window.addEventListener("blur", function () { finishPointer(false); velocity = 0; update(); });
    function motionSetting() {
      if (limited()) { velocity = 0; target = null; }
      globe.resize(); render(true, clock()); update();
    }
    if (reduced.addEventListener) reduced.addEventListener("change", motionSetting);
    else if (reduced.addListener) reduced.addListener(motionSetting);
    if ("MutationObserver" in window) new MutationObserver(motionSetting).observe(root, { attributes: true, attributeFilter: ["data-a11y-still", "data-a11y-theme", "data-a11y-contrast"] });
    if ("ResizeObserver" in window) new ResizeObserver(measure).observe(scene);
    else window.addEventListener("resize", measure, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (!visible) { finishPointer(false); velocity = 0; target = null; }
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
  // "Hello" in many languages orbiting a glowing core, with translation pulses travelling from one
  // word through the core to another. Runs only while the hero is on screen and the tab is visible;
  // draws a single still frame when the visitor prefers reduced motion.
  var cv = doc.getElementById("sky");
  var ctx = cv && cv.getContext && cv.getContext("2d");
  if (!ctx) return;

  var WORDS = [
    "Hello", "Привет", "Привіт", "שלום", "مرحبا", "Hola", "Bonjour", "Hallo", "Ciao", "Olá",
    "Merhaba", "Cześć", "Salut", "Ahoj", "Γειά", "你好", "こんにちは", "안녕하세요", "नमस्ते", "Halo",
    "Xin chào", "สวัสดี", "سلام", "Hej", "Szia", "Jambo"
  ];
  // The three orbits: size relative to the scene radius, flattening, turn speed (rad/s), number of words.
  var RINGS = [
    { radius: 0.45, tilt: 0.42, speed: 0.085, count: 6 },
    { radius: 0.72, tilt: 0.47, speed: -0.06, count: 9 },
    { radius: 0.99, tilt: 0.52, speed: 0.045, count: 11 }
  ];
  var TAU = Math.PI * 2;
  var FRAME_MS = 1000 / 30; // the motion is slow: 30 frames a second look the same and cost half
  var PULSE_SECONDS = 1.6;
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
      ring: light ? "rgba(60,70,150,0.16)" : "rgba(140,160,255,0.10)",
      pulse: light ? "15,157,132" : "69,227,200"
    };
  }
  var colors = skyColors();
  var core, spark;
  function makeGlows() {
    core = colors.light
      ? glowSprite(256, [[0, "rgba(255,255,255,0.9)"], [0.16, "rgba(140,120,255,0.5)"], [0.45, "rgba(155,92,255,0.16)"], [1, "rgba(69,227,200,0)"]])
      : glowSprite(256, [[0, "rgba(255,255,255,0.95)"], [0.18, "rgba(126,150,255,0.85)"], [0.45, "rgba(155,92,255,0.35)"], [1, "rgba(69,227,200,0)"]]);
    spark = colors.light
      ? glowSprite(40, [[0, "rgba(15,157,132,0.9)"], [1, "rgba(15,157,132,0)"]])
      : glowSprite(40, [[0, "rgba(180,255,240,0.95)"], [1, "rgba(69,227,200,0)"]]);
  }
  makeGlows();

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
  // only once instead of 26 times per frame.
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
    words = [];
    var i = 0;
    RINGS.forEach(function (ring, r) {
      for (var k = 0; k < ring.count && i < WORDS.length; k++, i++) {
        g.fillText(WORDS[i], widths[i] / 2, rowH * i + rowH / 2);
        words.push({
          ring: r,
          angle: (k / ring.count) * TAU + r * 0.9, // evenly spaced: words of one orbit never run into each other
          sy: rowH * i * dpr, sw: widths[i] * dpr, sh: rowH * dpr
        });
      }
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
    scene = {
      W: W, H: H, stars: stars,
      cx: wide ? (rtl ? W * 0.27 : W * 0.73) : W * 0.5,
      cy: wide ? H * 0.5 : H * 0.27,
      R: wide ? Math.min(W * 0.27, H * 0.42) : Math.min(W * 0.44, H * 0.24)
    };
    var px = wide ? 22 : 20;
    if (px !== atlasPx) buildAtlas(px);
    if (reduce || !raf) draw(performance.now());
  }

  function place(w, t) {
    var ring = RINGS[w.ring];
    var a = w.angle + ring.speed * t;
    var rr = scene.R * ring.radius;
    var z = Math.sin(a);
    return { w: w, x: scene.cx + Math.cos(a) * rr, y: scene.cy + z * rr * ring.tilt, z: z };
  }

  function draw(now) {
    if (!scene || !atlas) return;
    var W = scene.W, H = scene.H, cx = scene.cx, cy = scene.cy, R = scene.R;
    var t = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = colors.star;
    scene.stars.forEach(function (s) {
      ctx.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.8 + s.phase));
      ctx.fillRect(s.x, s.y, s.r, s.r);
    });
    ctx.globalAlpha = 1;

    ctx.strokeStyle = colors.ring;
    ctx.lineWidth = 1;
    RINGS.forEach(function (ring) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, R * ring.radius, R * ring.radius * ring.tilt, 0, 0, TAU);
      ctx.stroke();
    });

    var glow = R * 0.16 * (1 + 0.06 * Math.sin(t * 2)) * 6.4;
    ctx.drawImage(core, cx - glow / 2, cy - glow / 2, glow, glow);

    if (!reduce && Math.random() < 0.07) {
      var from = Math.floor(Math.random() * words.length);
      var to = (from + 5 + Math.floor(Math.random() * 10)) % words.length;
      pulses.push({ from: words[from], to: words[to], born: t });
    }
    pulses = pulses.filter(function (p) { return t - p.born < PULSE_SECONDS; });
    pulses.forEach(function (p) {
      var k = (t - p.born) / PULSE_SECONDS;
      var A = place(p.from, t);
      var B = place(p.to, t);
      var x = k < 0.5 ? A.x + (cx - A.x) * k * 2 : cx + (B.x - cx) * (k - 0.5) * 2;
      var y = k < 0.5 ? A.y + (cy - A.y) * k * 2 : cy + (B.y - cy) * (k - 0.5) * 2;
      ctx.strokeStyle = "rgba(" + colors.pulse + "," + 0.28 * (1 - k) + ")";
      ctx.beginPath();
      ctx.moveTo(A.x, A.y);
      ctx.lineTo(cx, cy);
      ctx.lineTo(B.x, B.y);
      ctx.stroke();
      ctx.drawImage(spark, x - 10, y - 10, 20, 20);
    });

    // far words first, so the near ones are drawn over them
    words.map(function (w) { return place(w, t); })
      .sort(function (a, b) { return a.z - b.z; })
      .forEach(function (p) {
        var depth = (p.z + 1) / 2;
        var scale = (0.55 + depth * 0.45) / dpr;
        var w = p.w.sw * scale;
        var h = p.w.sh * scale;
        ctx.globalAlpha = 0.22 + depth * 0.7;
        ctx.drawImage(atlas, 0, p.w.sy, p.w.sw, p.w.sh, p.x - w / 2, p.y - h / 2, w, h);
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

