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
  /** Longer text (words people search for) shown in a window before the bot opens; `demo` adds a live demo to it. */
  long?: MessageKey;
  demo?: string;
}

export const BOTS: Bot[] = [
  { id: "media-clean", name: "Media Clean", user: "AIMediaclean_bot", img: "/img/bots/media-clean.webp", desc: "b.mc", long: "b.mc.long" },
  { id: "media-clean-save", name: "Media Clean Save", user: "MediaCleanSave_bot", img: "/img/bots/media-clean-save.webp", desc: "b.mcs", long: "b.mcs.long" },
  { id: "chat-xray", name: "Chat X-Ray", user: "ChatXrayBot", img: "/img/bots/chat-xray.webp", desc: "b.xray", long: "b.xray.long" },
  { id: "games", name: "Couple Games", user: "datingamess_bot", img: "/img/bots/games.webp", desc: "b.games", long: "b.games.long" },
  { id: "reels", name: "Reels Activ", user: "reels_activ_bot", img: "/img/bots/reels.webp", desc: "b.reels", long: "b.reels.long" },
  { id: "bloggers", name: "Bloggers Market", user: "BloggersMarketBot", img: "/img/bots/bloggers.webp", desc: "b.bloggers", long: "b.bloggers.long" },
  { id: "promo", name: "Promote & Get Subs", user: "SubsFlowBot_bot", img: "/img/bots/promo.webp", desc: "b.promo", long: "b.promo.long" },
  { id: "mp3", name: "Video to MP3", user: "VideoToMp3SoundBot", img: "/img/bots/mp3.webp", desc: "b.mp3", long: "b.mp3.long" },
  { id: "nosave", name: "NoSaveChat", user: "NoSaveChatBot", img: "/img/bots/nosave.webp", desc: "b.nosave", long: "b.nosave.long" },
  { id: "mail", name: "OneTapMail", user: "OneTapMailBot", img: "/img/bots/mail.webp", desc: "b.mail", long: "b.mail.long" },
  { id: "zigzug", name: "ZigZug", user: "Zigzug_bot", img: "/img/bots/zigzug.webp", desc: "b.zigzug", long: "b.zigzug.long" },
  { id: "crypto", name: "Crypto Bot", user: "criptoviy_bot", img: "/img/bots/crypto.webp", desc: "b.crypto", closed: true, long: "b.crypto.long", demo: "/demo/crypto/" },
];

/** Bots with a small page of their own at /bots/<id>/ (in all languages); a closed bot has only its window. */
export const BOT_PAGES = BOTS.filter((b) => b.long && !b.closed);
export const botPath = (b: Bot) => `/bots/${b.id}/`;
