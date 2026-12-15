import type { Metadata } from "next";
import { getTranslator, LOCALES, localePath, type Locale } from "./i18n";
import { asset, SITE_URL } from "./site";

/** Metadata for a localized page, with links to the same page in every language. */
export function pageMetadata(locale: Locale, path: string, title?: string, description?: string): Metadata {
  const t = getTranslator(locale);
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l] = localePath(l, path);
  languages["x-default"] = path;
  const fullTitle = title ? `${title} | Multiodix` : `Multiodix — ${t("hero.title")}`;
  const desc = description ?? t("hero.sub");
  return {
    metadataBase: new URL(SITE_URL),
    title: fullTitle,
    description: desc,
    alternates: { canonical: localePath(locale, path), languages },
    icons: { icon: asset("/favicon.svg") },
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
