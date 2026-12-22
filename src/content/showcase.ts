import type { Locale, MessageKey } from "@/lib/i18n";

/**
 * Landing pages and Telegram bots shown on the home page.
 * Each landing lists the paths of its own language versions;
 * a visitor whose language the site lacks gets the English version.
 */
export interface Landing {
  id: string;
  name: string;
  img: string;
  desc: MessageKey;
  base: string;
  langs: Partial<Record<Locale, string>> & { en: string };
}

export const LANDINGS: Landing[] = [
  {
    id: "barbara",
    name: "Barbara Shop",
    img: "/img/landings/barbara.webp",
    desc: "l.barbara",
    base: "https://www.barbarashop.co.il",
    langs: { he: "/", ru: "/ru/", en: "/en/", es: "/es/", fr: "/fr/" },
  },
  {
    id: "massage",
    name: "Massage Profi",
    img: "/img/landings/massage.webp",
    desc: "l.massage",
    base: "https://www.massage-profi.co.il",
    langs: { he: "/", ru: "/ru/", en: "/en/", es: "/es/", fr: "/fr/" },
  },
  {
    id: "pauza",
    name: "PAUZA",
    img: "/img/landings/pauza.webp",
    desc: "l.pauza",
    base: "https://pauza-desert-production.up.railway.app",
    langs: { ru: "/", en: "/en/", he: "/he/" },
  },
  {
    id: "sugarmommy",
    name: "Sugar Mommy",
    img: "/img/landings/sugarmommy.webp",
    desc: "l.sugarmommy",
    base: "https://web-production-cb2d74.up.railway.app",
    langs: { he: "/", ru: "/ru/", en: "/en/" },
  },
];

export function landingUrl(l: Landing, locale: Locale): string {
  return l.base + (l.langs[locale] ?? l.langs.en);
}

export interface Bot {
  id: string;
  name: string;
  user: string;
  img: string;
  desc: MessageKey;
  closed?: boolean;
  /** Longer text and a live demo shown in a preview window instead of opening the bot. */
  long?: MessageKey;
  demo?: string;
}

export const BOTS: Bot[] = [
  { id: "media-clean", name: "Media Clean", user: "AIMediaclean_bot", img: "/img/bots/media-clean.webp", desc: "b.mc" },
  { id: "media-clean-save", name: "Media Clean Save", user: "MediaCleanSave_bot", img: "/img/bots/media-clean-save.webp", desc: "b.mcs" },
  { id: "chat-xray", name: "Chat X-Ray", user: "ChatXrayBot", img: "/img/bots/chat-xray.webp", desc: "b.xray" },
  { id: "games", name: "Couple Games", user: "datingamess_bot", img: "/img/bots/games.webp", desc: "b.games" },
  { id: "reels", name: "Reels Activ", user: "reels_activ_bot", img: "/img/bots/reels.webp", desc: "b.reels" },
  { id: "bloggers", name: "Bloggers Market", user: "BloggersMarketBot", img: "/img/bots/bloggers.webp", desc: "b.bloggers" },
  { id: "zigzug", name: "ZigZug", user: "Zigzug_bot", img: "/img/bots/zigzug.webp", desc: "b.zigzug" },
  { id: "crypto", name: "Crypto Bot", user: "criptoviy_bot", img: "/img/bots/crypto.webp", desc: "b.crypto", closed: true, long: "b.crypto.long", demo: "/demo/crypto/" },
];
