import { appSlug, appState, getApp, type AppId } from "@/content/apps";
import { OfficialGoogleSection } from "@/content/official";
import { getTranslator, localePath, type Locale } from "@/lib/i18n";
import { asset, SITE_URL } from "@/lib/site";
import { AppScreen } from "./AppScreen";
import { FeatureIcon } from "./FeatureIcon";
import { StoreBadges } from "./StoreBadges";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** App Store category of the apps that are already published (as Apple lists them). */
const CATEGORY: Partial<Record<AppId, string>> = { chuyou: "ProductivityApplication", worldtalk: "SocialNetworkingApplication", ride: "TravelApplication" };

export function AppPage({ locale, id }: { locale: Locale; id: AppId }) {
  const t = getTranslator(locale);
  const app = getApp(id);
  const slug = appSlug(app);
  const st = appState(id);
  // For search engines: what the app is, who makes it and where to get it.
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "MobileApplication",
    name: app.name,
    description: t(app.keys.desc),
    url: `${SITE_URL}${localePath(locale, `/${slug}/`)}`,
    image: `${SITE_URL}${asset(app.icon)}`,
    operatingSystem: app.iosOnly ? "iOS" : "iOS, Android",
    ...(CATEGORY[id] ? { applicationCategory: CATEGORY[id] } : {}),
    ...(st.storeUrl ? { installUrl: st.storeUrl } : {}),
    publisher: { "@id": `${SITE_URL}/#org` },
    inLanguage: locale,
  }).replace(/</g, "\\u003c");
  return (
    <>
      <SiteHeader locale={locale} t={t} path={`/${slug}/`} />
      <main id="main" className={`wrap page page-${id}`}>
        <div className="split">
          <div className="reveal">
            <img className="app-icon" src={asset(app.icon)} alt={app.name} width={84} height={84} />
            <p className="app-name">{app.name}</p>
            <h1 className="grad">{t(app.keys.h1)}</h1>
            <p className="lead">{t(app.keys.desc)}</p>
            <StoreBadges locale={locale} t={t} appStore={st.storeUrl} googlePlay={st.playUrl} review={app.review} noPlay={app.iosOnly} apk={app.apk} />
            {app.web && <a className="btn web-open" href={asset(app.web)} data-dive>{t("btn.web")}</a>}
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
      <SiteFooter t={t} locale={locale} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </>
  );
}
