"use client";

import { useEffect, useRef } from "react";

const WORDS = [
  "Hello", "Привет", "Привіт", "שלום", "مرحبا", "Hola", "Bonjour", "Hallo", "Ciao", "Olá",
  "Merhaba", "Cześć", "Salut", "Ahoj", "Γειά", "你好", "こんにちは", "안녕하세요", "नमस्ते", "Halo",
  "Xin chào", "สวัสดี", "سلام", "Hej", "Szia", "Jambo",
];

/** The three orbits: size relative to the scene radius, flattening, turn speed (rad/s) and number of words. */
const RINGS = [
  { radius: 0.45, tilt: 0.42, speed: 0.085, count: 6 },
  { radius: 0.72, tilt: 0.47, speed: -0.06, count: 9 },
  { radius: 0.99, tilt: 0.52, speed: 0.045, count: 11 },
];

const TAU = Math.PI * 2;
const FRAME_MS = 1000 / 30; // the motion is slow: 30 frames a second look the same and cost half
const PULSE_SECONDS = 1.6;
// System fonts only: Safari on iPhone keeps a copy of a web font for every size drawn on a canvas.
const WORD_FONT = '-apple-system, system-ui, "Segoe UI", Roboto, "Noto Sans", sans-serif';
const WORD_COLOR = "rgb(225,232,255)";

interface Word { ring: number; angle: number; sx: number; sy: number; sw: number; sh: number }
interface Star { x: number; y: number; r: number; phase: number }
interface Pulse { from: Word; to: Word; born: number }
interface Scene { W: number; H: number; cx: number; cy: number; R: number; wide: boolean; stars: Star[] }

function makeCanvas(width: number, height: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.ceil(width);
  c.height = Math.ceil(height);
  return c;
}

/** A soft round glow, drawn once and then stamped every frame (cheaper than a new gradient per frame). */
function glowSprite(size: number, stops: [number, string][]): HTMLCanvasElement {
  const c = makeCanvas(size, size);
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

/**
 * All words drawn once, at their largest size, onto one hidden canvas. Each frame copies them from
 * there scaled and faded, so the browser shapes the text only once instead of 26 times per frame.
 */
function wordAtlas(px: number, dpr: number): { atlas: HTMLCanvasElement; words: Word[] } {
  const font = `600 ${px}px ${WORD_FONT}`;
  const probe = makeCanvas(1, 1).getContext("2d")!;
  probe.font = font;
  const rowH = Math.ceil(px * 1.7);
  const widths = WORDS.map((w) => Math.ceil(probe.measureText(w).width) + 8);
  const atlas = makeCanvas(Math.max(...widths) * dpr, rowH * WORDS.length * dpr);
  const g = atlas.getContext("2d")!;
  g.scale(dpr, dpr);
  g.font = font;
  g.fillStyle = WORD_COLOR;
  g.textAlign = "center";
  g.textBaseline = "middle";

  const words: Word[] = [];
  let i = 0;
  RINGS.forEach((ring, r) => {
    for (let k = 0; k < ring.count && i < WORDS.length; k++, i++) {
      g.fillText(WORDS[i], widths[i] / 2, rowH * i + rowH / 2);
      words.push({
        ring: r,
        angle: (k / ring.count) * TAU + r * 0.9, // evenly spaced: words of one orbit never run into each other
        sx: 0, sy: rowH * i * dpr, sw: widths[i] * dpr, sh: rowH * dpr,
      });
    }
  });
  return { atlas, words };
}

function layout(W: number, H: number, rtl: boolean): Scene {
  const wide = W > 860;
  return {
    W, H, wide,
    cx: wide ? (rtl ? W * 0.27 : W * 0.73) : W * 0.5,
    cy: wide ? H * 0.5 : H * 0.27,
    R: wide ? Math.min(W * 0.27, H * 0.42) : Math.min(W * 0.44, H * 0.24),
    stars: Array.from({ length: Math.round((W * H) / 5200) }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.2 + 0.2, phase: Math.random() * TAU,
    })),
  };
}

/**
 * Hero animation: "hello" in many languages orbiting a glowing core, with translation pulses
 * travelling from one word through the core to another. It runs only while the hero is on screen
 * and the tab is visible, and draws a single still frame when the user prefers reduced motion.
 */
