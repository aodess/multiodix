import type React from "react";
import Link from "next/link";
import { PROJECTS, projectState } from "@/content/apps";
import { TesterForm } from "./TesterForm";
import { BOTS, LANDINGS, landingUrl } from "@/content/showcase";
import { getTranslator, localePath, type Locale, type MessageKey } from "@/lib/i18n";
import { asset, CONTACT_EMAIL, SUPPORT_TELEGRAM } from "@/lib/site";
import { Effects } from "./Effects";
import { FeatureIcon } from "./FeatureIcon";
import { HeroCanvas } from "./HeroCanvas";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { StoreBadges } from "./StoreBadges";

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
          </div>
        </section>

        <div className="sep sep-hero" aria-hidden="true"><span className="orb"><i /><b /></span></div>

        <section className="block" id="apps">
          <div className="wrap">
            <h2 className="sec reveal">{t("apps.title")}</h2>
            <div className="apps">
              {PROJECTS.map((p) => {
                const st = projectState(p);
                return (
                <article
                  key={p.id}
                  className={`app ${p.id} reveal`}
                  style={{ ["--glow" as string]: p.glow } as React.CSSProperties}
                >
                  <span className={`stage ${st.stage}`}>{st.stage === "production" ? "Production" : "Pre-production"}</span>
                  <div className="head">
                    <img className="icon" src={asset(p.icon)} alt={p.name} width={68} height={68} loading="lazy" decoding="async" />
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
                  <StoreBadges locale={locale} t={t} appStore={st.storeUrl} googlePlay={st.playUrl} review={p.review} noPlay={p.iosOnly} />
                  <div className="actions">
                    {p.page && (
                      <Link className="btn ghost" href={localePath(locale, `/${p.page}/`)}>{t("btn.more")}</Link>
                    )}
                    {!st.live && (
                      <TesterForm app={p.id} name={p.name} lang={locale} label={t("btn.tester")} placeholder={t("tester.email")} send={t("tester.send")} ok={t("tester.ok")} err={t("tester.err")} close={t("btn.close")} />
                    )}
                  </div>
                </article>
                );
              })}
            </div>
          </div>
        </section>

        <div className="sep" aria-hidden="true"><span className="orb"><i /><b /></span></div>

        <section className="block" id="landings">
          <div className="wrap">
            <h2 className="sec reveal">{t("landings.title")}</h2>
            <div className="carousel reveal">
              {LANDINGS.map((l) => (
                <a key={l.id} className="tile" href={landingUrl(l, locale)} target="_blank" rel="noopener">
                  <img src={asset(l.img)} alt={l.name} width={320} height={320} loading="lazy" />
                  <span className="cap">
                    <b>{l.name}</b>
                    <small>{t(l.desc)}</small>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <div className="sep" aria-hidden="true"><span className="orb"><i /><b /></span></div>

        <section className="block" id="bots">
          <div className="wrap">
            <h2 className="sec reveal">{t("bots.title")}</h2>
            <div className="carousel bots reveal">
              {BOTS.map((b) => {
                const inner = (
                  <>
                    {b.closed && <span className="badge">{t("badge.private")}</span>}
                    <img src={asset(b.img)} alt={b.name} width={160} height={160} loading="lazy" />
                    <span className="cap">
                      <b>{b.name}</b>
                      <small>{t(b.desc)}</small>
                    </span>
                  </>
                );
                return b.demo ? (
                  <button key={b.id} type="button" className="tile bot" popoverTarget={`preview-${b.id}`}>
                    {inner}
                  </button>
                ) : (
                  <a key={b.id} className="tile bot" href={`https://t.me/${b.user}`} target="_blank" rel="noopener">
                    {inner}
                  </a>
                );
              })}
            </div>
            {BOTS.filter((b) => b.demo).map((b) => (
              <div key={b.id} id={`preview-${b.id}`} className="preview" popover="auto">
                <div className="preview-head">
                  <img src={asset(b.img)} alt="" width={56} height={56} loading="lazy" decoding="async" />
                  <div>
                    <h3>{b.name}</h3>
                    {b.closed && <span className="badge static">{t("badge.private")}</span>}
                  </div>
                </div>
                <p>{t(b.long ?? b.desc)}</p>
                <div className="phone">
                  <iframe src={asset(b.demo!)} title={b.name} loading="lazy" />
                </div>
                <p className="note">{t("demo.note")}</p>
                <div className="actions">
                  <a className="btn ghost" href={`https://t.me/${b.user}`} target="_blank" rel="noopener">{t("btn.open_tg")}</a>
                  <button type="button" className="btn ghost" popoverTarget={`preview-${b.id}`} popoverTargetAction="hide">{t("btn.close")}</button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="sep" aria-hidden="true"><span className="orb"><i /><b /></span></div>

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

        <div className="sep" aria-hidden="true"><span className="orb"><i /><b /></span></div>

        <section className="block contact" id="contact">
          <div className="wrap reveal">
            <h2 className="sec">{t("contact.title")}</h2>
            <p className="sub" style={{ margin: "0 auto 14px" }}>{t("contact.text")}</p>
            <a className="mail" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            <p className="sub tg-line">{t("contact.tg")}</p>
            <a className="mail" dir="ltr" href={`https://t.me/${SUPPORT_TELEGRAM}`} target="_blank" rel="noopener">@{SUPPORT_TELEGRAM}</a>
          </div>
        </section>
      </main>
      <SiteFooter t={t} />
      <Effects />
    </>
  );
}
