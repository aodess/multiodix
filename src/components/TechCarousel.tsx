import type React from "react";
import { TECH } from "@/content/tech-icons";
import { TECH_COPY } from "@/content/tech-copy";
import { TechLogo } from "./TechLogo";

/** Static HTML. The WorldTalk planet and its draggable orbit run in site.js. */
export function TechCarousel() {
  return (
    <div
      className="tech-orbit"
      data-tech-orbit
      role="region"
      aria-roledescription="carousel"
      aria-label="Technologies and platforms"
      aria-describedby="tech-orbit-help"
      tabIndex={0}
      lang="en"
      dir="ltr"
    >
      <span className="tech-sr" id="tech-orbit-help">Drag to rotate. Use the left and right arrow keys to explore technologies. Space pauses or resumes rotation.</span>
      <svg className="tech-ring tech-ring-back" aria-hidden="true"><path className="tech-ring-glow" /><path className="tech-ring-line" /></svg>
      <div className="tech-planet" aria-hidden="true"><canvas data-tech-globe /></div>
      <svg className="tech-ring tech-ring-front" aria-hidden="true"><path className="tech-ring-glow" /><path className="tech-ring-line" /></svg>
      <ul className="techs" data-tech-list aria-label="Technology orbit">
        {TECH.map((item, index) => {
          // A bounded, already-positioned fallback before JS starts. Swift is in front.
          const virtual = index >= TECH.length - 2 ? index - TECH.length : index;
          const shown = virtual >= -2 && virtual <= 3;
          const angle = -Math.PI / 2 + (virtual + 3) * Math.PI / 3;
          const depth = (Math.sin(angle) + 1) / 2;
          return (
            <li key={item.name} hidden={!shown} style={{
              "--cd": item.color,
              "--cl": item.light,
              left: `${50 + 34 * Math.cos(angle)}%`,
              top: `${50 + 26 * Math.sin(angle)}%`,
              transform: `translate(-50%, -50%) scale(${0.72 + depth * 0.32})`,
              zIndex: Math.round(100 + Math.sin(angle) * 45),
            } as React.CSSProperties}>
              <button
                className="tech-card"
                type="button"
                tabIndex={-1}
                data-tech-name={item.name}
                data-tech-description={TECH_COPY.descriptions[item.name]}
                aria-label={`Bring ${item.name} to the front`}
              >
                <TechLogo item={item} />
                <span className="tech-name">{item.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <span className="tech-sr" data-tech-status aria-live="polite" aria-atomic="true" />
    </div>
  );
}
