import type { Metadata } from "next";
import { BOT_PAGES, botPath } from "@/content/showcase";
import { getTranslator, localePath, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { BotCard } from "./BotCard";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

const find = (id: string) => BOT_PAGES.find((b) => b.id === id);
export const botParams = () => BOT_PAGES.map((b) => ({ bot: b.id }));

/** Search title: the first words of the description, which are the words people search with. */
function headline(text: string): string {
  const first = text.split(/[.。।]\s|[。।]|[:：]\s?|\s[—–]\s/)[0].trim();
  if (first.length <= 70) return first;
  const cut = first.slice(0, 70);
  return cut.includes(" ") ? cut.slice(0, cut.lastIndexOf(" ")).replace(/[,،、]$/, "") : cut;
}

export function botMetadata(locale: Locale, id: string): Metadata {
  const b = find(id);
  if (!b?.long) return {};
  const text = getTranslator(locale)(b.long);
  return pageMetadata(locale, botPath(b), `${headline(text)} — ${b.name}`, text);
}

/** A small page of one bot: the same card that opens as a window on the home page, with an address of its own for search. */
export function BotPage({ locale, id }: { locale: Locale; id: string }) {
  const t = getTranslator(locale);
  const b = find(id);
  if (!b) return null;
  return (
    <>
      <SiteHeader locale={locale} t={t} path={botPath(b)} back={{ href: localePath(locale, "/"), label: "Multiodix" }} />
      <main id="main" className="wrap">
        <div className="preview bot-page"><BotCard b={b} t={t} locale={locale} page /></div>
      </main>
      <SiteFooter t={t} />
    </>
  );
}
