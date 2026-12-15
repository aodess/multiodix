export function Logo({ size = 26 }: { size?: number }) {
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
    </svg>
  );
}
