"use client";

import { LOCALE_NAMES, LOCALES, localePath, type Locale } from "@/lib/locales";
import { BASE_PATH } from "@/lib/site";
import { LANG_STORAGE_KEY } from "@/lib/lang-detect";

interface Props {
  locale: Locale;
  path: string;
  label: string;
}

export function LanguageSwitcher({ locale, path, label }: Props) {
  function change(next: Locale) {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      /* storage can be blocked; the choice still applies to this visit */
    }
    window.location.assign(BASE_PATH + localePath(next, path) + window.location.hash);
  }

  return (
    <label className="lang">
      <select aria-label={label} value={locale} onChange={(e) => change(e.target.value as Locale)}>
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {LOCALE_NAMES[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
