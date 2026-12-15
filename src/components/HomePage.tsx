import type React from "react";
import Link from "next/link";
import { PROJECTS, testerMailto } from "@/content/apps";
import { getTranslator, localePath, type Locale, type MessageKey } from "@/lib/i18n";
import { asset, CONTACT_EMAIL } from "@/lib/site";
import { Effects } from "./Effects";
import { FeatureIcon } from "./FeatureIcon";
import { HeroCanvas } from "./HeroCanvas";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

const FEATURES: { icon: "rt" | "dev" | "priv" | "lang"; title: MessageKey; text: MessageKey }[] = [
  { icon: "rt", title: "tech.rt.t", text: "tech.rt.d" },
  { icon: "dev", title: "tech.dev.t", text: "tech.dev.d" },
  { icon: "priv", title: "tech.priv.t", text: "tech.priv.d" },
  { icon: "lang", title: "tech.lang.t", text: "tech.lang.d" },
];

export function HomePage({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);
  return (
    <>
      <SiteHeader locale={locale} t={t} path="/" variant="home" />
      <main>
        <section className="hero">
          <HeroCanvas />
          <div className="wrap">
            <span className="kicker">{t("hero.kicker")}</span>
            <h1 className="title grad">{t("hero.title")}</h1>
            <p className="sub">{t("hero.sub")}</p>
            <a className="btn" href="#apps">
              {t("hero.cta")} <span aria-hidden="true" className="arrow">→</span>
            </a>
          </div>
        </section>

        <section className="block" id="apps">
          <div className="wrap">
            <h2 className="sec reveal">{t("apps.title")}</h2>
            <div className="apps">
              {PROJECTS.map((p) => (
                <article
                  key={p.id}
                  className={`app ${p.id} reveal`}
                  style={{ ["--glow" as string]: p.glow } as React.CSSProperties}
                >
                  {p.status === "testing" && <span className="badge">{t("badge.testing")}</span>}
                  <div className="head">
                    <img className="icon" src={asset(p.icon)} alt={p.name} width={68} height={68} />
                    <div>
                      <h3>{p.name}</h3>
                      <div className="tag">{t(p.tag)}</div>
                    </div>
                  </div>
                  <p className="desc">{t(p.desc)}</p>
                  <div className="chips">
                    {p.chips.map((c) => (
                      <span key={c} className="chip">{c}</span>
                    ))}
                  </div>
                  <div className="actions">
                    {p.page && (
                      <Link className="btn ghost" href={localePath(locale, `/${p.page}/`)}>{t("btn.more")}</Link>
                    )}
                    {p.storeUrl && <a className="btn ghost" href={p.storeUrl}>{t("btn.store")}</a>}
                    {p.status === "testing" && (
                      <a className="btn ghost tester" href={testerMailto(CONTACT_EMAIL, p.name)}>{t("btn.tester")}</a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="block" id="tech">
          <div className="wrap">
            <h2 className="sec reveal">{t("tech.title")}</h2>
            <div className="grid4">
              {FEATURES.map((f) => (
                <div key={f.icon} className="feat reveal">
                  <FeatureIcon name={f.icon} />
                  <h4>{t(f.title)}</h4>
                  <p>{t(f.text)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="block contact" id="contact">
          <div className="wrap reveal">
            <h2 className="sec">{t("contact.title")}</h2>
            <p className="sub" style={{ margin: "0 auto 14px" }}>{t("contact.text")}</p>
            <a className="mail" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </div>
        </section>
      </main>
      <SiteFooter t={t} />
      <Effects />
    </>
  );
}
