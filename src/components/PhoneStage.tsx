"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { canUse3D } from "@/lib/webgl";

/**
 * Frame for an app's phone. Shows the CSS phone (children) at once; where WebGL is available it
 * loads the 3D phone and swaps it in when the first frame is ready.
 */
export function PhoneStage({ app, iconUrl, children }: { app: "chuyou" | "worldtalk"; iconUrl: string; children: ReactNode }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || !canUse3D()) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    import("@/three/phone")
      .then(({ mountPhone }) => {
        if (cancelled) return;
        try {
          cleanup = mountPhone(cv, {
            app,
            iconUrl,
            font: getComputedStyle(document.body).fontFamily,
            rtl: document.documentElement.dir === "rtl",
          });
          requestAnimationFrame(() => !cancelled && setReady(true));
        } catch {
          // keep the CSS phone
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [app, iconUrl]);

  return (
    <div className={`phone-stage${ready ? " is-3d" : ""}`}>
      <canvas ref={ref} className="phone3d" aria-hidden="true" />
      {children}
    </div>
  );
}
