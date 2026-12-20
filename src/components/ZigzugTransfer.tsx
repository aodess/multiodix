import type { Metadata } from "next";
import Link from "next/link";
import transfer from "@/content/zigzug-transfer.json";
import status from "@/content/store-status.json";
import { direction } from "@/lib/i18n";
import { asset, SITE_URL } from "@/lib/site";
import { Logo } from "./Logo";

export type TransferLanguage = keyof typeof transfer.languages;
export const transferLanguages = Object.keys(transfer.languages) as TransferLanguage[];

function transferPath(language: TransferLanguage) {
  return language === "en" ? "/zigzug/transfer/" : `/zigzug/transfer/${language}/`;
}

export function transferMetadata(language: TransferLanguage): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: transfer.languages[language].title,
    alternates: { canonical: transferPath(language) },
    robots: { index: false, follow: false },
    icons: { icon: asset("/favicon.svg") },
  };
}

export function ZigzugTransfer({ language }: { language: TransferLanguage }) {
  const content = transfer.languages[language];
  const published = (status.apple as Record<string, boolean>)[transfer.appStoreId] === true;
  return (
    <>
      <header className="top">
        <div className="wrap">
          <Link className="brand" href="/"><Logo />Multiodix</Link>
        </div>
      </header>
      <main className="wrap legal zigzug-transfer" id="main" lang={language} dir={direction(language)}>
        <nav className="zigzug-langs">
          {transferLanguages.map((item) => (
            <Link key={item} href={transferPath(item)} hrefLang={item} lang={item}
              aria-current={language === item ? "page" : undefined}>{transfer.languages[item].name}</Link>
          ))}
        </nav>
        <h1>{content.title}</h1>
        <p>{content.intro}</p>
        <a className="btn" href="zigzug://link">{content.open}</a>
        {published ? (
          <>
            <p><a href={`https://apps.apple.com/il/app/id${transfer.appStoreId}`}>{content.install}</a></p>
            <p>{content.afterInstall}</p>
          </>
        ) : <p>{content.testing}</p>}
        <p>{content.withoutApp}</p>
        <p><a href="https://t.me/Zigzug_bot?start=myprofile">{content.telegram}</a></p>
        <p><Link href={`/zigzug/support/#${language}`}>{content.support}</Link></p>
      </main>
    </>
  );
}
