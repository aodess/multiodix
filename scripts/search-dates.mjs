// Honest "last changed" dates for search engines (runs after finish-build).
//
// Every build used to stamp all pages with the build time and announce the whole site again, even when one page
// changed. Search engines stop trusting such dates. Now the text a searcher sees (title, description, page text) is
// hashed and compared with the previous release (search-state.json on the live site): the date moves only when the
// text moved, and out/indexnow.json lists only the changed pages — the deploy job sends that list to IndexNow.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const SITE = "https://multiodix.com";
const KEY = "90c63b7cd9c5f70fdb1e7a507201b39c";
const now = new Date().toISOString();

let previous = null;
try {
  const res = await fetch(`${SITE}/search-state.json?v=${Date.now()}`, { signal: AbortSignal.timeout(20000) });
  if (res.ok) previous = await res.json();
  else console.log(`search-dates: no previous state (${res.status})`);
} catch (error) {
  console.log(`search-dates: previous state not read (${error.message})`);
}

function fingerprint(html) {
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? "";
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
  const text = (html.match(/<body[\s\S]*<\/body>/)?.[0] ?? html)
    .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return createHash("sha256").update(`${title}\n${description}\n${text}`).digest("hex").slice(0, 16);
}

const state = {};
const changed = [];
const sitemap = readFileSync("out/sitemap.xml", "utf8").replace(/<url>[\s\S]*?<\/url>/g, (block) => {
  const url = block.match(/<loc>([^<]+)<\/loc>/)[1];
  const file = `out${new URL(url).pathname}index.html`;
  if (!existsSync(file)) throw new Error(`search-dates: ${url} is in the sitemap but ${file} was not built`);
  const hash = fingerprint(readFileSync(file, "utf8"));
  const old = previous?.[url];
  const date = old?.[0] === hash ? old[1] : now;
  if (date === now) changed.push(url);
  state[url] = [hash, date];
  const bare = block.replace(/\s*<lastmod>[^<]*<\/lastmod>/, "");
  return bare.replace("</loc>", `</loc>\n<lastmod>${date}</lastmod>`);
});

writeFileSync("out/sitemap.xml", sitemap);
writeFileSync("out/search-state.json", JSON.stringify(state));
writeFileSync("out/indexnow.json", JSON.stringify({ host: "multiodix.com", key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: changed }));
console.log(`search-dates: ${Object.keys(state).length} pages, ${changed.length} changed since the previous release`);
