import * as THREE from "three";
import { disposeScene, makeTextTexture, startLoop } from "./util";

export interface HeroOptions {
  words: string[];
  font: string;
  rtl: boolean;
}

/** Point sphere: speech waves travel across it and the side facing away is dimmed. */
const DOTS_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixel;
  attribute float aRand;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec3 n = normalize(position);
    float w1 = sin(dot(n, vec3(0.6, 0.8, 0.0)) * 9.0 - uTime * 1.6 + aRand * 0.6) * 0.5 + 0.5;
    float w2 = sin(dot(n, vec3(-0.7, 0.2, 0.68)) * 7.0 - uTime * 1.1) * 0.5 + 0.5;
    float w = pow(w1 * w2, 2.0);
    vec4 mv = modelViewMatrix * vec4(n * (1.0 + w * 0.05), 1.0);
    float facing = clamp(normalize(normalMatrix * n).z, 0.0, 1.0);
    vAlpha = (0.2 + 0.8 * facing) * (0.4 + 0.6 * w);
    vec3 base = mix(vec3(0.43, 0.52, 1.0), vec3(0.61, 0.36, 1.0), n.y * 0.5 + 0.5);
    vColor = mix(base, vec3(0.27, 0.89, 0.78), w);
    gl_PointSize = uSize * (0.6 + 1.0 * w + aRand * 0.35) * uPixel / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const DOT_FRAG = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, smoothstep(0.5, 0.0, d) * vAlpha);
  }
`;

const FRESNEL_VERT = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vN = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const CORE_FRAG = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    float f = pow(1.0 - max(dot(vN, vV), 0.0), 2.5);
    gl_FragColor = vec4(mix(vec3(0.016, 0.024, 0.07), vec3(0.22, 0.27, 0.85), f * 0.55), 1.0);
  }
`;
const ATMO_FRAG = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    float i = pow(clamp(-dot(vN, vV), 0.0, 1.0), 2.2) * 1.5;
    gl_FragColor = vec4(mix(vec3(0.42, 0.36, 1.0), vec3(0.27, 0.75, 1.0), i * 0.5) * i, i);
  }
`;

const STARS_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixel;
  attribute float aRand;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vAlpha = 0.25 + 0.5 * (0.5 + 0.5 * sin(uTime * (0.6 + aRand) + aRand * 40.0));
    gl_PointSize = (0.05 + aRand * 0.07) * uPixel / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const STARS_FRAG = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(0.81, 0.85, 1.0, smoothstep(0.5, 0.1, d) * vAlpha);
  }
`;

/** A light pulse runs along a tube; the tail fades behind it. */
const ARC_VERT = /* glsl */ `
  varying float vX;
  void main() {
    vX = uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const ARC_FRAG = /* glsl */ `
  uniform float uHead;
  uniform float uFade;
  uniform vec3 uColor;
  varying float vX;
  void main() {
    float d = uHead - vX;
    float pulse = step(0.0, d) * (1.0 - smoothstep(0.0, 0.38, d)) * 1.6;
    float trail = step(vX, uHead) * 0.22;
    gl_FragColor = vec4(uColor, (pulse + trail) * uFade);
  }
