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
 * Marks the page as scripted and starts the scroll-in reveal as soon as the HTML is read,
 * without waiting for the rest of the scripts: sections below the first screen are never left blank.
 * (Effects.tsx repeats this for pages opened later without a full reload.)
 */
const REVEAL_SCRIPT = `document.documentElement.classList.add("js");
document.addEventListener("DOMContentLoaded",function(){var n=document.querySelectorAll(".reveal");
if(!("IntersectionObserver" in window)){n.forEach(function(e){e.classList.add("in")});return}
var o=new IntersectionObserver(function(l){l.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");o.unobserve(e.target)}})},{threshold:.12});
n.forEach(function(e){o.observe(e)})});`;

export function RootShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  // Ask for the page's two fonts at once, together with the styles, so the text is drawn already in them.
  for (const href of fontPreloads(locale)) preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <html lang={locale} dir={direction(locale)} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#06070c" />
        <style dangerouslySetInnerHTML={{ __html: FONT_FACE_CSS }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ORG_JSON_LD }} />
        <script dangerouslySetInnerHTML={{ __html: REVEAL_SCRIPT }} />
        {locale === "en" && <script dangerouslySetInnerHTML={{ __html: languageRedirectScript() }} />}
      </head>
      <body>{children}</body>
    </html>
  );
}
