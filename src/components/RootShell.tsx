import type { ReactNode } from "react";
import { direction, type Locale } from "@/lib/i18n";
import { languageRedirectScript } from "@/lib/lang-detect";

export function RootShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html lang={locale} dir={direction(locale)}>
      <head>
        <meta name="theme-color" content="#06070c" />
        {locale === "en" && <script dangerouslySetInnerHTML={{ __html: languageRedirectScript() }} />}
      </head>
      <body>{children}</body>
    </html>
  );
}
