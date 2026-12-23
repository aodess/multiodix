import { LOCALE_NAMES, LOCALES, type Locale } from "@/lib/locales";
import { BASE_PATH } from "@/lib/site";

interface Props {
  locale: Locale;
  path: string;
  label: string;
}

/** The language menu. Choosing a language is handled by src/client/site.js (it reads the data attributes). */
export function LanguageSwitcher({ locale, path, label }: Props) {
  return (
    <label className="lang">
      <span className="lang-code" aria-hidden="true">{locale}</span>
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
