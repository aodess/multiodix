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

  // ---- Technology deck: bounded pages, never more than ten logos, no clones ----------------------
  doc.querySelectorAll("[data-tech-carousel]").forEach(function (deck) {
    var list = deck.querySelector("[data-tech-list]");
    var items = Array.prototype.slice.call(list.children);
    var toggle = deck.querySelector("[data-tech-toggle]");
    var counter = deck.querySelector("[data-tech-page]");
    var detail = deck.querySelector("[data-tech-detail]");
    var detailName = deck.querySelector("[data-tech-detail-name]");
    var detailText = deck.querySelector("[data-tech-detail-text]");
    var capacity = 10, page = 0, targetPage = 0, timer = 0, serial = 0, motion = null;
    var manualPaused = false, hovering = false, focused = false, allowFocusedPlay = false;
    var visible = false, pointer = null, ignoreClickUntil = 0;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    function pages() { return Math.ceil(items.length / capacity); }
    function resetDetail() {
      items.forEach(function (item) { item.querySelector("button").setAttribute("aria-pressed", "false"); });
      detailName.hidden = true;
      detailName.textContent = "";
      detailText.textContent = detail.getAttribute("data-hint");
    }
    function cancelMotion() {
      serial++;
      if (motion) { motion.onfinish = null; motion.cancel(); motion = null; }
    }
    function render(next, focusIndex) {
      page = targetPage = (next + pages()) % pages();
      var first = page * capacity;
      // Hide the old page first, then reveal exactly one bounded set.
      items.forEach(function (item) { item.hidden = true; });
      items.slice(first, first + capacity).forEach(function (item) { item.hidden = false; });
      resetDetail();
      counter.textContent = (page + 1) + " / " + pages();
      if (typeof focusIndex === "number") items[focusIndex].querySelector("button").focus({ preventScroll: true });
    }
    function update() {
      clearTimeout(timer);
      var stopped = manualPaused || stillMotion();
      var label = stopped ? deck.getAttribute("data-play-label") : deck.getAttribute("data-pause-label");
      toggle.classList.toggle("is-paused", stopped);
      toggle.setAttribute("aria-label", label);
      toggle.title = label;
      toggle.disabled = stillMotion();
      if (!stopped && !hovering && (!focused || allowFocusedPlay) && visible && !doc.hidden && pages() > 1) {
        timer = setTimeout(function () { go(targetPage + 1, false); }, 5200);
      }
    }
    function go(next, user, focusIndex) {
      clearTimeout(timer);
      if (user) { manualPaused = true; allowFocusedPlay = false; }
      cancelMotion();
      var token = serial;
      var direction = next < targetPage ? -1 : 1;
      targetPage = (next + pages()) % pages();
      function swap() {
        if (token !== serial) return;
        if (motion) { motion.onfinish = null; motion.cancel(); motion = null; }
        render(targetPage, focusIndex);
        if (!stillMotion() && visible && !doc.hidden && list.animate) {
          motion = list.animate([
            { opacity: 0, transform: "translateX(" + (direction * 14) + "px)" },
            { opacity: 1, transform: "translateX(0)" }
          ], { duration: 300, easing: "cubic-bezier(.2,.7,.2,1)" });
          motion.onfinish = function () { motion = null; };
        }
        update();
      }
      if (stillMotion() || !visible || doc.hidden || !list.animate) swap();
      else {
        motion = list.animate([
          { opacity: 1, transform: "translateX(0)" },
          { opacity: 0, transform: "translateX(" + (-direction * 14) + "px)" }
        ], { duration: 170, easing: "ease-in" });
        motion.onfinish = swap;
        update();
      }
    }
    function measure() {
      var next = Math.max(1, Math.min(10, parseInt(getComputedStyle(deck).getPropertyValue("--tech-visible"), 10) || 10));
      if (next !== capacity || !deck.hasAttribute("data-ready")) {
        var activeIndex = items.findIndex(function (item) { return item.contains(doc.activeElement); });
        var first = activeIndex >= 0 ? activeIndex : page * capacity;
        cancelMotion();
        capacity = next;
        render(Math.floor(first / capacity));
        deck.setAttribute("data-ready", "");
        update();
      }
    }
    deck.querySelectorAll("[data-tech-step]").forEach(function (button) {
      button.addEventListener("click", function () { go(targetPage + Number(button.getAttribute("data-tech-step")), true); });
    });
    toggle.addEventListener("click", function () {
      manualPaused = !manualPaused;
      allowFocusedPlay = !manualPaused;
      if (manualPaused) { cancelMotion(); render(targetPage); }
      update();
    });
    list.addEventListener("click", function (event) {
      if (Date.now() < ignoreClickUntil) { event.preventDefault(); return; }
      var button = event.target.closest("[data-tech-name]");
      if (!button || !list.contains(button)) return;
      var selected = button.getAttribute("aria-pressed") === "true";
      manualPaused = true;
      cancelMotion();
      targetPage = page;
      resetDetail();
      if (!selected) {
        button.setAttribute("aria-pressed", "true");
        detailName.textContent = button.getAttribute("data-tech-name");
        detailName.hidden = false;
        detailText.textContent = button.getAttribute("data-tech-description");
      }
      update();
    });
    list.addEventListener("keydown", function (event) {
      var button = event.target.closest("[data-tech-name]");
      if (!button) return;
      var index = items.findIndex(function (item) { return item.contains(button); });
      var next = index;
      if (event.key === "ArrowRight") next = (index + 1) % items.length;
      else if (event.key === "ArrowLeft") next = (index - 1 + items.length) % items.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = items.length - 1;
      else return;
      event.preventDefault();
      manualPaused = true;
      if (Math.floor(next / capacity) === page) { items[next].querySelector("button").focus(); update(); }
      else go(Math.floor(next / capacity), true, next);
    });
    list.addEventListener("pointerdown", function (event) {
      if (event.button !== 0) return;
      pointer = { x: event.clientX, y: event.clientY };
      clearTimeout(timer);
    }, { passive: true });
    list.addEventListener("pointerup", function (event) {
      if (!pointer) return;
      var dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
      pointer = null;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        ignoreClickUntil = Date.now() + 450;
        go(targetPage + (dx < 0 ? 1 : -1), true);
      } else update();
    }, { passive: true });
    list.addEventListener("pointercancel", function () { pointer = null; update(); }, { passive: true });
    deck.addEventListener("mouseenter", function () {
      if (window.matchMedia("(hover: hover)").matches) {
        hovering = true;
        cancelMotion();
        targetPage = page;
        update();
      }
    });
    deck.addEventListener("mouseleave", function () { hovering = false; pointer = null; update(); });
    deck.addEventListener("focusin", function () {
      focused = true;
      allowFocusedPlay = false;
      cancelMotion();
      targetPage = page;
      update();
    });
    deck.addEventListener("focusout", function () {
      setTimeout(function () { focused = deck.contains(doc.activeElement); update(); }, 0);
    });
    doc.addEventListener("visibilitychange", function () {
      if (doc.hidden) { cancelMotion(); render(targetPage); }
      update();
    });
    function motionSetting() {
      if (stillMotion()) { cancelMotion(); render(targetPage); }
      update();
    }
    if (reduced.addEventListener) reduced.addEventListener("change", motionSetting);
    else if (reduced.addListener) reduced.addListener(motionSetting);
    if ("MutationObserver" in window) new MutationObserver(motionSetting).observe(root, { attributes: true, attributeFilter: ["data-a11y-still"] });
    if ("ResizeObserver" in window) new ResizeObserver(measure).observe(deck);
    else window.addEventListener("resize", measure, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (!visible) { cancelMotion(); render(targetPage); }
        update();
      }, { threshold: 0.15 }).observe(deck);
    } else visible = true;
    measure();
    update();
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

