import type React from "react";
import { asset } from "@/lib/site";
import { TECH, TECH_RINGS, TECH_SPRITE } from "@/content/tech-icons";

/** Technology orbit on the home page: static HTML; the planet, the rings and dragging run in site.js (data-tech-orbit). */
export function TechCarousel() {
  const rings = Array.from({ length: TECH_RINGS }, (_, row) => row);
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
      <span className="tech-sr" id="tech-orbit-help">Three rings of technologies rotate around a planet. Drag any ring or use the left and right arrow keys to explore. Space pauses or resumes rotation.</span>
      {rings.map((row) => <svg key={row} className="tech-ring tech-ring-back" data-tech-ring={row} aria-hidden="true"><path /></svg>)}
      <div className="tech-planet" aria-hidden="true"><canvas data-tech-globe /></div>
      {rings.map((row) => <svg key={row} className="tech-ring tech-ring-front" data-tech-ring={row} aria-hidden="true"><path /></svg>)}
      <ul className="techs" data-tech-list aria-label="Technology orbit">
        {TECH.map((item, index) => {
          // Without scripts: the first four plates of every ring, standing still.
          const row = index % TECH_RINGS;
          const place = Math.floor(index / TECH_RINGS);
          const angle = Math.PI / 4 + (place * Math.PI) / 2 + (row % 2) * (Math.PI / 4);
          return (
            <li key={item.id} hidden={place > 3} style={{
              "--b": item.bg,
              "--f": item.ink,
              left: `${50 + 36 * Math.cos(angle)}%`,
              top: `${50 + (row - 1) * 28 + 9 * Math.sin(angle)}%`,
              transform: `translate(-50%, -50%) scale(${0.9 + 0.1 * Math.sin(angle)})`,
              zIndex: Math.round(100 + Math.sin(angle) * 45),
            } as React.CSSProperties}>
              <button className="tech-card" type="button" tabIndex={-1} data-tech-name={item.name} data-tech-description={item.about} aria-label={`Bring ${item.name} to the front`}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><use href={`${asset(TECH_SPRITE)}#${item.id}`} /></svg>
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
