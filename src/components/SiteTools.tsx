import { localePath, type Locale, type Translate } from "@/lib/i18n";
import { DEFAULT_THEME, THEMES } from "@/lib/themes";

/**
 * Two small helpers present on every page; their behaviour is in src/client/site.js.
 *
 * 1. Accessibility (in Israel: נגישות). A small tab that peeks from the edge of the screen and slides
 *    out when touched; it opens a panel with settings. Each setting is an attribute on <html>
 *    (data-a11y-text, -contrast, -font, -links, -still, -theme), the look of each is in globals.css.
 *    The site colour (six themes, src/lib/themes.ts) is chosen with round swatches at the top of the panel.
 * 2. A one-time small bar: the site keeps the language and settings on the device (necessary storage, no consent needed).
 */
export function SiteTools({ locale, t }: { locale: Locale; t: Translate }) {
  return (
    <>
      <div className="a11y-edge">
        <button className="a11y-tab" type="button" popoverTarget="a11y" aria-label={t("a11y.title")} title={t("a11y.title")}>
          <svg className="pull" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5.5 8.5 12l6.5 6.5" /></svg>
          <svg className="man" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
            <circle cx="12" cy="4.3" r="2.15" fill="currentColor" />
            <path
              fill="currentColor"
              d="M19.9 7.4a1.3 1.3 0 0 0-1.6-.95L12 8.1 5.7 6.45a1.3 1.3 0 1 0-.66 2.52l4.32 1.14v2.9l-2.6 6.55a1.3 1.3 0 0 0 2.42.96L11.98 15l2.8 5.52a1.3 1.3 0 0 0 2.42-.96l-2.6-6.55v-2.9l4.32-1.14c.7-.18 1.11-.9.98-1.57Z"
            />
          </svg>
        </button>
      </div>
      <div id="a11y" className="a11y" popover="auto" role="dialog" aria-label={t("a11y.title")}>
        <div className="a11y-head">
          <h2>{t("a11y.title")}</h2>
          <button type="button" className="a11y-x" popoverTarget="a11y" popoverTargetAction="hide" aria-label={t("btn.close")}>
            ✕
          </button>
        </div>
        <div className="a11y-themes" role="group" aria-labelledby="a11y-theme-h">
          <div className="a11y-theme-head">
            <span id="a11y-theme-h">{t("a11y.theme")}</span>
            <b data-theme-name aria-hidden="true" />
          </div>
          <div className="a11y-swatches">
            {THEMES.map((th) => (
              <button
                key={th.key}
                type="button"
                className="sw"
                data-theme={th.key}
                aria-pressed={th.key === DEFAULT_THEME ? "true" : "false"}
                aria-label={t(`a11y.th.${th.key}`)}
                title={t(`a11y.th.${th.key}`)}
                style={{ "--sw-bg": th.bg, "--sw-ink": th.ink } as React.CSSProperties}
              />
            ))}
          </div>
        </div>
        <button type="button" data-a11y="text" data-steps="2" aria-pressed="false">{t("a11y.text")}</button>
        <button type="button" data-a11y="contrast" aria-pressed="false">{t("a11y.contrast")}</button>
        <button type="button" data-a11y="font" aria-pressed="false">{t("a11y.font")}</button>
        <button type="button" data-a11y="links" aria-pressed="false">{t("a11y.links")}</button>
        <button type="button" data-a11y="still" aria-pressed="false">{t("a11y.still")}</button>
        <button type="button" className="a11y-reset" data-a11y-reset>{t("a11y.reset")}</button>
        <a href={localePath(locale, "/accessibility/")}>{t("acc.title")}</a>
      </div>

      <div className="note" id="note" role="status" hidden>
        <p>{t("ck.text")} <a href={localePath(locale, "/privacy/")}>{t("ck.more")}</a></p>
        <button type="button" data-note-ok>{t("ck.ok")}</button>
      </div>
    </>
  );
}
