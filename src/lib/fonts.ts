import type { Locale } from "./locales";
import { asset } from "./site";
import ranges from "./font-ranges.json";

/**
 * Fonts of the site. The files in public/fonts/ are made by scripts/build-fonts.py:
 * one file per font and language group, so a page needs two files (headings + text) and both are
 * preloaded. Text is drawn once, already in its final font: no jump from a system font.
 *
 * Font families (the stacks that use them are in globals.css):
 *   MX Display Latin / MX Text Latin   Science Gothic / Manrope for Latin-script languages
 *   MX Display Cyr / MX Text Cyr       the same fonts as one file with Cyrillic + basic Latin (ru, uk)
 *   MX Display Ext / MX Text Ext       one file with extended Latin (tr, pl, ro, cs, vi)
 *   MX Text Greek                      Manrope with Greek + basic Latin (el)
 *   MX Mono                            JetBrains Mono, basic Latin only: technology names in the home hero
 *   MX Display Mixed / MX Text Mixed   Latin and Cyrillic files chosen per character: policy pages,
 *                                      which hold English and Russian text on one page
 *   MX Hebrew, MX Arabic, MX Devanagari, MX Thai   script fonts, limited to their script
 * A family never falls through to another language's file, so the menu with 24 language names
 * does not make the browser download fonts for all of them.
 */
const VERSION = "v2";

const file = (name: string) => asset(`/fonts/${name}-${VERSION}.woff2`);

const HEBREW = "U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F";
const ARABIC = "U+0600-06FF,U+0750-077F,U+08A0-08FF,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC";
const DEVANAGARI = "U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20B9,U+25CC,U+A8E0-A8FF";
const THAI = "U+0E01-0E5B,U+200C-200D,U+25CC";
/** For the stand-in system fonts below. */
const LATIN_AND_CYRILLIC = "U+0020-007E,U+00A0-00FF,U+0400-045F,U+2010-2026";

interface Face {
  family: string;
  file: string;
  weight: string;
  range?: string;
}

const DISPLAY_WEIGHT = "600 800";
const TEXT_WEIGHT = "400 800";

const FACES: Face[] = [
  { family: "MX Display Latin", file: "display-latin", weight: DISPLAY_WEIGHT },
  { family: "MX Display Cyr", file: "display-cyrillic", weight: DISPLAY_WEIGHT },
  { family: "MX Display Ext", file: "display-latin-ext", weight: DISPLAY_WEIGHT },
  { family: "MX Display Mixed", file: "display-latin", weight: DISPLAY_WEIGHT, range: ranges["display-latin"] },
  { family: "MX Display Mixed", file: "display-cyrillic", weight: DISPLAY_WEIGHT, range: ranges["display-cyrillic"] },
  { family: "MX Text Latin", file: "text-latin", weight: TEXT_WEIGHT },
  { family: "MX Text Cyr", file: "text-cyrillic", weight: TEXT_WEIGHT },
  { family: "MX Text Ext", file: "text-latin-ext", weight: TEXT_WEIGHT },
  { family: "MX Text Greek", file: "text-greek", weight: TEXT_WEIGHT },
  { family: "MX Text Mixed", file: "text-latin", weight: TEXT_WEIGHT, range: ranges["text-latin"] },
  { family: "MX Text Mixed", file: "text-cyrillic", weight: TEXT_WEIGHT, range: ranges["text-cyrillic"] },
  { family: "MX Hebrew", file: "hebrew-400", weight: "400", range: HEBREW },
  { family: "MX Hebrew", file: "hebrew-600", weight: "600", range: HEBREW },
  { family: "MX Hebrew", file: "hebrew-700", weight: "700", range: HEBREW },
  { family: "MX Arabic", file: "arabic", weight: TEXT_WEIGHT, range: ARABIC },
  { family: "MX Devanagari", file: "devanagari", weight: TEXT_WEIGHT, range: DEVANAGARI },
  { family: "MX Thai", file: "thai-600", weight: "600", range: THAI },
  { family: "MX Thai", file: "thai-700", weight: "700", range: THAI },
  { family: "MX Mono", file: "mono-latin", weight: "400", range: "U+0020-007E" },
];

/**
 * Stand-ins shown only if a font has not arrived after three seconds: a system font stretched to the
 * same width, so the lines break in the same places and nothing moves when the real font comes.
 */
const FALLBACKS = `
@font-face{font-family:"MX Display Fallback";src:local("Arial Bold"),local("Arial-BoldMT"),local("Helvetica Neue Bold"),local("HelveticaNeue-Bold");font-weight:600 800;size-adjust:125%;unicode-range:${LATIN_AND_CYRILLIC}}
@font-face{font-family:"MX Text Fallback";src:local("Arial"),local("ArialMT"),local("Helvetica Neue"),local("HelveticaNeue");font-weight:400 800;size-adjust:102%;unicode-range:${LATIN_AND_CYRILLIC}}`;

/** The @font-face rules, placed inline in <head> so the browser knows the fonts before any other file arrives. */
export const FONT_FACE_CSS =
  FACES.map(
    (f) =>
      `@font-face{font-family:"${f.family}";src:url(${file(f.file)}) format("woff2");font-weight:${f.weight};font-style:normal;font-display:block${f.range ? `;unicode-range:${f.range}` : ""}}`,
  ).join("\n") + FALLBACKS;

const LATIN_PAIR = ["display-latin", "text-latin"];
const CYRILLIC_PAIR = ["display-cyrillic", "text-cyrillic"];
const LATIN_EXT_PAIR = ["display-latin-ext", "text-latin-ext"];

/** Files a page in each language needs for its first screen. Languages not listed use the Latin pair. */
const PRELOAD: Partial<Record<Locale, string[]>> = {
  ru: CYRILLIC_PAIR,
  uk: CYRILLIC_PAIR,
  tr: LATIN_EXT_PAIR,
  pl: LATIN_EXT_PAIR,
  ro: LATIN_EXT_PAIR,
  cs: LATIN_EXT_PAIR,
  vi: LATIN_EXT_PAIR,
  el: ["display-latin", "text-greek"],
  he: [...LATIN_PAIR, "hebrew-400", "hebrew-700"],
  ar: [...LATIN_PAIR, "arabic"],
  fa: [...LATIN_PAIR, "arabic"],
  hi: [...LATIN_PAIR, "devanagari"],
  th: [...LATIN_PAIR, "thai-700"],
};

/** The mono font is used only on the home page (technology names in the hero), so only that page preloads it. */
export const MONO_FONT = file("mono-latin");

export function fontPreloads(locale: Locale): string[] {
  return (PRELOAD[locale] ?? LATIN_PAIR).map(file);
}
