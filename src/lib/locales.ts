/**
 * The list of languages and helpers that need no texts.
 * Client components import from here, so the browser does not download all 24 dictionaries;
 * the texts themselves live in `i18n.ts` and are used only when pages are built.
 */

/** Native names, shown in the language menu. */
export const LOCALE_NAMES = {
  en: "English", ru: "Русский", uk: "Українська", he: "עברית", ar: "العربية", es: "Español",
  fr: "Français", de: "Deutsch", it: "Italiano", pt: "Português", tr: "Türkçe", pl: "Polski",
  nl: "Nederlands", ro: "Română", cs: "Čeština", el: "Ελληνικά", zh: "中文", ja: "日本語",
  ko: "한국어", hi: "हिन्दी", id: "Bahasa Indonesia", vi: "Tiếng Việt", th: "ไทย", fa: "فارسی",
} as const;

export type Locale = keyof typeof LOCALE_NAMES;

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALES = Object.keys(LOCALE_NAMES) as Locale[];

/** Locales served under their own path prefix (English lives at the root). */
export const PREFIXED_LOCALES = LOCALES.filter((l) => l !== DEFAULT_LOCALE);

const RTL = new Set<Locale>(["he", "ar", "fa"]);

export function isLocale(value: string): value is Locale {
  return value in LOCALE_NAMES;
}

export function direction(locale: Locale): "rtl" | "ltr" {
  return RTL.has(locale) ? "rtl" : "ltr";
}

/** Path of a page in a given locale. `path` starts and ends with "/". */
export function localePath(locale: Locale, path = "/"): string {
  return locale === DEFAULT_LOCALE ? path : `/${locale}${path}`;
}
