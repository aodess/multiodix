// Before each build: copy the live CHUYOU terms (prices come from the app's admin panel)
// from the app server, so multiodix.com/chuyou/terms/ always shows the current numbers.
// If the server can't be reached, the committed copy is kept.
import fs from "node:fs";
const SRC = "https://web-production-86d2dc27.up.railway.app/terms";
const OUT = "src/content/legal/chuyou-terms.html";
try {
  const r = await fetch(SRC, { signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error("HTTP " + r.status);
  const html = await r.text();
  const m = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const body = (m ? m[1] : html).replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/href="\/privacy"/g, 'href="/chuyou/privacy/"')
    .replace(/Evgeniy Osadchenko/g, "Multiodix")
    .trim();
  if (!body.includes("CHUYOU") || /\{\{\w+\}\}/.test(body)) throw new Error("unexpected content");
  fs.writeFileSync(OUT, body + "\n");
  console.log("fetch-legal: updated", OUT);
} catch (e) {
  console.log("fetch-legal: kept committed copy (" + e.message + ")");
}
