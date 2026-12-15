const PATHS: Record<string, string> = {
  rt: "M13 2 4 14h7l-1 8 9-12h-7l1-8z",
  dev: "M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm3 17h2",
  priv: "M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5l-8-3zm-3 10 2 2 4-4",
  lang: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-9 10h18M12 2c2.8 2.9 4 6.4 4 10s-1.2 7.1-4 10c-2.8-2.9-4-6.4-4-10s1.2-7.1 4-10z",
};

export function FeatureIcon({ name }: { name: keyof typeof PATHS }) {
  return (
    <div className="ic">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={PATHS[name]} />
      </svg>
    </div>
  );
}
