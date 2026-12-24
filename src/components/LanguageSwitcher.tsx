import { LOCALE_NAMES, LOCALES, type Locale } from "@/lib/locales";
import { BASE_PATH } from "@/lib/site";

interface Props {
  locale: Locale;
  path: string;
  label: string;
}

/** The language menu: a small long chip (globe, language code, arrow) with the real select laid over it. Choosing a language is handled by src/client/site.js (it reads the data attributes). */
export function LanguageSwitcher({ locale, path, label }: Props) {
  return (
    <label className="lang hchip">
      <svg className="globe" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6" /><path d="M3.6 12h16.8M12 3.4c2.4 2.4 3.6 5.3 3.6 8.6s-1.2 6.2-3.6 8.6c-2.4-2.4-3.6-5.3-3.6-8.6S9.6 5.8 12 3.4Z" /></svg>
      <span className="lang-code" aria-hidden="true">{locale}</span>
      <svg className="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5" /></svg>
      <select aria-label={label} defaultValue={locale} data-lang-path={path} data-base={BASE_PATH} autoComplete="off">
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {LOCALE_NAMES[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
