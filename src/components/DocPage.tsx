import fs from "node:fs";
import path from "node:path";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { getTranslator } from "@/lib/i18n";

/** The page the arrow in the header leads to: the app the document belongs to. */
const APPS: Record<string, string> = { chuyou: "CHUYOU", dzvin: "DZVIN", ride: "CHUYOU Ride", zigzug: "ZigZug", universe: "Multiodix" };
function backOf(file: string) {
  const app = file.split("-")[0];
  return APPS[app] && file !== "zigzug" ? { href: `/${app}/`, label: APPS[app] } : { href: "/", label: "Multiodix" };
}

/** A plain legal or support page whose HTML lives in src/content/legal/<file>.html. */
export function DocPage({ file }: { file: string }) {
  const t = getTranslator("en");
  const html = fs.readFileSync(path.join(process.cwd(), "src/content/legal", `${file}.html`), "utf8");
  return (
    <>
      <SiteHeader locale="en" t={t} back={backOf(file)} />
      <main id="main" className="wrap legal" dangerouslySetInnerHTML={{ __html: html }} />
      <SiteFooter t={t} />
    </>
  );
}
