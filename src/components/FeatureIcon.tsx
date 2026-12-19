const PATHS: Record<string, string> = {
  rt: "M13 2 4 14h7l-1 8 9-12h-7l1-8z",
  dev: "M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm3 17h2",
  priv: "M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5l-8-3zm-3 10 2 2 4-4",
  mic: "M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3zm7 9a7 7 0 0 1-14 0m7 7v4",
  chat: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12zM8 11h8M8 14h5",
  feed: "M4 4h16v16H4zM4 9h16M9 9v11",
  radar: "M12 12 19 5M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m1 5a1 1 0 1 1-2 0 1 1 0 0 1 2 0",
  free: "M20 12v9H4v-9M2 7h20v5H2zM12 21V7m0 0H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zm0 0h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm13 10v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  ear: "M6 8.5a6 6 0 1 1 12 0c0 4-4 5-4 9a3 3 0 0 1-5.5 1.6M9.5 8.5a2.5 2.5 0 0 1 5 0",
  bolt: "M13 2 4 14h7l-1 8 9-12h-7l1-8z",
  key: "M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4",
  code: "m16 18 6-6-6-6M8 6l-6 6 6 6M14 4l-4 16",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-16v6l4 2",
  pay: "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM2 10h20M6 15h4",
  lang: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-9 10h18M12 2c2.8 2.9 4 6.4 4 10s-1.2 7.1-4 10c-2.8-2.9-4-6.4-4-10s1.2-7.1 4-10z",
};

export type FeatureIconName = keyof typeof PATHS;

export function FeatureIcon({ name }: { name: FeatureIconName }) {
  return (
    <div className="ic">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={PATHS[name]} />
      </svg>
    </div>
  );
}
