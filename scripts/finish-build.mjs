// Runs after `next build` (npm "postbuild"). Turns the exported pages into plain, self-contained HTML:
//   1. removes the framework's own scripts: the pages need none of them, all browser code of the
//      site is the small inline script from src/client/site.js;
//   2. writes the styles into the page, so the first screen needs one file plus its two fonts;
//   3. minifies the inline site script;
//   4. moves the language redirect of English pages to the very top of <head>, and removes it from
//      pages that exist only in English (support, terms, policies);
//   5. deletes the files that only the framework scripts would have fetched.
// Safety: if someone adds a component with "use client", the framework scripts are needed again;
// the step then leaves the build untouched and says so.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { minify_sync: minify } = require("next/dist/compiled/terser");

const OUT = "out";
const SRC = "src";

function walk(dir, visit) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, visit);
    else visit(full);
  }
}

const clientComponents = [];
walk(SRC, (file) => {
  if (/\.(tsx?|jsx?)$/.test(file) && /^\s*["']use client["']/.test(fs.readFileSync(file, "utf8"))) clientComponents.push(file);
});
if (clientComponents.length) {
  console.log(
    `finish-build: SKIPPED. These files are client components and need the framework in the browser:\n  ${clientComponents.join("\n  ")}\n` +
      "The site is built to work without it (see README, 'Speed rules'): put browser code into src/client/site.js instead.",
  );
  process.exit(0);
}

const cssCache = new Map();
function css(href) {
  if (!cssCache.has(href)) cssCache.set(href, fs.readFileSync(path.join(OUT, href), "utf8").replace(/<\/style/gi, "<\\/style"));
  return cssCache.get(href);
}

const scriptCache = new Map();
function small(code) {
  if (!scriptCache.has(code)) {
    const result = minify(code, { compress: { passes: 2 }, mangle: true });
    scriptCache.set(code, result.code.replace(/<\/script/gi, "<\\/script"));
  }
  return scriptCache.get(code);
}

let pages = 0;
let englishOnly = 0;
let before = 0;
let after = 0;
walk(OUT, (file) => {
  if (!file.endsWith(".html")) return;
  let html = fs.readFileSync(file, "utf8");
  if (!html.includes("/_next/static/") && !html.includes("__next_f")) return; // not a page of this build (public/demo etc.)
  before += html.length;

  html = html
    .replace(/<script\b[^>]*\bsrc="[^"]*\/_next\/static\/[^"]*"[^>]*><\/script>/g, "")
    .replace(/<script id="_R_">[\s\S]*?<\/script>/g, "")
    .replace(/<script>\(?self\.__next_f[\s\S]*?<\/script>/g, "")
    .replace(/<link rel="preload" as="script"[^>]*>/g, "")
    .replace(/<link rel="stylesheet" href="([^"]*\/_next\/static\/[^"]+\.css)"[^>]*>/g, (_, href) => `<style>${css(href)}</style>`)
    .replace(/(<script data-mx="site">)([\s\S]*?)(<\/script>)/, (_, open, code, close) => open + small(code) + close);

  const redirect = html.match(/<script data-mx="redirect">[\s\S]*?<\/script>/);
  if (redirect) {
    html = html.replace(redirect[0], "");
    // Only pages that exist in the other languages may send the visitor on. Support, terms and policy
    // pages are English-only: a redirect from them would land on a page that does not exist.
    const translated = fs.existsSync(path.join(OUT, "ru", path.relative(OUT, file)));
    if (translated) html = html.replace(/(<meta name="viewport"[^>]*>)/, `$1${redirect[0]}`);
    else englishOnly++;
  }

  if (/__next_f|_next\/static\/[^"']*\.js/.test(html)) throw new Error(`finish-build: framework scripts are still in ${file}`);
  fs.writeFileSync(file, html);
  after += html.length;
  pages++;
});

// Files only the framework scripts would ask for: its JavaScript and the per-page data for it.
let removed = 0;
walk(OUT, (file) => {
  const rel = path.relative(OUT, file);
  const name = path.basename(file);
  const frameworkScript = rel.startsWith(path.join("_next", "static")) && /\.js(\.map)?$/.test(name);
  const pageData = (name === "index.txt" || name.startsWith("__next.")) && name.endsWith(".txt") && !fs.existsSync(path.join("public", rel));
  if (frameworkScript || pageData) {
    fs.rmSync(file);
    removed++;
  }
});

console.log(
  `finish-build: ${pages} pages, HTML ${(before / 1024 / pages).toFixed(0)} KB -> ${(after / 1024 / pages).toFixed(0)} KB each on average; ` +
    `${removed} framework files removed; ${englishOnly} English-only pages keep the visitor (no language redirect)`,
);