`;

const ARC_COLORS = [0x45e3c8, 0x9b7bff, 0x6f86ff];

interface Arc {
  mesh: THREE.Mesh<THREE.TubeGeometry, THREE.ShaderMaterial>;
  ping: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  born: number;
}

interface OrbitWord {
  sprite: THREE.Sprite;
  radius: number;
  angle: number;
  speed: number;
  plane: THREE.Quaternion;
  height: number;
}

function fibonacciSphere(count: number): Float32Array {
  const out = new Float32Array(count * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = golden * i;
    out[i * 3] = Math.cos(a) * r;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = Math.sin(a) * r;
  }
  return out;
}

function randomUnit(): THREE.Vector3 {
  const u = Math.random() * 2 - 1;
  const a = Math.random() * Math.PI * 2;
  const r = Math.sqrt(1 - u * u);
  return new THREE.Vector3(Math.cos(a) * r, u, Math.sin(a) * r);
}

/**
 * 3D hero: a globe of light points with translation arcs flying between places on its
 * surface, and "hello" in many languages orbiting it on tilted rings. Returns a cleanup function.
 */
export function mountHero(canvas: HTMLCanvasElement, opts: HeroOptions): () => void {
  const light = window.matchMedia("(max-width: 860px)").matches || (navigator.hardwareConcurrency || 8) <= 4;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !light, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  const root = new THREE.Group();
  const globe = new THREE.Group();
  root.add(globe);
  scene.add(root);
  globe.rotation.z = 0.32;

  // dark core: hides the back half of the dots and gives the globe a solid body
  globe.add(new THREE.Mesh(
    new THREE.SphereGeometry(0.975, 64, 48),
    new THREE.ShaderMaterial({ vertexShader: FRESNEL_VERT, fragmentShader: CORE_FRAG }),
  ));

  const dotCount = light ? 1700 : 3200;
  const dotGeo = new THREE.BufferGeometry();
  dotGeo.setAttribute("position", new THREE.BufferAttribute(fibonacciSphere(dotCount), 3));
  dotGeo.setAttribute("aRand", new THREE.BufferAttribute(Float32Array.from({ length: dotCount }, Math.random), 1));
  const dotMat = new THREE.ShaderMaterial({
    vertexShader: DOTS_VERT,
    fragmentShader: DOT_FRAG,
    uniforms: { uTime: { value: 0 }, uSize: { value: light ? 0.03 : 0.024 }, uPixel: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  globe.add(new THREE.Points(dotGeo, dotMat));

  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(1.24, 64, 48),
    new THREE.ShaderMaterial({
      vertexShader: FRESNEL_VERT,
      fragmentShader: ATMO_FRAG,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  root.add(atmo);

  // faint orbit rings
  const rings: THREE.Mesh[] = [];
  [[1.5, 1.25, 0.2], [1.82, 1.38, -0.35]].forEach(([r, tiltX, tiltZ]) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.0035, 6, 220),
      new THREE.MeshBasicMaterial({ color: 0x8ca0ff, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    ring.rotation.set(tiltX, 0, tiltZ);
    rings.push(ring);
    root.add(ring);
  });

  // stars far behind
  const starCount = light ? 500 : 1100;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const v = randomUnit().multiplyScalar(14 + Math.random() * 22);
    v.z = -Math.abs(v.z) - 4;
    starPos.set([v.x, v.y, v.z], i * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute("aRand", new THREE.BufferAttribute(Float32Array.from({ length: starCount }, Math.random), 1));
  const starMat = new THREE.ShaderMaterial({
    vertexShader: STARS_VERT,
    fragmentShader: STARS_FRAG,
    uniforms: { uTime: { value: 0 }, uPixel: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  scene.add(new THREE.Points(starGeo, starMat));

  // words on three tilted orbits
  const planes = [
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0.38, 0, 0.18)),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.22, 0, -0.3)),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0, 0.42)),
  ];
  // each ring gets its words spaced evenly and all of them move at the ring's speed, so they never bunch up
  const ringSpeeds = [0.1, -0.075, 0.06];
  const ringRadii = [1.42, 1.66, 1.9];
  const perRing = Math.ceil(opts.words.length / 3);
  const words: OrbitWord[] = opts.words.map((w, i) => {
    const ring = i % 3;
    const slot = Math.floor(i / 3);
    const tex = makeTextTexture(w, opts.font);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    const h = 0.12;
    sprite.scale.set(h * (tex.image.width / tex.image.height), h, 1);
    root.add(sprite);
    return {
      sprite,
      radius: ringRadii[ring],
      angle: (slot / perRing) * Math.PI * 2 + ring * 0.9,
      speed: ringSpeeds[ring],
      plane: planes[ring],
      height: 0,
    };
  });

  const arcs: Arc[] = [];
  let lastArc = 0;
  let colorIndex = 0;
  function spawnArc(t: number) {
    const a = randomUnit();
    let b = randomUnit();
    for (let k = 0; k < 6 && (a.angleTo(b) < 0.45 || a.angleTo(b) > 2.0); k++) b = randomUnit();
    const lift = 1.15 + a.angleTo(b) * 0.36;
    const mid = a.clone().add(b).normalize().multiplyScalar(lift);
    const curve = new THREE.QuadraticBezierCurve3(a.clone().multiplyScalar(1.01), mid, b.clone().multiplyScalar(1.01));
    const color = new THREE.Color(ARC_COLORS[colorIndex++ % ARC_COLORS.length]);
    const mesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 72, light ? 0.009 : 0.007, 6, false),
      new THREE.ShaderMaterial({
        vertexShader: ARC_VERT,
        fragmentShader: ARC_FRAG,
        uniforms: { uHead: { value: 0 }, uFade: { value: 1 }, uColor: { value: color } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const ping = new THREE.Mesh(
      new THREE.RingGeometry(0.8, 1, 40),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    ping.position.copy(b).multiplyScalar(1.012);
    ping.lookAt(b.clone().multiplyScalar(2));
    ping.scale.setScalar(0.001);
    globe.add(mesh, ping);
    arcs.push({ mesh, ping, born: t });
  }

  const pointer = new THREE.Vector2();
  const tilt = new THREE.Vector2();
  const onPointer = (e: PointerEvent) => {
    pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  function resize() {
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    if (!W || !H) return;
    const dpr = Math.min(window.devicePixelRatio || 1, light ? 1.5 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    const wide = W > 860;
    const outer = wide ? Math.min(W * 0.27, H * 0.42) : Math.min(W * 0.46, H * 0.25);
    const globePx = outer / 1.9;
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.aspect = W / H;
    camera.position.set(0, 0, H / 2 / half / globePx);
    const cx = wide ? (opts.rtl ? W * 0.27 : W * 0.73) : W * 0.5;
    const cy = wide ? H * 0.5 : H * 0.28;
    camera.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H);
    camera.updateProjectionMatrix();
    const pixel = (H * dpr) / 2 / half;
    dotMat.uniforms.uPixel.value = pixel;
    starMat.uniforms.uPixel.value = pixel;
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const tmp = new THREE.Vector3();
  const camDir = new THREE.Vector3();
  const stop = startLoop(canvas, (t, dt) => {
    dotMat.uniforms.uTime.value = t;
    starMat.uniforms.uTime.value = t;
    globe.rotation.y = t * 0.07;
    rings[0].rotation.z += dt * 0.05;
    rings[1].rotation.z -= dt * 0.035;

    tilt.lerp(pointer, Math.min(1, dt * 2));
    root.rotation.set(tilt.y * 0.12, tilt.x * 0.2, 0);

    if (t - lastArc > (light ? 0.55 : 0.32)) {
      lastArc = t;
      spawnArc(t);
    }
    for (let i = arcs.length - 1; i >= 0; i--) {
      const arc = arcs[i];
      const age = t - arc.born;
      const u = arc.mesh.material.uniforms;
      u.uHead.value = Math.min(age / 1.5, 1.4);
      u.uFade.value = age < 2.0 ? 1 : Math.max(0, 1 - (age - 2.0) / 0.8);
      const pingAge = age - 1.45;
      if (pingAge > 0) {
        const k = Math.min(pingAge / 0.9, 1);
        arc.ping.scale.setScalar(0.01 + k * 0.12);
        arc.ping.material.opacity = (1 - k) * 0.9;
      }
      if (age > 2.8) {
        globe.remove(arc.mesh, arc.ping);
        arc.mesh.geometry.dispose();
        arc.mesh.material.dispose();
        arc.ping.geometry.dispose();
        arc.ping.material.dispose();
        arcs.splice(i, 1);
      }
    }

    camDir.copy(camera.position).normalize();
    for (const w of words) {
      const a = w.angle + w.speed * t;
      tmp.set(Math.cos(a) * w.radius, w.height, Math.sin(a) * w.radius).applyQuaternion(w.plane);
      w.sprite.position.copy(tmp);
      const front = tmp.dot(camDir) / w.radius; // -1 behind, 1 in front
      (w.sprite.material as THREE.SpriteMaterial).opacity = 0.18 + 0.82 * ((front + 1) / 2) ** 1.4;
    }

    renderer.render(scene, camera);
  });

  return () => {
    stop();
    ro.disconnect();
    window.removeEventListener("pointermove", onPointer);
    disposeScene(scene);
    renderer.dispose();
  };
}
