// Before each build: ask the App Store and Google Play whether each app is already published,
// so a card switches to "Production" with a working store link on its own, the day the store releases it.
// App Store ids and Google Play packages are read from src/content/apps.ts (appStoreId / playId).
// Result: src/content/store-status.json. If a store can't be reached, the committed value is kept.
import fs from "node:fs";

const APPS = "src/content/apps.ts";
const OUT = "src/content/store-status.json";

const src = fs.readFileSync(APPS, "utf8");
const appleIds = [...src.matchAll(/appStoreId:\s*"(\d+)"/g)].map((m) => m[1]);
// ZigZug is excluded from the public app catalogue. Its transfer page needs the listing status.
const zigzug = JSON.parse(fs.readFileSync("src/content/zigzug-transfer.json", "utf8"));
const playIds = [...src.matchAll(/playId:\s*"([\w.]+)"/g)].map((m) => m[1]);

let prev = { apple: {}, play: {} };
try {
  prev = JSON.parse(fs.readFileSync(OUT, "utf8"));
} catch {}
const next = { apple: { ...prev.apple }, play: { ...prev.play } };

async function get(url) {
  return fetch(url, { signal: AbortSignal.timeout(15000), headers: { "user-agent": "Mozilla/5.0 multiodix-site-build" } });
}

// App Store: one lookup for all ids; the US store first, then Israel for anything missing.
if (appleIds.length || zigzug.appStoreId) {
  const found = new Set();
  let reached = false;
  for (const country of ["us", "il"]) {
    const left = appleIds.filter((id) => !found.has(id));
    if (country === "il" && !left.includes(zigzug.appStoreId)) left.push(zigzug.appStoreId);
    if (!left.length) continue;
    try {
      const r = await get(`https://itunes.apple.com/lookup?id=${left.join(",")}&country=${country}`);
      if (!r.ok) throw new Error("HTTP " + r.status);
      const j = await r.json();
      for (const it of j.results ?? []) if (it.trackId) found.add(String(it.trackId));
      if (country === "il") {
        next.apple[zigzug.appStoreId] = (j.results ?? []).some(
          (it) => String(it.trackId) === zigzug.appStoreId && it.bundleId === zigzug.bundleId,
        );
      }
      reached = true;
    } catch (e) {
      console.log(`store-status: App Store (${country}) not reached (${e.message})`);
    }
  }
  if (reached) for (const id of appleIds) {
    if (id !== zigzug.appStoreId) next.apple[id] = found.has(id);
  }
}

// Google Play: a published app has a public page (200); an unpublished one answers 404.
for (const pkg of playIds) {
  try {
    const r = await get(`https://play.google.com/store/apps/details?id=${pkg}&hl=en`);
    if (r.status === 200) next.play[pkg] = true;
    else if (r.status === 404) next.play[pkg] = false;
    else throw new Error("HTTP " + r.status);
  } catch (e) {
    console.log(`store-status: Google Play ${pkg} not reached (${e.message}), kept ${prev.play?.[pkg] ?? false}`);
  }
}

fs.writeFileSync(OUT, JSON.stringify(next, null, 2) + "\n");
console.log("store-status:", JSON.stringify(next));
