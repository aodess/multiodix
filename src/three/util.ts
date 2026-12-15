import * as THREE from "three";

/** Text drawn into a canvas, for sprites and labels. Height is fixed, width follows the text. */
export function makeTextTexture(
  text: string,
  font: string,
  { size = 64, weight = 700, color = "#e6ebff", glow = "rgba(120,140,255,0.9)" } = {},
): THREE.CanvasTexture {
  const pad = Math.round(size * 0.5);
  const cv = document.createElement("canvas");
  const ctx = cv.getContext("2d")!;
  ctx.font = `${weight} ${size}px ${font}`;
  const w = Math.ceil(ctx.measureText(text).width) + pad * 2;
  cv.width = w;
  cv.height = size + pad * 2;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = glow;
  ctx.shadowBlur = size * 0.35;
  ctx.fillStyle = color;
  ctx.fillText(text, w / 2, cv.height / 2);
  ctx.shadowBlur = 0;
  ctx.fillText(text, w / 2, cv.height / 2);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Flat rounded rectangle centred at the origin, with UVs running 0..1 across it. */
export function roundedRectGeometry(w: number, h: number, r: number, segments = 10): THREE.ShapeGeometry {
  const x = -w / 2;
  const y = -h / 2;
  const s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ShapeGeometry(s, segments);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - x) / w;
    uv[i * 2 + 1] = (pos.getY(i) - y) / h;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
}

/**
 * Runs `frame(seconds, delta)` on every animation frame while the canvas is on screen and the
 * tab is visible. With "reduce motion" turned on in the system it draws a single still frame.
 */
export function startLoop(canvas: HTMLCanvasElement, frame: (t: number, dt: number) => void): () => void {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t0 = performance.now();
  let last = t0;
  let raf = 0;
  let onScreen = true;
  let alive = true;

  const tick = (now: number) => {
    if (!alive) return;
    // rAF timestamps can be slightly earlier than performance.now() at start: clamp to zero
    const dt = Math.max(0, Math.min((now - last) / 1000, 0.1));
    last = Math.max(last, now);
    frame(Math.max(0, (now - t0) / 1000), dt);
    raf = onScreen && !document.hidden && !reduce ? requestAnimationFrame(tick) : 0;
  };
  const resume = () => {
    if (!raf && alive && onScreen && !document.hidden && !reduce) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    resume();
  });
  io.observe(canvas);
  document.addEventListener("visibilitychange", resume);
  raf = requestAnimationFrame(tick);

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    io.disconnect();
    document.removeEventListener("visibilitychange", resume);
  };
}

/** Frees every geometry, material and texture in the scene. */
export function disposeScene(scene: THREE.Object3D) {
  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    mesh.geometry?.dispose();
    const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    for (const m of mats) {
      for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
      if (m instanceof THREE.ShaderMaterial) {
        for (const u of Object.values(m.uniforms)) if (u.value instanceof THREE.Texture) u.value.dispose();
      }
      m.dispose();
    }
  });
}
