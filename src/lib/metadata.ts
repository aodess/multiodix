import type { Metadata } from "next";
import { getTranslator, LOCALES, localePath, type Locale } from "./i18n";
import { asset, SITE_URL } from "./site";

/**
 * Search title of an app page: name plus what the app is, in the page's language (the line already shown on the site).
 * Without it all 24 language versions had the same title ("CHUYOU | Multiodix") and said nothing to a searcher.
 */
const TITLE_LINES: Record<string, string> = {
  "/chuyou/": "chuyou.tag",
  "/worldtalk/": "worldtalk.tag",
  "/dzvin/": "dzvin.tag",
  "/ride/": "ride.tag",
  "/dating-games/": "dating.h1",
  "/zehoze/": "zehoze.tag",
  "/universe/": "universe.tag",
};

/** Metadata for a localized page, with links to the same page in every language. */
export function pageMetadata(locale: Locale, path: string, title?: string, description?: string): Metadata {
  const t = getTranslator(locale);
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l] = localePath(l, path);
  languages["x-default"] = path;
  // The home page: what the company does, in the words people search with ("app development", "Telegram bot").
  const line = TITLE_LINES[path] ? t(TITLE_LINES[path] as Parameters<typeof t>[0]).replace(/[.。।]$/, "") : "";
  const fullTitle = title ? `${title}${line ? `: ${line}` : ""} | Multiodix` : t("meta.home.t");
  const desc = description ?? t("meta.home.d");
  return {
    metadataBase: new URL(SITE_URL),
    title: fullTitle,
    description: desc,
    alternates: { canonical: localePath(locale, path), languages },
    // Google Search shows a PNG/ICO icon of 48 px and up more reliably than an SVG.
    icons: { icon: [{ url: asset("/favicon.ico"), sizes: "48x48" }, { url: asset("/icon-192.png"), sizes: "192x192", type: "image/png" }, { url: asset("/favicon.svg"), type: "image/svg+xml", sizes: "any" }] },
    openGraph: {
      title: fullTitle,
      description: desc,
      siteName: "Multiodix",
      type: "website",
      url: localePath(locale, path),
      locale,
      images: [{ url: asset("/og.png"), width: 1200, height: 630, alt: "Multiodix" }],
    },
    twitter: { card: "summary_large_image", images: [asset("/og.png")] },
  };
}
