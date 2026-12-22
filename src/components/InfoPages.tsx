import type { ReactNode } from "react";
import { getTranslator, type Locale, type MessageKey } from "@/lib/i18n";
import { CONTACT_EMAIL, SUPPORT_TELEGRAM } from "@/lib/site";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** The date the texts of the policy and the accessibility statement were last changed. */
const UPDATED = new Date("2026-12-18T12:00:00Z");

/** The detailed policy of each app (the stores link to these addresses, so they stay where they are). */
const APP_POLICIES = [
  { name: "CHUYOU", href: "/chuyou/privacy/" },
  { name: "WorldTalk", href: "/worldtalk/privacy/" },
  { name: "DZVIN", href: "/dzvin/privacy/" },
  { name: "CHUYOU Ride", href: "/ride/privacy/" },
  { name: "Dating Games", href: "https://datinggames.multiodix.com/privacy" },
  { name: "ZeHoze", href: "https://zehoze.multiodix.com/privacy" },
];

function Contacts() {
  return (
    <ul className="plain">
      <li><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>
      <li><a dir="ltr" href={`https://t.me/${SUPPORT_TELEGRAM}`} target="_blank" rel="noopener">Telegram: @{SUPPORT_TELEGRAM}</a></li>
    </ul>
  );
}

function Shell({ locale, path, title, children }: { locale: Locale; path: string; title: string; children: ReactNode }) {
  const t = getTranslator(locale);
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(UPDATED);
  return (
    <>
      <SiteHeader locale={locale} t={t} path={path} />
      <main id="main" className="wrap doc">
        <h1>{title}</h1>
        <p className="updated">{t("doc.updated")} {date}</p>
        {children}
      </main>
      <SiteFooter t={t} locale={locale} />
    </>
  );
}

/** Sections of the general privacy policy: a heading and its paragraphs, all from the locale files. */
const PRIVACY: { h: MessageKey; p: MessageKey[]; extra?: "apps" | "contacts" }[] = [
  { h: "pp.site.h", p: ["pp.site.p"] },
  { h: "pp.apps.h", p: ["pp.apps.p1", "pp.apps.p2", "pp.apps.p3"], extra: "apps" },
  { h: "pp.bots.h", p: ["pp.bots.p"] },
  { h: "pp.land.h", p: ["pp.land.p"] },
  { h: "pp.use.h", p: ["pp.use.p"] },
  { h: "pp.keep.h", p: ["pp.keep.p"] },
  { h: "pp.rights.h", p: ["pp.rights.p"] },
  { h: "pp.kids.h", p: ["pp.kids.p"] },
  { h: "pp.sec.h", p: ["pp.sec.p"] },
  { h: "pp.contact.h", p: ["pp.contact.p"], extra: "contacts" },
];

/** One privacy policy for everything Multiodix makes: this site, the apps, Telegram bots and landing pages. */
export function PrivacyPage({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);
  return (
    <Shell locale={locale} path="/privacy/" title={t("pp.title")}>
      <p>{t("pp.intro")}</p>
      {PRIVACY.map((s) => (
        <section key={s.h}>
          <h2>{t(s.h)}</h2>
          {s.p.map((k) => (
            <p key={k}>{t(k)}</p>
          ))}
          {s.extra === "apps" && (
            <ul className="plain row">
              {APP_POLICIES.map((a) => (
                <li key={a.name}><a href={a.href}>{a.name}</a></li>
              ))}
            </ul>
          )}
          {s.extra === "contacts" && <Contacts />}
        </section>
      ))}
    </Shell>
  );
}

/** Accessibility statement (in Israel: הצהרת נגישות, standard IS 5568 = WCAG 2.x level AA). */
export function AccessibilityPage({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);
  return (
    <Shell locale={locale} path="/accessibility/" title={t("acc.title")}>
      <p>{t("acc.p1")}</p>
      <p>{t("acc.p2")}</p>
      <p>{t("acc.p3")}</p>
      <Contacts />
    </Shell>
  );
}
