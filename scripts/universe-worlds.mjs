// Общая карта вселенной (/cabinet/): снимок справочника подключённых миров -> public/cabinet/full/worlds.json.
// Зритель берёт этот файл с сайта, а из api.multiodix.com только то, что появилось позже (after = next): тысячи зрителей не нагружают базу.
// Справочник не ответил — остаётся прежний снимок. Убранные и скрытые по жалобам миры уходят из снимка при следующей сборке.
import { writeFileSync } from 'node:fs';
const API = process.env.MX_API || 'https://api.multiodix.com', OUT = new URL('../public/cabinet/full/worlds.json', import.meta.url);
try {
  const worlds = [];
  let after = 0;
  for (let i = 0; i < 1000; i++) {
    const r = await fetch(`${API}/v1/worlds?limit=1000&after=${after}`, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('ответ ' + r.status);
    const j = await r.json();
    worlds.push(...j.worlds);
    if (j.worlds.length) after = j.worlds[j.worlds.length - 1].seq;
    if (!j.next) break;
  }
  writeFileSync(OUT, JSON.stringify({ t: Math.round(Date.now() / 1000), next: after, worlds }) + '\n');
  console.log('Миры:', worlds.length);
} catch (e) { console.warn('Миры: справочник не ответил,', e.message); }
