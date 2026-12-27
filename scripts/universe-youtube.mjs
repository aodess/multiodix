// Галактика YouTube во вселенной (/cabinet/): открытые ленты каналов (RSS, без ключа и без входа) -> public/cabinet/full/yt.json.
// Запускается при каждой сборке сайта, то есть не реже раза в сутки. Канал не ответил — остаются его прежние ролики.
// Файл: {t: когда собран, ch: [[id, имя, тема, [[ролик, название, просмотры, дата в секундах, 1 — вертикальный], …]], …]}
import { readFileSync, writeFileSync } from 'node:fs';
const OUT = new URL('../public/cabinet/full/yt.json', import.meta.url);
const CH = {
  show: 'UCX6OQ3DkcsbYNE6H8uQQuVA UCRijo3ddMTht_IHyNSNXpNQ UC8M5YVWQan_3Elm-URehz9w UCWeg2Pkate69NFdBeuRFTAw UCZf__ehlCEBPop-_sldpBUQ',
  sci: 'UCHnyfMqiRRG1u-2MsSQLbXA UCsXVk37bltHxD1rDPwtNM8Q UCY1kMZp36IQSyNx_9h4mpCg UC6107grRI4m0o2-emgoDnAA UC6nSFpj9HTCZ5t-N3Rm3-HA UCbdSYaPD-lr1kW27UJuk8Pw UC2Ru64PHqW4FxoP0xhQRvJg',
  space: 'UCLA_DiR1FfKNvjuUpBHmylQ UCtI0Hodo5o5dUb67FeUjDeA UCqoAEDirJPjEUFcF2FklnBA',
  learn: 'UCAuUUnT6oDeKwE6v1NGQxug UCsooa4yRKGN_zEE8iknghZA UCX6b17PVsYBQ0ip5gyeme-Q UCYO_jab_esuFRV4b17AJtAw UCKHhA5hN2UohhFDfNXB_cvQ',
  tech: 'UCBJycsmduvYEL83R_U4JriQ UCXuqSBlHAE6Xw-yeJA0Tunw UCsBjURrPoezykLs9EqgamOA UCbfYPyITQ-7l4upoX8nvctg UCXZCJLdBC09xxGZ6gcdrc6A UCK8sQmJBp8GCxrOtXWBpyEA UCt7sv-NKh44rHAEb-qCCxvA',
  life: 'UCpVm7bg6pXKo1Pr6k5kxG9A UCwmZiChSryoWQCZMIQezgTg UCIEv3lZ_tNXHzL3ox-_uUGQ UCECJDeK0MNapZbpaOzxrUPA UC0lT9K8Wfuc1KPqm6YjRf1A',
  music: 'UCq-Fj5jknLsUf-MWSy4_brA UCOmHUn--16B90oW2L6FRR3A UC4eYXhJI4-7wSWc8UNRwD4A UC2Qw1dzXDBAZPwS7zm37g8g UCSJ4gkVC6NrvII8umztf0Ow',
  sport: 'UCTl3QQTvqHFjurroKxexy2Q UCpcTrCXblq78GZrTUTLWeBw UCB_qr75-ydFVKSF9Dmo6izg UCWJ2lWNubArHWmf3FIHbfcQ',
  game: 'UC1ZRevxBskfZ2HI-hgaAuxQ UC-2Y8dQb0S6DtpxNgAKoJKA UCWOA1ZGywLbqmigxE4Qlvuw',
};
const un = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const one = (x, re) => { const m = x.match(re); return m ? un(m[1]).trim() : ''; };
let old = { ch: [] };
try { old = JSON.parse(readFileSync(OUT, 'utf8')); } catch { /* первый запуск */ }
async function feed(id, theme) {
  const r = await fetch('https://www.youtube.com/feeds/videos.xml?channel_id=' + id, { signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error(String(r.status));
  const [head, ...items] = (await r.text()).split('<entry>');
  const list = items.map((e) => [one(e, /<yt:videoId>([\w-]{11})</), one(e, /<title>([^<]*)</), Number(one(e, /views="(\d+)"/)) || 0,
    Math.round(Date.parse(one(e, /<published>([^<]+)</)) / 1000), /\/shorts\//.test(e) ? 1 : 0]).filter((v) => v[0] && v[1] && v[2] > 0);
  if (!list.length) throw new Error('пусто');
  return [id, one(head, /<title>([^<]*)</), theme, list];
}
const jobs = Object.entries(CH).flatMap(([t, ids]) => ids.split(' ').map((id) => [id, t]));
let fresh = 0;
const ch = (await Promise.all(jobs.map(([id, t]) => feed(id, t).then((c) => { fresh++; return c; }).catch((e) => { console.warn('YouTube', id, e.message); return old.ch.find((c) => c[0] === id); })))).filter(Boolean);
if (fresh > 20) writeFileSync(OUT, JSON.stringify({ t: Math.round(Date.now() / 1000), ch }) + '\n');
console.log('YouTube: каналов', ch.length, 'из', jobs.length, '· свежих', fresh, '· роликов', ch.reduce((n, c) => n + c[3].length, 0));
