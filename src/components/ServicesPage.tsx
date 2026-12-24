import type React from "react";
import { getTranslator, localePath, type Locale, type MessageKey } from "@/lib/i18n";
import { asset, SITE_URL } from "@/lib/site";
import { FeatureIcon, type FeatureIconName } from "./FeatureIcon";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** What the team builds: one section each, with the usual timeline. The keys are sv.<id>.h / .p / .time. */
const SERVICES = ["apps", "bots", "land", "ai", "pay"] as const;
/** Services without a delivery time line (owner's word 19.12.2026: payments are offered with every project). */
const NO_TIME = new Set<string>(["ai", "pay"]);
const STEPS = [1, 2, 3, 4, 5] as const;
/** The small icon on each service card, drawn the same way as on the home page. */
const ICONS: Record<(typeof SERVICES)[number], FeatureIconName> = { apps: "dev", bots: "chat", land: "feed", ai: "mic", pay: "pay" };

const k = (key: string) => key as MessageKey;

/** Number ranges like "1–2" stay left to right inside Hebrew, Arabic and Persian text. */
function ltrNums(text: string) {
  return text.split(/(\d+\s*–\s*\d+)/).map((part, i) => (i % 2 ? <bdi key={i} dir="ltr">{part}</bdi> : part));
}

/**
 * "Development, end to end": the page people land on when they search for a developer.
 * Owner's word 18.12.2026 20:46: the page ends with one big animated "Our work" button that leads
 * to the projects on the home page; nothing below it but the site footer. Light motion as on the home page:
 * the same separators, scroll-in reveal and small icons.
 */
export function ServicesPage({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);
  const url = `${SITE_URL}${localePath(locale, "/services/")}`;
  const sep = <div className="sep" aria-hidden="true"><span className="orb"><i /><b /></span></div>;

  // For search engines: the services and where the page sits on the site.
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        "@id": `${url}#services`,
        name: t("sv.title"),
        itemListElement: SERVICES.map((s, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "Service",
            name: t(k(`sv.${s}.h`)),
            description: t(k(`sv.${s}.p`)),
            provider: { "@id": `${SITE_URL}/#org` },
            areaServed: "Worldwide",
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Multiodix", item: `${SITE_URL}${localePath(locale, "/")}` },
          { "@type": "ListItem", position: 2, name: t("sv.nav"), item: url },
        ],
      },
    ],
  }).replace(/</g, "\\u003c");

  return (
    <>
      <SiteHeader locale={locale} t={t} path="/services/" />
      <main id="main" className="wrap doc svc">
        <h1 className="svc-in">{t("sv.title")}</h1>
        <p className="lead svc-in">{t("sv.intro")}</p>

        {sep}

        <div className="svc-grid">
          {SERVICES.map((s, i) => (
            <section key={s} className={s === "pay" ? "feat reveal wide" : "feat reveal"} style={{ "--d": `${(i % 2) * 0.12}s` } as React.CSSProperties}>
              <FeatureIcon name={ICONS[s]} />
              <h2>{t(k(`sv.${s}.h`))}</h2>
              <p>{t(k(`sv.${s}.p`))}</p>
              {s === "ai" && (
                <p className="cab-link"><a className="btn ghost" href={`${asset("/cabinet/")}?lang=${locale}#show`} target="_blank" rel="noopener">{t("cab.view")}</a></p>
              )}
              {!NO_TIME.has(s) && (
                <p className="time">
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-16v6l4 2" /></svg>
                  <span>{ltrNums(t(k(`sv.${s}.time`)))}</span>
                </p>
              )}
            </section>
          ))}
        </div>

        {sep}

        <section>
          <h2 className="ih reveal"><FeatureIcon name="code" />{t("sv.how.h")}</h2>
          <ol className="steps reveal">
            {STEPS.map((n) => (
              <li key={n} className="reveal" style={{ "--d": `${n * 0.08}s` } as React.CSSProperties}>{t(k(`sv.how.${n}`))}</li>
            ))}
          </ol>
        </section>

        {sep}

        <section className="reveal">
          <h2 className="ih"><FeatureIcon name="key" />{t("sv.why.h")}</h2>
          <p>{t("sv.why.p")}</p>
        </section>

        <p className="works reveal">
          <a className="btn" href={`${localePath(locale, "/")}#apps`}>
            <span className="glow" aria-hidden="true" />
            <span className="shine" aria-hidden="true" />
            {t("hero.cta")}
          </a>
        </p>
      </main>
      <SiteFooter t={t} locale={locale} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </>
  );
}
