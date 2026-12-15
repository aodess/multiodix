import type { ReactNode } from "react";
import { direction, type Locale } from "@/lib/i18n";
import { languageRedirectScript } from "@/lib/lang-detect";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/site";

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
