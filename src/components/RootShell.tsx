import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import { preload } from "react-dom";
import { direction, type Locale } from "@/lib/i18n";
import { languageRedirectScript } from "@/lib/lang-detect";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/site";
import { FONT_FACE_CSS, fontPreloads } from "@/lib/fonts";

// One spelling for every language of the site that does not use Latin letters:
// ru, uk, he, ar, fa, el, zh, ja, ko, hi, th. The other 13 languages write "Multiodix" as it is.
const BRAND_SPELLINGS = [
  "Мультиодикс",
  "Мультіодікс",
  "מולטיאודיקס",
  "مولتيوديكس",
  "مولتیودیکس",
  "Μουλτιόντιξ",
  "穆尔蒂奥迪克斯",
  "マルチオディクス",
  "멀티오딕스",
  "मल्टीओडिक्स",
  "มัลติโอดิกซ์",
];

/** Tells search engines who runs the site (shown in Google's knowledge panel and results). */
const ORG_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: "Multiodix",
      // The same name as people type it in Russian, Ukrainian and Hebrew, so a search in those letters finds us.
      alternateName: BRAND_SPELLINGS,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/favicon.svg`,
      email: CONTACT_EMAIL,
    },
    // Lets Google show "Multiodix" as the site name in results.
    { "@type": "WebSite", "@id": `${SITE_URL}/#site`, name: "Multiodix", alternateName: BRAND_SPELLINGS, url: `${SITE_URL}/`, publisher: { "@id": `${SITE_URL}/#org` } },
  ],
});

/**
 * The site's whole browser code (scroll-in reveal, language menu, hero animation). It is written
 * into every page, so nothing else has to be downloaded before the page is alive.
 * scripts/finish-build.mjs minifies it and removes the framework's own scripts from the built pages.
 */
const SITE_SCRIPT = readFileSync(join(process.cwd(), "src/client/site.js"), "utf8");

export function RootShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  // Ask for the page's two fonts at once, together with the styles, so the text is drawn already in them.
  for (const href of fontPreloads(locale)) preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <html lang={locale} dir={direction(locale)} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#06070c" />
        <style dangerouslySetInnerHTML={{ __html: FONT_FACE_CSS }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ORG_JSON_LD }} />
        {/* "js" switches on the scroll-in reveal styles before the first paint */}
        <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js")' }} />
        {locale === "en" && <script data-mx="redirect" dangerouslySetInnerHTML={{ __html: languageRedirectScript() }} />}
      </head>
      <body>
        {children}
        <script data-mx="site" dangerouslySetInnerHTML={{ __html: SITE_SCRIPT }} />
      </body>
    </html>
  );
}
