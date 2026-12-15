/**
 * Whether to load the 3D scenes. Skipped with ?flat in the address, when the system asks for reduced motion, on devices
 * with very little memory, and where WebGL is unavailable. Kept free of three.js so the check
 * itself costs nothing.
 */
export function canUse3D(): boolean {
  if (typeof window === "undefined") return false;
  // ?flat in the address shows the 2D version, for comparing the two
  if (new URLSearchParams(window.location.search).has("flat")) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (memory !== undefined && memory < 2) return false;
  try {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2") ?? probe.getContext("webgl");
    if (!gl) return false;
    (gl as WebGLRenderingContext).getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
