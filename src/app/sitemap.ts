import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { MetadataRoute } from "next";
import { LOCALES, localePath } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";
import { BOT_PAGES, botPath } from "@/content/showcase";

export const dynamic = "force-static";

/**
 * The sitemap is built from the page folders themselves, so a new page can never be forgotten:
 * every `page.tsx` under `src/app/[lang]` is listed in all languages, and every `page.tsx` that
 * exists only under `src/app/(en)` (privacy policies, terms, support) is listed once, in English.
 */
function pagesIn(dir: string, base = "/"): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name === "page.tsx") found.push(base);
    else if (entry.isDirectory() && !/^[_[(@]/.test(entry.name)) found.push(...pagesIn(join(dir, entry.name), `${base}${entry.name}/`));
  }
  return found;
}

const APP_DIR = join(process.cwd(), "src", "app");
const byDepth = (a: string, b: string) => a.split("/").length - b.split("/").length || a.localeCompare(b);
const LOCALIZED = pagesIn(join(APP_DIR, "[lang]")).sort(byDepth);
// ZigZug (18+): служебные страницы для магазинов, в поиск не отдаём.
const ENGLISH_ONLY = pagesIn(join(APP_DIR, "(en)")).filter((p) => !LOCALIZED.includes(p) && !p.startsWith("/zigzug/")).sort(byDepth);

/** Build time: tells Google when the pages last changed. */
const BUILT = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  for (const page of [...LOCALIZED, ...BOT_PAGES.map(botPath)]) {
    for (const l of LOCALES) {
      const languages: Record<string, string> = {};
      for (const o of LOCALES) languages[o] = `${SITE_URL}${localePath(o, page)}`;
      languages["x-default"] = `${SITE_URL}${page}`;
      entries.push({ url: `${SITE_URL}${localePath(l, page)}`, lastModified: BUILT, alternates: { languages } });
    }
  }
  for (const page of ENGLISH_ONLY) entries.push({ url: `${SITE_URL}${page}` });
  return entries;
}
