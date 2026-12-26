import type React from "react";
import { TESTER_PAGES } from "@/content/apps";
import { getTranslator, localePath, type Locale, type MessageKey } from "@/lib/i18n";
import { asset, SUPPORT_TELEGRAM } from "@/lib/site";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** "Become a tester" for Android: three steps, each a link (Google group, the Play test, the download); two when the app says so (`short`). */
export function TesterPage({ locale, id }: { locale: Locale; id: string }) {
  const t = getTranslator(locale);
  const s = TESTER_PAGES[id];
  const tx = (k: MessageKey) => t(k).split("{app}").join(s.name);
  const ready = Boolean(s.group);
  const steps: [MessageKey, MessageKey, MessageKey, string | undefined][] = [
    ["tst.s1h", "tst.s1p", "tst.s1b", s.group],
    ["tst.s2h", s.short?.step2 ?? "tst.s2p", "tst.s2b", `https://play.google.com/apps/testing/${s.playId}`],
    ["tst.s3h", "tst.s3p", "tst.s3b", `https://play.google.com/store/apps/details?id=${s.playId}`],
  ];
  if (s.short) steps.pop(); // the test page itself leads to the download
  return (
    <>
      <SiteHeader locale={locale} t={t} path={`/${s.slug}/testers/`} back={{ href: localePath(locale, `/${s.slug}/`), label: s.name }} />
      <main id="main" className={`wrap page page-testers page-${id}`}>
        <div className="reveal">
          <img className="app-icon" src={asset(s.icon)} alt={s.name} width={84} height={84} />
          <p className="app-name">{s.name}</p>
          <h1 className="grad">{tx("tst.title")}</h1>
          {s.gift && <p className="lead tst-gift">🎁 {tx(s.gift)}</p>}
          <p className="lead">{tx(s.playPending && s.wait ? s.wait : "tst.note")}</p>
          {!ready && <p className="tst-soon">{tx("tst.soon")}</p>}
        </div>
        <ol className={`tst-steps${s.short ? " two" : ""}`}>
          {steps.map(([h, p, b, href], i) => (
            <li key={h} className="feat reveal" style={{ ["--d" as string]: `${i * 0.12}s` } as React.CSSProperties}>
              <span className="tst-n" aria-hidden="true">{i + 1}</span>
              <h4>{tx(h)}</h4>
              <p>{tx(p)}</p>
              {ready && href && (i === 0 || !s.playPending) ? (
                <a className="btn" href={href} target="_blank" rel="noopener">{tx(b)}</a>
              ) : (
                <span className="btn ghost off" aria-disabled="true">{tx(b)}</span>
              )}
            </li>
          ))}
        </ol>
        {s.short && (
          <div className="tst-help reveal">
            <p>{tx(s.short.next)}</p>
            <p>{tx(s.short.web)}</p>
            <a className="btn ghost" href={s.short.webUrl}>{tx(s.short.webButton)}</a>
          </div>
        )}
        <p className="tst-help reveal">
          {tx("tst.help")}{" "}
          <a className="mail" dir="ltr" href={`https://t.me/${SUPPORT_TELEGRAM}`} target="_blank" rel="noopener">@{SUPPORT_TELEGRAM}</a>
        </p>
      </main>
      <SiteFooter t={t} locale={locale} />
    </>
  );
}
