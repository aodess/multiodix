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

import type { Locale } from "./locales";

export * from "./locales";

export type Dictionary = typeof en;
export type MessageKey = keyof Dictionary;

const DICTIONARIES: Record<Locale, Partial<Dictionary>> = {
  en, ru, uk, he, ar, es, fr, de, it, pt, tr, pl, nl, ro, cs, el, zh, ja, ko, hi, id, vi, th, fa,
};

export type Translate = (key: MessageKey) => string;

export function getTranslator(locale: Locale): Translate {
  const dict = DICTIONARIES[locale];
  return (key) => dict[key] ?? en[key];
}
