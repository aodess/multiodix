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
      <span className="tech-sr" id="tech-orbit-help">Two rings rotate in opposite directions. Drag either ring or use the left and right arrow keys to explore. Space pauses or resumes rotation.</span>
      {[0, 1].map((row) => <svg key={row} className="tech-ring tech-ring-back" data-tech-ring={row} aria-hidden="true"><path className="tech-ring-glow" /><path className="tech-ring-line" /></svg>)}
      <div className="tech-planet" aria-hidden="true"><canvas data-tech-globe /></div>
      {[0, 1].map((row) => <svg key={row} className="tech-ring tech-ring-front" data-tech-ring={row} aria-hidden="true"><path className="tech-ring-glow" /><path className="tech-ring-line" /></svg>)}
      <ul className="techs" data-tech-list aria-label="Technology orbit">
        {TECH.map((item, index) => {
          // Both rows have four plates in the static fallback. No duplicate DOM nodes.
          const row = index % 2;
          const laneIndex = Math.floor(index / 2);
          const laneLength = Math.ceil((TECH.length - row) / 2);
          const virtual = laneIndex >= laneLength - 1 ? laneIndex - laneLength : laneIndex;
          const shown = virtual >= -1 && virtual <= 2;
          const angle = -Math.PI / 2 + (virtual + 2) * Math.PI / 2;
          const depth = (Math.sin(angle) + 1) / 2;
          return (
            <li key={item.name} hidden={!shown} style={{
              "--cd": item.color,
              "--cl": item.light,
              left: `${50 + 34 * Math.cos(angle)}%`,
              top: `${50 + (row === 0 ? -17 : 17) + 14 * Math.sin(angle)}%`,
              transform: `translate(-50%, -50%) scale(${0.79 + depth * 0.23})`,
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
