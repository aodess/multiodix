import type { ReactNode } from "react";
import { direction, type Locale } from "@/lib/i18n";
import { languageRedirectScript } from "@/lib/lang-detect";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/site";
// Self-hosted fonts (no external requests). Each file carries a unicode-range,
// so a visitor only downloads the scripts their language needs.
import "@fontsource-variable/science-gothic/wght.css";
import "@fontsource-variable/geologica/index.css";
import "@fontsource/ibm-plex-sans-hebrew/hebrew-400.css";
import "@fontsource/ibm-plex-sans-hebrew/hebrew-600.css";
import "@fontsource/ibm-plex-sans-hebrew/hebrew-700.css";
import "@fontsource-variable/vazirmatn/index.css";
import "@fontsource-variable/anek-devanagari/index.css";
import "@fontsource/chakra-petch/thai-600.css";
import "@fontsource/chakra-petch/thai-700.css";

/** Tells search engines who runs the site (shown in Google's knowledge panel and results). */
const ORG_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Multiodix",
  url: `${SITE_URL}/`,
  email: CONTACT_EMAIL,
});

export function RootShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html lang={locale} dir={direction(locale)} suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#06070c" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ORG_JSON_LD }} />
        <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js")' }} />
        {locale === "en" && <script dangerouslySetInnerHTML={{ __html: languageRedirectScript() }} />}
      </head>
      <body>{children}</body>
    </html>
  );
}
