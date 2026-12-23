/** The company mark: a planet with two orbits. `live` adds two moons that fly along the orbits (faster while the page scrolls). */
export function Logo({ size = 26, live = false }: { size?: number; live?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id="mx-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4f6bff" />
          <stop offset=".6" stopColor="#9b5cff" />
          <stop offset="1" stopColor="#45e3c8" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="5" fill="url(#mx-logo)" />
      <ellipse cx="16" cy="16" rx="14" ry="6" fill="none" stroke="url(#mx-logo)" strokeWidth="1.6" transform="rotate(-25 16 16)" />
      <ellipse cx="16" cy="16" rx="14" ry="6" fill="none" stroke="url(#mx-logo)" strokeWidth="1.6" opacity=".55" transform="rotate(35 16 16)" />
      {live && (
        <>
          <g transform="translate(16 16) rotate(-25) scale(1 .43)"><g className="moon"><ellipse cx="14" cy="0" rx="2.1" ry="4.2" fill="#ffb648" /></g></g>
          <g transform="translate(16 16) rotate(35) scale(1 .43)"><g className="moon moon-2"><ellipse cx="-14" cy="0" rx="1.6" ry="3.2" fill="#45e3c8" /></g></g>
        </>
      )}
    </svg>
  );
}
