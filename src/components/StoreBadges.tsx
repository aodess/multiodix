import { type Locale, type Translate } from "@/lib/i18n";
import { asset } from "@/lib/site";

/**
 * Official App Store and Google Play badges.
 * A missing link shows the badge dimmed with a "Coming soon" label ("In review" while Apple reviews it).
 */
export function StoreBadges({
  locale,
  t,
  appStore,
  googlePlay,
  review,
  noPlay,
  apk,
}: {
  locale: Locale;
  t: Translate;
  appStore?: string;
  googlePlay?: string;
  /** The App Store version is waiting for Apple's review. */
  review?: boolean;
  /** The app is made for iPhone only: no Google Play badge at all. */
  noPlay?: boolean;
  /** The Android app is downloaded from this site while it is not in Google Play. */
  apk?: string;
}) {
  const play = asset(`/badges/google-play-${locale}.webp`);
  const apple = asset("/badges/app-store.svg");
  return (
    <div className="stores">
      {appStore ? (
        <a className="store" href={appStore} aria-label={t("btn.download")}>
          <img src={apple} alt={t("btn.download")} width={132} height={44} loading="lazy" decoding="async" />
        </a>
      ) : (
        <span className="store soon" title={t(review ? "badge.review" : "badge.soon")}>
          <img src={apple} alt={t("btn.download")} width={132} height={44} loading="lazy" decoding="async" />
          <em>{t(review ? "badge.review" : "badge.soon")}</em>
        </span>
      )}
      {noPlay ? null : googlePlay ? (
        <a className="store" href={googlePlay} aria-label={t("btn.gp")}>
          <img src={play} alt={t("btn.gp")} width={148} height={44} loading="lazy" decoding="async" />
        </a>
      ) : apk ? (
        <a className="store apk" href={asset(apk)}>
          <svg viewBox="0 0 24 24" width={22} height={22} aria-hidden="true"><use href={asset("/img/tech.svg?v=1#android")} /></svg>
          {t("btn.apk")}
        </a>
      ) : (
        <span className="store soon" title={t("badge.soon")}>
          <img src={play} alt={t("btn.gp")} width={148} height={44} loading="lazy" decoding="async" />
          <em>{t("badge.soon")}</em>
        </span>
      )}
    </div>
  );
}
