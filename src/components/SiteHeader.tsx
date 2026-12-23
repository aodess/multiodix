import type React from "react";
import Link from "next/link";
import { localePath, type Locale, type MessageKey, type Translate } from "@/lib/i18n";
import { SUPPORT_TELEGRAM } from "@/lib/site";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

/**
 * The header of every page: a planet's horizon with an orbit on it (owner's word 23.12.2026: no plain rectangle).
 * The planets are the sections of the home page, in page order. A comet flies along the orbit with the scroll and
 * reaches a planet exactly when its section comes up (src/client/site.js, "Orbit header"). Scrolling down folds the
 * upper row away, so only the orbit stays on the screen. Inner pages have a clearly visible arrow back.
 */
const PLANETS: { sec: string; label: MessageKey; look: string }[] = [
  { sec: "apps", label: "nav.apps", look: "violet" },
  { sec: "landings", label: "nav.sites", look: "amber" },
  { sec: "bots", label: "nav.bots", look: "rose" },
  { sec: "cabinet", label: "nav.cab", look: "mint" },
  { sec: "tech", label: "nav.tech", look: "blue" },
  { sec: "contact", label: "nav.contact", look: "moon" },
];

interface Props {
  locale: Locale;
  t: Translate;
  /** Page path without the locale prefix, used by the language menu. Pages in one language only leave it out. */
  path?: string;
  /** The home page has the sections itself; other pages get the arrow back. */
  variant?: "home" | "page";
  /** Where the arrow leads and what it says; by default to the apps on the home page. */
  back?: { href: string; label: string };
}

export function SiteHeader({ locale, t, path, variant = "page", back }: Props) {
  const home = localePath(locale, "/");
  const to = back ?? { href: path === "/services/" ? home : `${home}#apps`, label: path === "/services/" ? "Multiodix" : t("app.back") };
  return (
    <header className={`top ${variant === "home" ? "is-home" : "is-page"}`} data-orbit>
      <div className="hz" aria-hidden="true">
        <svg className="hz-sky" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0H100V68Q50 132 0 68Z" /></svg>
        <svg className="hz-line" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 68Q50 132 100 68" /></svg>
        <span className="hz-trail"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 68Q50 132 100 68" /></svg></span>
      </div>
      <div className="wrap hrow">
        {variant === "page" && (
          <Link className="hback" href={to.href} aria-label={`${t("nav.back")}: ${to.label}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 5.5 4.5 12l6.5 6.5" /></svg>
            <span>{to.label}</span>
          </Link>
        )}
        <Link className="brand" href={home} aria-label="Multiodix">
          <Logo live />
          <span>Multiodix</span>
        </Link>
        <span className="hgap" />
        <a className="hbtn" href={localePath(locale, "/services/")} aria-current={path === "/services/" ? "page" : undefined}>{t("sv.nav")}</a>
        <a className="hbtn htg" href={`https://t.me/${SUPPORT_TELEGRAM}`} target="_blank" rel="noopener" aria-label={`Telegram: @${SUPPORT_TELEGRAM}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 4 3 11.2l5.6 2.1L18 7l-7 8 .3 5 3-3.4 4 2.9z" /></svg>
        </a>
        {path && <LanguageSwitcher locale={locale} path={path} label={t("lang.label")} />}
      </div>
      <nav className="orbit" aria-label="Multiodix">
        {PLANETS.map((p, i) => (
          <a
            key={p.sec}
            className={`pl pl-${p.look}`}
            href={variant === "home" ? `#${p.sec}` : `${home}#${p.sec}`}
            data-sec={p.sec}
            style={{ "--t": (variant === "home" ? 0.09 + i * 0.164 : 0.2 + i * 0.146).toFixed(3) } as React.CSSProperties}
          >
            <span>{t(p.label)}</span>
            <b aria-hidden="true" />
          </a>
        ))}
        <i className="comet" aria-hidden="true" />
      </nav>
    </header>
  );
}
