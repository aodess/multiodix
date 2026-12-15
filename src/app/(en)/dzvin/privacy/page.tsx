import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";
import { getTranslator } from "@/lib/i18n";
import { asset, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "DZVIN Privacy Policy | Multiodix",
  description: "How DZVIN handles call audio and data.",
  alternates: { canonical: "/dzvin/privacy/" },
  icons: { icon: asset("/favicon.svg") },
};

export default function Page() {
  const t = getTranslator("en");
  const html = fs.readFileSync(path.join(process.cwd(), "src/content/legal/dzvin.html"), "utf8");
  return (
    <>
      <header className="top">
        <div className="wrap">
          <Link className="brand" href="/" aria-label="Multiodix">
            <Logo />
            Multiodix
          </Link>
        </div>
      </header>
      <main className="wrap legal" dangerouslySetInnerHTML={{ __html: html }} />
      <SiteFooter t={t} />
    </>
  );
}