export function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rtl = document.documentElement.dir === "rtl";
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const core = glowSprite(256, [[0, "rgba(255,255,255,0.95)"], [0.18, "rgba(126,150,255,0.85)"], [0.45, "rgba(155,92,255,0.35)"], [1, "rgba(69,227,200,0)"]]);
    const spark = glowSprite(40, [[0, "rgba(180,255,240,0.95)"], [1, "rgba(69,227,200,0)"]]);

    let scene: Scene | null = null;
    let atlas: HTMLCanvasElement | null = null;
    let words: Word[] = [];
    let atlasPx = 0;
    let pulses: Pulse[] = [];
    let raf = 0;
    let lastDraw = 0;
    let onScreen = true;
    const t0 = performance.now();

    function resize() {
      const W = cv!.clientWidth;
      const H = cv!.clientHeight;
      if (!W || !H || (scene && scene.W === W && scene.H === H)) return; // phone toolbars fire resize while scrolling
      cv!.width = W * dpr;
      cv!.height = H * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene = layout(W, H, rtl);
      const px = scene.wide ? 22 : 20;
      if (px !== atlasPx) {
        ({ atlas, words } = wordAtlas(px, dpr));
        atlasPx = px;
        pulses = [];
      }
      if (reduce || !raf) draw(performance.now());
    }

    function place(w: Word, t: number) {
      const ring = RINGS[w.ring];
      const a = w.angle + ring.speed * t;
      const rr = scene!.R * ring.radius;
      const z = Math.sin(a);
      return { x: scene!.cx + Math.cos(a) * rr, y: scene!.cy + z * rr * ring.tilt, z };
    }

    function draw(now: number) {
      if (!scene || !atlas) return;
      const { W, H, cx, cy, R } = scene;
      const t = (now - t0) / 1000;
      const c = ctx!;
      c.clearRect(0, 0, W, H);

      c.fillStyle = "#cfd8ff";
      for (const s of scene.stars) {
        c.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.8 + s.phase));
        c.fillRect(s.x, s.y, s.r, s.r);
      }
      c.globalAlpha = 1;

      c.strokeStyle = "rgba(140,160,255,0.10)";
      c.lineWidth = 1;
      for (const ring of RINGS) {
        c.beginPath();
        c.ellipse(cx, cy, R * ring.radius, R * ring.radius * ring.tilt, 0, 0, TAU);
        c.stroke();
      }

      const glow = R * 0.16 * (1 + 0.06 * Math.sin(t * 2)) * 6.4;
      c.drawImage(core, cx - glow / 2, cy - glow / 2, glow, glow);

      if (!reduce && Math.random() < 0.07) {
        const a = Math.floor(Math.random() * words.length);
        const b = (a + 5 + Math.floor(Math.random() * 10)) % words.length;
        pulses.push({ from: words[a], to: words[b], born: t });
      }
      pulses = pulses.filter((p) => t - p.born < PULSE_SECONDS);
      for (const p of pulses) {
        const k = (t - p.born) / PULSE_SECONDS;
        const A = place(p.from, t);
        const B = place(p.to, t);
        const [x, y] = k < 0.5
          ? [A.x + (cx - A.x) * k * 2, A.y + (cy - A.y) * k * 2]
          : [cx + (B.x - cx) * (k - 0.5) * 2, cy + (B.y - cy) * (k - 0.5) * 2];
        c.strokeStyle = `rgba(69,227,200,${0.28 * (1 - k)})`;
        c.beginPath();
        c.moveTo(A.x, A.y);
        c.lineTo(cx, cy);
        c.lineTo(B.x, B.y);
        c.stroke();
        c.drawImage(spark, x - 10, y - 10, 20, 20);
      }

      // far words first, so the near ones are drawn over them
      const placed = words.map((w) => ({ w, ...place(w, t) })).sort((a, b) => a.z - b.z);
      for (const p of placed) {
        const depth = (p.z + 1) / 2;
        const scale = (0.55 + depth * 0.45) / dpr;
        const w = p.w.sw * scale;
        const h = p.w.sh * scale;
        c.globalAlpha = 0.22 + depth * 0.7;
        c.drawImage(atlas, p.w.sx, p.w.sy, p.w.sw, p.w.sh, p.x - w / 2, p.y - h / 2, w, h);
      }
      c.globalAlpha = 1;
    }

    function tick(now: number) {
      raf = requestAnimationFrame(tick);
      if (now - lastDraw < FRAME_MS - 1) return;
      lastDraw = now;
      draw(now);
    }

    function setRunning() {
      const shouldRun = !reduce && onScreen && !document.hidden;
      if (shouldRun && !raf) raf = requestAnimationFrame(tick);
      if (!shouldRun && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }

    resize();
    cv.classList.add("on");
    setRunning();

    const sizeWatch = "ResizeObserver" in window ? new ResizeObserver(resize) : null;
    sizeWatch?.observe(cv);
    if (!sizeWatch) window.addEventListener("resize", resize);

    const viewWatch = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
          onScreen = entry.isIntersecting;
          setRunning();
        })
      : null;
    viewWatch?.observe(cv);
    document.addEventListener("visibilitychange", setRunning);

    return () => {
      cancelAnimationFrame(raf);
      sizeWatch?.disconnect();
      viewWatch?.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", setRunning);
    };
  }, []);

  return <canvas id="sky" ref={ref} aria-hidden="true" />;
}
