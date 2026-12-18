import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { Logo } from "./Logo";
import { SiteFooter } from "./SiteFooter";
import { getTranslator } from "@/lib/i18n";

/** A plain legal or support page whose HTML lives in src/content/legal/<file>.html. */
export function DocPage({ file }: { file: string }) {
  const t = getTranslator("en");
  const html = fs.readFileSync(path.join(process.cwd(), "src/content/legal", `${file}.html`), "utf8");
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
      <main id="main" className="wrap legal" dangerouslySetInnerHTML={{ __html: html }} />
      <SiteFooter t={t} />
    </>
  );
}
