import type { MetadataRoute } from "next";
import { LOCALES, localePath } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

const PAGES = ["/", "/chuyou/", "/worldtalk/", "/dzvin/", "/ride/", "/dating-games/", "/dating-games/testers/"];

/** Build time: tells Google when the pages last changed. */
const BUILT = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  for (const page of PAGES) {
    for (const l of LOCALES) {
      const languages: Record<string, string> = {};
      for (const o of LOCALES) languages[o] = `${SITE_URL}${localePath(o, page)}`;
      languages["x-default"] = `${SITE_URL}${page}`;
      entries.push({ url: `${SITE_URL}${localePath(l, page)}`, lastModified: BUILT, alternates: { languages } });
    }
  }
  entries.push({ url: `${SITE_URL}/chuyou/privacy/` }, { url: `${SITE_URL}/worldtalk/privacy/` }, { url: `${SITE_URL}/dzvin/privacy/` }, { url: `${SITE_URL}/chuyou/terms/` }, { url: `${SITE_URL}/chuyou/support/` }, { url: `${SITE_URL}/dzvin/support/` }, { url: `${SITE_URL}/ride/privacy/` }, { url: `${SITE_URL}/ride/support/` });
  return entries;
}
