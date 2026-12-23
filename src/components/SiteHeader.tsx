import type React from "react";
import Link from "next/link";
import { localePath, type Locale, type MessageKey, type Translate } from "@/lib/i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

/**
 * The header of every page: a planet's horizon with an orbit on it (owner's word 23.12.2026: no plain rectangle).
 * The planets are the sections of the home page, in page order. A comet flies along the orbit with the scroll and
 * reaches a planet exactly when its section comes up (src/client/site.js, "Orbit header"). Scrolling down
 * hides the upper row and straightens the arc into a thin line at the very top; scrolling up brings everything back. Inner pages have a small thin arrow back.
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
        <span className="hz-sky" />
        <svg className="hz-line" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0Q50 200 100 0" /></svg>
        <span className="hz-trail"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0Q50 200 100 0" /></svg></span>
      </div>
      <div className="wrap hrow">
        <div className="hside">
          {variant === "page" && (
            <Link className="hback" href={to.href} aria-label={`${t("nav.back")}: ${to.label}`}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 12h-15M10 6.5 4.5 12l5.5 5.5" /></svg>
              <span>{to.label}</span>
            </Link>
          )}
          <a className="hbtn" href={localePath(locale, "/services/")} aria-current={path === "/services/" ? "page" : undefined}>{t("sv.nav")}</a>
        </div>
        <Link className="brand" href={home} aria-label="Multiodix">
          <Logo live />
          <span>Multiodix</span>
        </Link>
        <div className="hside">{path && <LanguageSwitcher locale={locale} path={path} label={t("lang.label")} />}</div>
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
