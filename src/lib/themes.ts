/**
 * Site colours offered in the accessibility panel (owner, 19.12.2026), from dark to light.
 * The colours themselves are tokens in globals.css (html[data-a11y-theme=…]); here only what the
 * panel swatches and the early <head> script need: the background and the text colour of each.
 * "graphite" is the default (owner, 19.12.2026 17:48) and is not stored.
 */
export const THEMES = [
  { key: "night", bg: "#06070c", ink: "#ede6d8" },
  { key: "indigo", bg: "#0b1232", ink: "#eef0fb" },
  { key: "graphite", bg: "#222429", ink: "#f0ede7" },
  { key: "mist", bg: "#e8ebf2", ink: "#141824" },
  { key: "sand", bg: "#f3ede3", ink: "#1f1a14" },
  { key: "white", bg: "#ffffff", ink: "#10121a" },
] as const;

export const DEFAULT_THEME = "graphite";

export type ThemeKey = (typeof THEMES)[number]["key"];

/** Background of each theme, for the browser's own bar colour (meta theme-color). */
export const THEME_BG: Record<string, string> = Object.fromEntries(THEMES.map((t) => [t.key, t.bg]));
