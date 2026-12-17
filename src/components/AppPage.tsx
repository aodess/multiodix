import { appSlug, appState, getApp, type AppId } from "@/content/apps";
import { OfficialGoogleSection } from "@/content/official";
import { getTranslator, type Locale } from "@/lib/i18n";
import { asset } from "@/lib/site";
import { AppScreen } from "./AppScreen";
import { FeatureIcon } from "./FeatureIcon";
import { StoreBadges } from "./StoreBadges";
import { Effects } from "./Effects";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export function AppPage({ locale, id }: { locale: Locale; id: AppId }) {
  const t = getTranslator(locale);
  const app = getApp(id);
  const slug = appSlug(app);
  const st = appState(id);
  return (
    <>
      <SiteHeader locale={locale} t={t} path={`/${slug}/`} />
      <main className={`wrap page page-${id}`}>
        <div className="split">
          <div className="reveal">
            <img className="app-icon" src={asset(app.icon)} alt={app.name} width={84} height={84} />
            <p className="app-name">{app.name}</p>
            <h1 className="grad">{t(app.keys.h1)}</h1>
            <p className="lead">{t(app.keys.desc)}</p>
            <StoreBadges locale={locale} t={t} appStore={st.storeUrl} googlePlay={st.playUrl} noPlay={app.iosOnly} />
          </div>
          <AppScreen app={id} />
        </div>

        {app.promo && (
          <video
            className="promo reveal"
            src={asset(app.promo.src)}
            poster={asset(app.promo.poster)}
            autoPlay
            muted
            loop
            playsInline
            controls
            preload="metadata"
            aria-label={`${app.name} promo video`}
          />
        )}

        {app.features && (
          <>
            <h2>{t("app.features")}</h2>
            <div className="grid4 app-features">
              {app.features.map((f) => (
                <div key={f.t} className="feat reveal">
                  <FeatureIcon name={f.icon} />
                  <h4>{t(f.t)}</h4>
                  <p>{t(f.d)}</p>
                </div>
              ))}
            </div>
          </>
        )}

        <h2>{t("app.how")}</h2>
        <ol className="steps">
          {app.keys.steps.map((k) => (
            <li key={k} className="reveal">{t(k)}</li>
          ))}
        </ol>

        <h2>{t("app.stack")}</h2>
        <div className="stack reveal">
          {app.stack.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>

        {app.google ? (
          <>
            <h2>{t("app.google")}</h2>
            <div className="official reveal" lang="en" dir="ltr">
              {locale !== "en" && <p className="note" lang={locale} dir="auto">{t("app.official")}</p>}
              <OfficialGoogleSection app={id} />
              {app.demo && (
                <video
                  className="promo demo"
                  src={asset(app.demo.src)}
                  poster={asset(app.demo.poster)}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={`${app.name} Google sign-in demo video`}
                />
              )}
              <p className="more-links">
                {app.links.map((l) => (
                  <a key={l.href} href={l.href}>{l.label}</a>
                ))}
              </p>
            </div>
          </>
        ) : (
          <p className="more-links reveal" lang="en" dir="ltr">
            {app.links.map((l) => (
              <a key={l.href} href={l.href}>{l.label}</a>
            ))}
          </p>
        )}
      </main>
      <SiteFooter t={t} />
      <Effects />
    </>
  );
}
