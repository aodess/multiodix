import type { Metadata } from "next";
import { getTranslator, LOCALES, localePath, type Locale } from "./i18n";
import { asset, SITE_URL } from "./site";

/** Metadata for a localized page, with links to the same page in every language. */
export function pageMetadata(locale: Locale, path: string, title?: string, description?: string): Metadata {
  const t = getTranslator(locale);
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l] = localePath(l, path);
  languages["x-default"] = path;
  // The home page: what the company does, in the words people search with ("app development", "Telegram bot").
  const fullTitle = title ? `${title} | Multiodix` : t("meta.home.t");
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
