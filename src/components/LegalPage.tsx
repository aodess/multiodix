import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { appSlug, getApp, type AppId } from "@/content/apps";
import { getTranslator } from "@/lib/i18n";
import { Logo } from "./Logo";
import { SiteFooter } from "./SiteFooter";

/** Privacy policy page. The policy text is the canonical English and Russian version. */
export function LegalPage({ id }: { id: AppId }) {
  const t = getTranslator("en");
  const app = getApp(id);
  const html = fs.readFileSync(path.join(process.cwd(), "src/content/legal", `${id}.html`), "utf8");
  return (
    <>
      <header className="top">
        <div className="wrap">
          <Link className="brand" href="/" aria-label="Multiodix">
            <Logo />
            Multiodix
          </Link>
          <nav className="links">
            <Link href={`/${appSlug(app)}/`}>{app.name}</Link>
          </nav>
        </div>
      </header>
      <main id="main" className="wrap legal" dangerouslySetInnerHTML={{ __html: html }} />
      <SiteFooter t={t} />
    </>
  );
}
