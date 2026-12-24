import type React from "react";
import Link from "next/link";
import { preload } from "react-dom";
import { appSlug, EXTERNAL_TESTER_PAGES, getApp, PROJECTS, projectState, TESTER_PAGES } from "@/content/apps";
import { BOTS, LANDINGS, landingUrl } from "@/content/showcase";
import { getTranslator, localePath, type Locale, type MessageKey } from "@/lib/i18n";
import { MONO_FONT } from "@/lib/fonts";
import { asset, CONTACT_EMAIL, SUPPORT_TELEGRAM } from "@/lib/site";
import { FeatureIcon, type FeatureIconName } from "./FeatureIcon";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { StoreBadges } from "./StoreBadges";
import { TechCarousel } from "./TechCarousel";

/** "How we build" cards, in selling order: what you get, where, how, how fast, then languages and privacy. */
const FEATURES: { icon: FeatureIconName; title: MessageKey; text: MessageKey }[] = [
  { icon: "key", title: "tech.key.t", text: "tech.key.d" },
  { icon: "dev", title: "tech.dev.t", text: "tech.dev.d" },
  { icon: "code", title: "tech.rt.t", text: "tech.rt.d" },
];
const FEATURES_AFTER: { icon: FeatureIconName; title: MessageKey; text: MessageKey }[] = [
  { icon: "lang", title: "tech.lang.t", text: "tech.lang.d" },
  { icon: "priv", title: "tech.priv.t", text: "tech.priv.d" },
];
/** Delivery times; each line is "what — how long". */
const SPEED: MessageKey[] = ["tech.speed.1", "tech.speed.2", "tech.speed.3", "tech.speed.4", "tech.speed.5"];

function Feat({ f, i, t }: { f: { icon: FeatureIconName; title: MessageKey; text: MessageKey }; i: number; t: (k: MessageKey) => string }) {
  return (
    <div className="feat reveal" style={{ "--d": `${(i % 3) * 0.12}s` } as React.CSSProperties}>
      <FeatureIcon name={f.icon} />
      <h4>{t(f.title)}</h4>
      <p>{t(f.text)}</p>
    </div>
  );
}

export function HomePage({ locale }: { locale: Locale }) {
  const t = getTranslator(locale);
  preload(MONO_FONT, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <>
      <SiteHeader locale={locale} t={t} path="/" variant="home" />
      <main id="main">
        <section className="hero">
          {/* Original multilingual sky animation. */}
          <canvas id="sky" aria-hidden="true" />
          <div className="wrap">
            {/* What we do, said at once (owner, 24.12.2026): the line and the services, in every language and for search */}
            <div className="kick">
              <span className="kicker">{t("hero.kicker")}</span>
              <ul className="ktags">
                {t("hero.tags").split("|").map((x, i) => (
                  <li key={x} style={{ "--i": i } as React.CSSProperties}>{x}</li>
                ))}
              </ul>
            </div>
            <h1 className="title grad">{t("hero.title")}</h1>
            <p className="sub">
              {t("hero.lead")}{" "}
              <a className="inl" href={localePath(locale, "/services/")}>
                {t("sv.nav")}
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5" /></svg>
              </a>
            </p>
          </div>
        </section>
        <section className="tech-orbit-section">
          <div className="wrap"><TechCarousel /></div>
        </section>

        <div className="sep sep-hero" aria-hidden="true"><span className="orb"><i /><b /></span></div>

        <section className="block" id="apps">
          <div className="wrap">
            <h2 className="sec reveal">{t("apps.title")}</h2>
            <p className="sec-note reveal">{t("apps.note")}</p>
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
                      <Link className="btn ghost" href={localePath(locale, `/${appSlug(getApp(p.page))}/`)}>{t("btn.more")}</Link>
                    )}
                    {!st.playUrl && !p.iosOnly && TESTER_PAGES[p.id] && (
                      <Link className="btn ghost tester" href={localePath(locale, `/${TESTER_PAGES[p.id].slug}/testers/`)}>{t("btn.tester")}</Link>
                    )}
                    {!st.playUrl && !p.iosOnly && EXTERNAL_TESTER_PAGES[p.id] && (
                      <a className="btn ghost tester" href={`${EXTERNAL_TESTER_PAGES[p.id]}?lang=${locale}`}>{t("btn.tester")}</a>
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
            <p className="sec-note reveal">{t("landings.note")}</p>
            <div className="rail">
            <div className="carousel reveal" data-loop>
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
              <button type="button" className="rail-btn prev" data-step="-1" aria-label={t("car.prev")}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
              <button type="button" className="rail-btn next" data-step="1" aria-label={t("car.next")}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
            </div>
          </div>
        </section>

        <div className="sep" aria-hidden="true"><span className="orb"><i /><b /></span></div>

        <section className="block" id="bots">
          <div className="wrap">
            <h2 className="sec reveal">{t("bots.title")}</h2>
            <p className="sec-note reveal">{t("bots.note")}</p>
            <div className="rail">
            <div className="carousel bots reveal" data-loop>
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
              <button type="button" className="rail-btn prev" data-step="-1" aria-label={t("car.prev")}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
              <button type="button" className="rail-btn next" data-step="1" aria-label={t("car.next")}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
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

        {/* The ecosystem visualization: public/cabinet/ is a page of its own, built in the "ecosystem" project (docs/MAP.md).
            One button (owner, 24.12.2026). site.js puts the live 3D page in place of the picture only after the press, so the home page stays light;
            "Full screen" inside it asks this page for the whole screen where the browser can't do it itself (iPhone). */}
        <section className="block" id="cabinet">
          <div className="wrap">
            <h2 className="sec reveal">{t("cab.h")}</h2>
            <div className="cab reveal" data-cab-box>
              <a className="cab-view" href={`${asset("/cabinet/")}?lang=${locale}#show`} data-cab aria-label={t("cab.view")}>
                <img src={asset("/cabinet/poster.webp")} alt="" width={1280} height={720} loading="lazy" decoding="async" />
                <span className="cab-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
              </a>
              <div className="cab-text">
                <p>{t("cab.p")}</p>
                <div className="actions">
                  <a className="btn" href={`${asset("/cabinet/")}?lang=${locale}#show`} data-cab>{t("cab.view")}</a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="sep" aria-hidden="true"><span className="orb"><i /><b /></span></div>

        <section className="block" id="tech">
          <div className="wrap">
            <h2 className="sec reveal">{t("tech.title")}</h2>
            <div className="grid4 flip">
              {FEATURES.map((f, i) => <Feat key={f.icon} f={f} i={i} t={t} />)}
              <div className="feat speed reveal">
                <FeatureIcon name="clock" />
                <h4>{t("tech.speed.t")}</h4>
                <p>{t("tech.speed.d")}</p>
                <ul>
                  {SPEED.map((k) => {
                    const line = t(k);
                    const cut = line.lastIndexOf(" — ");
                    return cut > 0 ? (
                      <li key={k}><span>{line.slice(0, cut)}</span><b>{line.slice(cut + 3).split(/(\d+\s*–\s*\d+)/).map((part, j) => (j % 2 ? <bdi key={j} dir="ltr">{part}</bdi> : part))}</b></li>
                    ) : (
                      <li key={k}><span>{line}</span></li>
                    );
                  })}
                </ul>
              </div>
              {FEATURES_AFTER.map((f, i) => <Feat key={f.icon} f={f} i={i + 1} t={t} />)}
            </div>
            <p className="more reveal"><a className="btn ghost" href={localePath(locale, "/services/")}>{t("sv.more")}</a></p>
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
      <SiteFooter t={t} locale={locale} />
    </>
  );
}

