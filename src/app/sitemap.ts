import type { MetadataRoute } from "next";
import { LOCALES, localePath } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

const PAGES = ["/", "/chuyou/", "/worldtalk/"];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  for (const page of PAGES) {
    for (const l of LOCALES) {
      entries.push({ url: `${SITE_URL}${localePath(l, page)}` });
    }
  }
  entries.push({ url: `${SITE_URL}/chuyou/privacy/` }, { url: `${SITE_URL}/worldtalk/privacy/` }, { url: `${SITE_URL}/dzvin/privacy/` }, { url: `${SITE_URL}/chuyou/terms/` }, { url: `${SITE_URL}/chuyou/support/` }, { url: `${SITE_URL}/dzvin/support/` }, { url: `${SITE_URL}/ride/privacy/` }, { url: `${SITE_URL}/ride/support/` });
  return entries;
}
