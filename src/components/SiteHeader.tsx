import Link from "next/link";
import { localePath, type Locale, type Translate } from "@/lib/i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

interface Props {
  locale: Locale;
  t: Translate;
  /** Page path without the locale prefix, used by the language menu. */
  path: string;
  /** Home page shows section links; other pages show a link back to the apps. */
  variant?: "home" | "page";
}

export function SiteHeader({ locale, t, path, variant = "page" }: Props) {
  const home = localePath(locale, "/");
  return (
    <header className="top">
      <div className="wrap">
        <Link className="brand" href={home} aria-label="Multiodix">
          <Logo />
          Multiodix
        </Link>
        <nav className="links">
          {variant === "home" ? (
            <>
              <a href="#apps">{t("nav.apps")}</a>
              <a href={localePath(locale, "/services/")}>{t("sv.nav")}</a>
              <a href="#tech">{t("nav.tech")}</a>
              <a href="#contact">{t("nav.contact")}</a>
            </>
          ) : (
            <>
              <Link href={`${home}#apps`}>{t("app.back")}</Link>
              {path !== "/services/" && <a href={localePath(locale, "/services/")}>{t("sv.nav")}</a>}
            </>
          )}
        </nav>
        <LanguageSwitcher locale={locale} path={path} label={t("lang.label")} />
      </div>
    </header>
  );
}
