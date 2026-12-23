import fs from "node:fs";
import path from "node:path";
import { appSlug, getApp, type AppId } from "@/content/apps";
import { getTranslator } from "@/lib/i18n";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** Privacy policy page. The policy text is the canonical English and Russian version. */
export function LegalPage({ id }: { id: AppId }) {
  const t = getTranslator("en");
  const app = getApp(id);
  const html = fs.readFileSync(path.join(process.cwd(), "src/content/legal", `${id}.html`), "utf8");
  return (
    <>
      <SiteHeader locale="en" t={t} back={{ href: `/${appSlug(app)}/`, label: app.name }} />
      <main id="main" className="wrap legal" dangerouslySetInnerHTML={{ __html: html }} />
      <SiteFooter t={t} />
    </>
  );
}
