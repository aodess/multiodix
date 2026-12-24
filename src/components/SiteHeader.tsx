import type React from "react";
import Link from "next/link";
import { localePath, type Locale, type MessageKey, type Translate } from "@/lib/i18n";
import { NEWS_CHANNEL } from "@/lib/site";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

/**
 * The header of every page: a planet's horizon with an orbit on it (owner's word 23.12.2026: no plain rectangle).
 * The planets are the sections of the home page, in page order. A comet flies along the orbit with the scroll and
 * reaches a planet exactly when its section comes up (src/client/site.js, "Orbit header"). Scrolling down
 * hides the upper row and straightens the arc into a thin line at the very top; scrolling up brings everything back.
 * Upper row (owner, 24.12.2026): the brand on the start side, small long buttons on the end side (language, tech news; room for more).
 * Folded (owner, 24.12.2026): the arc runs from the very top corners, the names hang under the planets, a small arrow in the middle leads to the top.
 * Inner pages get a back tab at the start edge right under the header; it rides up into the corner when the arc straightens.
 * Links back to the home page carry data-home: site.js returns the visitor to the very point of the home page they left.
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
  const toHome = to.href.split("#")[0] === home;
  return (
    <header className={`top ${variant === "home" ? "is-home" : "is-page"}`} data-orbit>
      <div className="hz" aria-hidden="true">
        <span className="hz-sky" />
        <svg className="hz-line" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0Q50 200 100 0" /></svg>
        <span className="hz-trail"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0Q50 200 100 0" /></svg></span>
      </div>
      <div className="wrap hrow">
        <Link className="brand" href={home} aria-label="Multiodix" data-home={variant === "page" ? "" : undefined}>
          <Logo live />
          <span>Multiodix</span>
        </Link>
        <div className="hacts">
          {path && <LanguageSwitcher locale={locale} path={path} label={t("lang.label")} />}
          <a className="hchip hnews" href={`https://t.me/${NEWS_CHANNEL}`} target="_blank" rel="noopener" title={t("nav.news")}>
            <i aria-hidden="true" />
            <span className="lg">{t("nav.news")}</span>
            <span className="sm" aria-hidden="true">{t("nav.news.s")}</span>
          </a>
        </div>
      </div>
      {variant === "page" && (
        <Link className="hback" href={to.href} aria-label={`${t("nav.back")}: ${to.label}`} data-home={toHome ? "" : undefined} data-back="">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 12h-15M10 6.5 4.5 12l5.5 5.5" /></svg>
          <span>{to.label}</span>
        </Link>
      )}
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
      <a className="htop" href="#top" aria-label={t("nav.top")} title={t("nav.top")} data-top="">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 14.5 12 8l6.5 6.5" /></svg>
      </a>
    </header>
  );
}
