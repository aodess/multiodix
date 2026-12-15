import en from "@/locales/en.json";
import ru from "@/locales/ru.json";
import uk from "@/locales/uk.json";
import he from "@/locales/he.json";
import ar from "@/locales/ar.json";
import es from "@/locales/es.json";
import fr from "@/locales/fr.json";
import de from "@/locales/de.json";
import it from "@/locales/it.json";
import pt from "@/locales/pt.json";
import tr from "@/locales/tr.json";
import pl from "@/locales/pl.json";
import nl from "@/locales/nl.json";
import ro from "@/locales/ro.json";
import cs from "@/locales/cs.json";
import el from "@/locales/el.json";
import zh from "@/locales/zh.json";
import ja from "@/locales/ja.json";
import ko from "@/locales/ko.json";
import hi from "@/locales/hi.json";
import id from "@/locales/id.json";
import vi from "@/locales/vi.json";
import th from "@/locales/th.json";
import fa from "@/locales/fa.json";

export type Dictionary = typeof en;
export type MessageKey = keyof Dictionary;

const DICTIONARIES = {
  en, ru, uk, he, ar, es, fr, de, it, pt, tr, pl, nl, ro, cs, el, zh, ja, ko, hi, id, vi, th, fa,
} satisfies Record<string, Partial<Dictionary>>;

export type Locale = keyof typeof DICTIONARIES;

export const DEFAULT_LOCALE: Locale = "en";

/** Native names, shown in the language menu. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English", ru: "Русский", uk: "Українська", he: "עברית", ar: "العربية", es: "Español",
  fr: "Français", de: "Deutsch", it: "Italiano", pt: "Português", tr: "Türkçe", pl: "Polski",
  nl: "Nederlands", ro: "Română", cs: "Čeština", el: "Ελληνικά", zh: "中文", ja: "日本語",
  ko: "한국어", hi: "हिन्दी", id: "Bahasa Indonesia", vi: "Tiếng Việt", th: "ไทย", fa: "فارسی",
};

export const LOCALES = Object.keys(LOCALE_NAMES) as Locale[];

/** Locales served under their own path prefix (English lives at the root). */
export const PREFIXED_LOCALES = LOCALES.filter((l) => l !== DEFAULT_LOCALE);

const RTL = new Set<Locale>(["he", "ar", "fa"]);

export function isLocale(value: string): value is Locale {
  return value in DICTIONARIES;
}

export function direction(locale: Locale): "rtl" | "ltr" {
  return RTL.has(locale) ? "rtl" : "ltr";
}

export type Translate = (key: MessageKey) => string;

export function getTranslator(locale: Locale): Translate {
  const dict: Partial<Dictionary> = DICTIONARIES[locale];
  return (key) => dict[key] ?? en[key];
}

/** Path of a page in a given locale. `path` starts and ends with "/". */
export function localePath(locale: Locale, path = "/"): string {
  return locale === DEFAULT_LOCALE ? path : `/${locale}${path}`;
}
