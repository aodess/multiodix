import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { chuyouPainter, worldtalkPainter } from "./screens";
import { disposeScene, makeTextTexture, roundedRectGeometry, startLoop } from "./util";

export interface PhoneOptions {
  app: "chuyou" | "worldtalk";
  iconUrl: string;
  font: string;
  rtl: boolean;
}

const BODY_W = 1;
const BODY_H = 2.06;
const BODY_D = 0.1;

/** Soft light band that slides over the glass as the phone turns. */
const GLARE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const GLARE_FRAG = /* glsl */ `
  uniform float uShift;
  varying vec2 vUv;
  void main() {
    float band = vUv.x * 0.8 + vUv.y * 0.45 - uShift;
    float a = smoothstep(0.0, 0.18, band) * (1.0 - smoothstep(0.18, 0.42, band));
    gl_FragColor = vec4(vec3(1.0), a * 0.13);
  }
`;

/**
 * 3D phone for an app page: a metal-and-glass phone that floats and follows the pointer, with
 * the app's screen running live on it and app-specific 3D elements around it.
 */
export function mountPhone(canvas: HTMLCanvasElement, opts: PhoneOptions): () => void {
  const light = (navigator.hardwareConcurrency || 8) <= 4;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;
  scene.environmentIntensity = 1.25;
  envScene.dispose?.();
  pmrem.dispose();

  const accent = opts.app === "chuyou" ? 0xf4ff1a : 0xc6f2dc;
  const rim = new THREE.DirectionalLight(opts.app === "chuyou" ? 0x5b7bff : 0xf5c4a8, 2.2);
  rim.position.set(-3, 2, -2);
  scene.add(rim);
  const key = new THREE.DirectionalLight(0xffffff, 0.8);
  key.position.set(2, 3, 4);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  const phone = new THREE.Group();
  scene.add(phone);

  // body
  phone.add(new THREE.Mesh(
    new RoundedBoxGeometry(BODY_W, BODY_H, BODY_D, 8, 0.14),
    new THREE.MeshPhysicalMaterial({
      color: opts.app === "chuyou" ? 0x3a4680 : 0x3a4550,
      metalness: 0.9,
      roughness: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.18,
    }),
  ));
  // side buttons
  const btnMat = new THREE.MeshPhysicalMaterial({ color: 0x2b3350, metalness: 0.95, roughness: 0.25 });
  ([[-1, 0.52, 0.16], [-1, 0.3, 0.16], [1, 0.42, 0.26]] as const).forEach(([side, y, h]) => {
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.03, h, 0.045, 3, 0.012), btnMat);
    b.position.set((side * BODY_W) / 2, y, 0);
    phone.add(b);
  });
  // black glass
  const front = BODY_D / 2;
  const glass = new THREE.Mesh(
    roundedRectGeometry(0.955, 2.015, 0.125),
    new THREE.MeshPhysicalMaterial({ color: 0x020203, metalness: 0, roughness: 0.06, clearcoat: 1 }),
  );
  glass.position.z = front + 0.0008;
  phone.add(glass);

  // live screen
  const screenW = 0.9;
  const screenH = 1.95;
  const hi = !light && Math.min(window.devicePixelRatio || 1, 2) > 1;
  const sc = document.createElement("canvas");
  sc.width = hi ? 600 : 420;
  sc.height = Math.round(sc.width * (screenH / screenW));
  const sctx = sc.getContext("2d")!;
  const icon = new Image();
  icon.src = opts.iconUrl;
  const paint = opts.app === "chuyou" ? chuyouPainter(icon, opts.font) : worldtalkPainter(icon, opts.font);
  const screenTex = new THREE.CanvasTexture(sc);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = 8;
  const screen = new THREE.Mesh(
    roundedRectGeometry(screenW, screenH, 0.1),
    new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }),
  );
  screen.position.z = front + 0.0016;
  phone.add(screen);

  const glareMat = new THREE.ShaderMaterial({
    vertexShader: GLARE_VERT,
    fragmentShader: GLARE_FRAG,
    uniforms: { uShift: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const glare = new THREE.Mesh(roundedRectGeometry(0.955, 2.015, 0.125), glareMat);
  glare.position.z = front + 0.0024;
  phone.add(glare);

  // app-specific 3D surroundings
  const extras = new THREE.Group();
  scene.add(extras);
  const waves: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>[] = [];
  const bubbles: { group: THREE.Group; angle: number; radius: number; y: number; speed: number }[] = [];
  if (opts.app === "chuyou") {
    for (let i = 0; i < 5; i++) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.985, 1, 128),
        new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
      );
      ring.position.set(0, 0.35, -0.35);
      waves.push(ring);
      extras.add(ring);
    }
  } else {
    const words: [string, number][] = [["Hola", 0xc6f2dc], ["Hello", 0xf5c4a8], ["Привет", 0xc6f2dc], ["שלום", 0xf5c4a8]];
    words.forEach(([w, color], i) => {
      const group = new THREE.Group();
      const tex = makeTextTexture(w, opts.font, { size: 56, weight: 800, color: "#141a22", glow: "rgba(0,0,0,0)" });
      const aspect = tex.image.width / tex.image.height;
      const h = 0.15;
      const bw = h * aspect * 0.78 + 0.08;
      const body = new THREE.Mesh(
        new RoundedBoxGeometry(bw, 0.2, 0.05, 4, 0.024),
        new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0, envMapIntensity: 0.35, toneMapped: false }),
      );
      group.add(body);
      const label = new THREE.Mesh(new THREE.PlaneGeometry(h * aspect * 0.78, h * 0.78), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
      label.position.z = 0.0265;
      group.add(label);
      extras.add(group);
      bubbles.push({ group, angle: (i / words.length) * Math.PI * 2, radius: 0.88 + (i % 2) * 0.12, y: -0.6 + i * 0.4, speed: 0.22 + i * 0.03 });
    });
  }

  const pointer = new THREE.Vector2();
  const tilt = new THREE.Vector2();
  const onPointer = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    pointer.set(
      THREE.MathUtils.clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1.5, 1.5),
      THREE.MathUtils.clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1.5, 1.5),
    );
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  function resize() {
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    if (!W || !H) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, light ? 1.5 : 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // keep the phone plus a margin in view whatever the frame's shape
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const needH = 2.45;
    const needW = opts.app === "worldtalk" ? 2.35 : 1.75;
    camera.position.set(0, 0, Math.max(needH / 2 / half, needW / 2 / half / camera.aspect));
    camera.updateProjectionMatrix();
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const dir = opts.rtl ? -1 : 1;
  let lastPaint = -1;
  const stop = startLoop(canvas, (t, dt) => {
    if (t - lastPaint > 1 / 40) {
      lastPaint = t;
      paint(sctx, t);
      screenTex.needsUpdate = true;
    }

    tilt.lerp(pointer, Math.min(1, dt * 3));
    phone.rotation.y = dir * -0.36 + Math.sin(t * 0.45) * 0.12 + tilt.x * 0.3;
    phone.rotation.x = 0.06 + Math.sin(t * 0.6) * 0.04 + tilt.y * 0.16;
    phone.rotation.z = dir * 0.03 + Math.sin(t * 0.35) * 0.015;
    phone.position.y = Math.sin(t * 0.8) * 0.05;
    glareMat.uniforms.uShift.value = 0.25 + phone.rotation.y * 0.9 + Math.sin(t * 0.3) * 0.1;

    waves.forEach((ring, i) => {
      const k = (t * 0.32 + i / waves.length) % 1;
      ring.scale.setScalar(0.45 + k * 1.15);
      ring.material.opacity = Math.sin(k * Math.PI) * 0.55;
      ring.rotation.set(tilt.y * 0.15, tilt.x * 0.25, 0);
    });
    bubbles.forEach((b) => {
      const a = b.angle + t * b.speed;
      b.group.position.set(Math.cos(a) * b.radius, b.y + Math.sin(t * 0.9 + b.angle) * 0.06, Math.sin(a) * b.radius * 0.55 - 0.05);
      b.group.rotation.set(0, Math.sin(a) * 0.35, Math.sin(t + b.angle) * 0.06);
    });

    renderer.render(scene, camera);
  });

  return () => {
    stop();
    ro.disconnect();
    window.removeEventListener("pointermove", onPointer);
    disposeScene(scene);
    scene.environment?.dispose();
    renderer.dispose();
  };
}
