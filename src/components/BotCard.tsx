import type { Bot } from "@/content/showcase";
import type { getTranslator, Locale } from "@/lib/i18n";
import { asset } from "@/lib/site";
import { BotPhone } from "./BotPhone";

/** What the window of a bot shows on the home page; the small page of the bot (BotPage.tsx) shows the same. */
export function BotCard({ b, t, locale, page }: { b: Bot; t: ReturnType<typeof getTranslator>; locale: Locale; page?: boolean }) {
  const Name = page ? "h1" : "h3";
  // In the window the buttons are small and stay at the top while it scrolls (owner, 24.12.2026); on the page the button is under the text.
  const actions = (
    <div className={page ? "actions" : "actions top"}>
      <a className={b.closed ? "btn ghost" : "btn"} href={`https://t.me/${b.user}`} target="_blank" rel="noopener">{t("btn.open_tg")}</a>
      {!page && <button type="button" className="btn ghost" popoverTarget={`preview-${b.id}`} popoverTargetAction="hide">{t("btn.close")}</button>}
    </div>
  );
  return (
    <>
      {!page && actions}
      <div className="preview-head">
        <img src={asset(b.img)} alt="" width={56} height={56} loading={page ? "eager" : "lazy"} decoding="async" />
        <div>
          <Name>{b.name}</Name>
          {b.closed && <span className="badge static">{t("badge.private")}</span>}
        </div>
      </div>
      <p>{t(b.long ?? b.desc)}</p>
      {b.demo && (
        <>
          <div className="phone">
            <iframe src={asset(b.demo)} title={b.name} loading="lazy" />
          </div>
          <p className="note">{t("demo.note")}</p>
        </>
      )}
      {page && actions}
      {!b.demo && <BotPhone b={b} t={t} locale={locale} />}
    </>
  );
}
