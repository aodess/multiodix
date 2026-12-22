import type React from "react";
import { TECH } from "@/content/tech-icons";
import { TECH_COPY } from "@/content/tech-copy";
import { TechLogo } from "./TechLogo";

/** Static HTML; src/client/site.js handles rotation without shipping a framework. */
export function TechCarousel() {
  // The owner wants the original English names on every language version.
  const copy = TECH_COPY;
  return (
    <div
      className="tech-deck reveal"
      data-tech-carousel
      data-pause-label={copy.pause}
      data-play-label={copy.play}
      role="region"
      aria-roledescription="carousel"
      aria-label="Technologies and platforms"
      lang="en"
      dir="ltr"
    >
      <div className="tech-deck-head">
        <span className="tech-deck-title">Technology <span>+ platforms</span></span>
        <span className="tech-deck-count" data-tech-page aria-live="off">1 / {Math.ceil(TECH.length / 10)}</span>
        <div className="tech-controls">
          <button type="button" data-tech-step="-1" aria-label="Previous technologies" title="Previous technologies" aria-controls="hero-technologies">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg>
          </button>
          <button type="button" data-tech-toggle aria-label={copy.pause} title={copy.pause} aria-controls="hero-technologies">
            <svg className="tech-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12" /></svg>
            <svg className="tech-play" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 10 7-10 7Z" /></svg>
          </button>
          <button type="button" data-tech-step="1" aria-label="Next technologies" title="Next technologies" aria-controls="hero-technologies">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg>
          </button>
        </div>
      </div>
      <ul className="techs" id="hero-technologies" data-tech-list>
        {TECH.map((item, index) => (
          <li key={item.name} hidden={index >= 10} style={{ "--cd": item.color, "--cl": item.light } as React.CSSProperties}>
            <button
              className="tech-card"
              type="button"
              aria-pressed="false"
              aria-describedby="tech-detail"
              data-tech-name={item.name}
              data-tech-description={copy.descriptions[item.name]}
              title={`${item.name} — ${copy.descriptions[item.name]}`}
            >
              <TechLogo item={item} />
              <span className="tech-name">{item.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="tech-detail" id="tech-detail" data-tech-detail data-hint={copy.hint} aria-live="polite" aria-atomic="true">
        <strong data-tech-detail-name hidden />
        <span data-tech-detail-text>{copy.hint}</span>
      </p>
    </div>
  );
}
