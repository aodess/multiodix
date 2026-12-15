"use client";

import { useEffect, useRef } from "react";
import { canUse3D } from "@/lib/webgl";

const WORDS = [
  "Hello", "Привет", "Привіт", "שלום", "مرحبا", "Hola", "Bonjour", "Hallo", "Ciao", "Olá",
  "Merhaba", "Cześć", "Salut", "Ahoj", "Γειά", "你好", "こんにちは", "안녕하세요", "नमस्ते", "Halo",
  "Xin chào", "สวัสดี", "سلام", "Hej", "Szia", "Jambo",
];

interface Word { w: string; ring: number; a: number; s: number; tilt: number }
interface Star { x: number; y: number; r: number; p: number }
interface Pulse { from: Word; to: Word; born: number }

/**
 * Hero animation. Where WebGL is available it loads the 3D globe (src/three/hero.ts); otherwise it
 * draws a flat version: "hello" in many languages orbiting a glowing core, with translation
 * pulses travelling between words. Both pause when hidden and respect reduced motion.
 */
export function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    const flat = (canvas: HTMLCanvasElement) => {
      if (!cancelled) cleanup = runFlat(canvas);
    };
    if (canUse3D()) {
      import("@/three/hero")
        .then(({ mountHero }) => {
          if (cancelled) return;
          try {
            cleanup = mountHero(cv, {
              words: WORDS,
              font: getComputedStyle(document.body).fontFamily,
              rtl: document.documentElement.dir === "rtl",
            });
          } catch {
            // WebGL refused after all: this canvas is spent, so draw the flat version on a fresh one
            const fresh = cv.cloneNode() as HTMLCanvasElement;
            cv.replaceWith(fresh);
            flat(fresh);
          }
        })
        .catch(() => flat(cv));
    } else flat(cv);
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return <canvas id="sky" ref={ref} aria-hidden="true" />;
}

/** Flat 2D version for devices without WebGL or with reduced motion turned on. */
function runFlat(cv: HTMLCanvasElement): (() => void) | undefined {
  {
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const font = getComputedStyle(document.body).fontFamily;
    let W = 0, H = 0, cx = 0, cy = 0, R = 0;
    let stars: Star[] = [];
    let words: Word[] = [];
    let pulses: Pulse[] = [];
    let raf = 0;
    let running = true;
    const t0 = performance.now();

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv!.clientWidth;
      H = cv!.clientHeight;
      cv!.width = W * dpr;
      cv!.height = H * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const wide = W > 860;
      const rtl = document.documentElement.dir === "rtl";
      cx = wide ? (rtl ? W * 0.27 : W * 0.73) : W * 0.5;
      cy = wide ? H * 0.5 : H * 0.27;
      R = wide ? Math.min(W * 0.27, H * 0.42) : Math.min(W * 0.44, H * 0.24);
      stars = Array.from({ length: Math.round((W * H) / 5200) }, () => ({
        x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.2 + 0.2, p: Math.random() * 6.28,
      }));
      words = WORDS.map((w, i) => ({
        w,
        ring: 0.45 + (i % 3) * 0.27,
        a: (i / WORDS.length) * 6.283 + (i % 3),
        s: (0.06 + (i % 5) * 0.012) * (i % 2 ? 1 : -1),
        tilt: 0.42 + (i % 4) * 0.05,
      }));
    }

    function pos(wd: Word, t: number) {
      const a = wd.a + wd.s * t;
      const rr = R * wd.ring;
      const z = Math.sin(a);
      return { x: cx + Math.cos(a) * rr, y: cy + z * rr * wd.tilt, z };
    }

    function frame(now: number) {
      if (!running) return;
      const t = (now - t0) / 1000;
      const c = ctx!;
      c.clearRect(0, 0, W, H);

      for (const s of stars) {
        c.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 0.8 + s.p));
        c.fillStyle = "#cfd8ff";
        c.fillRect(s.x, s.y, s.r, s.r);
      }
      c.globalAlpha = 1;

      c.strokeStyle = "rgba(140,160,255,0.10)";
      c.lineWidth = 1;
      [0.45, 0.72, 0.99].forEach((k, i) => {
        c.beginPath();
        c.ellipse(cx, cy, R * k, R * k * (0.42 + i * 0.05), 0, 0, 6.283);
        c.stroke();
      });

      const pr = R * 0.16 * (1 + 0.06 * Math.sin(t * 2));
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, pr * 3.2);
      g.addColorStop(0, "rgba(255,255,255,0.95)");
      g.addColorStop(0.18, "rgba(126,150,255,0.85)");
      g.addColorStop(0.45, "rgba(155,92,255,0.35)");
      g.addColorStop(1, "rgba(69,227,200,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(cx, cy, pr * 3.2, 0, 6.283);
      c.fill();

      if (!reduce && Math.random() < 0.035) {
        const a1 = Math.floor(Math.random() * words.length);
        const a2 = (a1 + 5 + Math.floor(Math.random() * 10)) % words.length;
        pulses.push({ from: words[a1], to: words[a2], born: t });
      }
      pulses = pulses.filter((p) => t - p.born < 1.6);
      for (const p of pulses) {
        const k = (t - p.born) / 1.6;
        const A = pos(p.from, t);
        const B = pos(p.to, t);
        const [x, y] = k < 0.5
          ? [A.x + (cx - A.x) * k * 2, A.y + (cy - A.y) * k * 2]
          : [cx + (B.x - cx) * (k - 0.5) * 2, cy + (B.y - cy) * (k - 0.5) * 2];
        c.strokeStyle = `rgba(69,227,200,${0.28 * (1 - k)})`;
        c.beginPath();
        c.moveTo(A.x, A.y);
        c.lineTo(cx, cy);
        c.lineTo(B.x, B.y);
        c.stroke();
        const gl = c.createRadialGradient(x, y, 0, x, y, 10);
        gl.addColorStop(0, "rgba(180,255,240,0.95)");
        gl.addColorStop(1, "rgba(69,227,200,0)");
        c.fillStyle = gl;
        c.beginPath();
        c.arc(x, y, 10, 0, 6.283);
        c.fill();
      }

      const placed = words.map((wd) => ({ wd, ...pos(wd, t) })).sort((a, b) => a.z - b.z);
      c.textAlign = "center";
      c.textBaseline = "middle";
      for (const p of placed) {
        const depth = (p.z + 1) / 2;
        const fs = 11 + depth * 9 + (W > 860 ? 2 : 0);
        c.font = `600 ${fs}px ${font}`;
        c.fillStyle = `rgba(225,232,255,${0.22 + depth * 0.7})`;
        c.fillText(p.wd.w, p.x, p.y);
      }

      if (!reduce) raf = requestAnimationFrame(frame);
    }

    const onResize = () => {
      size();
      if (reduce) frame(performance.now());
    };
    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        if (!reduce) raf = requestAnimationFrame(frame);
      }
    };

    size();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }
}
