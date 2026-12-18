import { APPS, appSlug } from "@/content/apps";
import { BOTS, LANDINGS, landingUrl } from "@/content/showcase";
import { getTranslator, localePath, type Locale, type MessageKey } from "@/lib/i18n";
import { CONTACT_EMAIL, SITE_URL, SUPPORT_TELEGRAM } from "@/lib/site";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** What the team builds: one section each, with the usual timeline. The keys are sv.<id>.h / .p / .time. */
const SERVICES = ["apps", "bots", "land", "ai"] as const;
const STEPS = [1, 2, 3, 4, 5] as const;
const FAQ = [1, 2, 3, 4, 5] as const;

const k = (key: string) => key as MessageKey;

/** Number ranges like "1–2" stay left to right inside Hebrew, Arabic and Persian text. */
function ltrNums(text: string) {
  return text.split(/(\d+\s*–\s*\d+)/).map((part, i) => (i % 2 ? <bdi key={i} dir="ltr">{part}</bdi> : part));
}

/**
 * "Development, end to end": the page people land on when they search for a developer.
 * Plain readable text (the .doc layout), real examples and the same contacts as the home page.
 */
export function ServicesPage({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);
  const url = `${SITE_URL}${localePath(locale, "/services/")}`;
  const openBots = BOTS.filter((b) => !b.closed);

  // For search engines: the services, the questions and answers, and where the page sits on the site.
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
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: FAQ.map((n) => ({
          "@type": "Question",
          name: t(k(`sv.q${n}`)),
          acceptedAnswer: { "@type": "Answer", text: t(k(`sv.a${n}`)) },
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
        <h1>{t("sv.title")}</h1>
        <p className="lead">{t("sv.intro")}</p>

        {SERVICES.map((s) => (
          <section key={s}>
            <h2>{t(k(`sv.${s}.h`))}</h2>
            <p>{t(k(`sv.${s}.p`))}</p>
            {s !== "ai" && <p className="time">{ltrNums(t(k(`sv.${s}.time`)))}</p>}
          </section>
        ))}

        <section>
          <h2>{t("sv.how.h")}</h2>
          <ol className="steps">
            {STEPS.map((n) => <li key={n}>{t(k(`sv.how.${n}`))}</li>)}
          </ol>
        </section>

        <section>
          <h2>{t("sv.why.h")}</h2>
          <p>{t("sv.why.p")}</p>
        </section>

        <section>
          <h2>{t("sv.ex.h")}</h2>
          <p className="ex">
            <b>{t("sv.ex.apps")}</b>{" "}
            {APPS.map((a, i) => (
              <span key={a.id}>{i > 0 && ", "}<a href={localePath(locale, `/${appSlug(a)}/`)}>{a.name}</a></span>
            ))}
          </p>
          <p className="ex">
            <b>{t("sv.ex.land")}</b>{" "}
            {LANDINGS.map((l, i) => (
              <span key={l.id}>{i > 0 && ", "}<a href={landingUrl(l, locale)} target="_blank" rel="noopener">{l.name}</a></span>
            ))}
          </p>
          <p className="ex">
            <b>{t("sv.ex.bots")}</b>{" "}
            {openBots.map((b, i) => (
              <span key={b.id}>{i > 0 && ", "}<a href={`https://t.me/${b.user}`} target="_blank" rel="noopener">{b.name}</a></span>
            ))}
          </p>
        </section>

        <section>
          <h2>{t("sv.faq.h")}</h2>
          {FAQ.map((n) => (
            <div key={n} className="qa">
              <h3>{t(k(`sv.q${n}`))}</h3>
              <p>{ltrNums(t(k(`sv.a${n}`)))}</p>
            </div>
          ))}
        </section>

        <section className="talk">
          <h2>{t("sv.cta.h")}</h2>
          <p>{t("sv.cta.p")}</p>
          <ul className="plain">
            <li><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>
            <li><a dir="ltr" href={`https://t.me/${SUPPORT_TELEGRAM}`} target="_blank" rel="noopener">Telegram: @{SUPPORT_TELEGRAM}</a></li>
          </ul>
        </section>
      </main>
      <SiteFooter t={t} locale={locale} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </>
  );
}
