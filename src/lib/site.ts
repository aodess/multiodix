export const SITE_NAME = "Multiodix";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://multiodix.com";
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const CONTACT_EMAIL = "support@multiodix.com";
/** Support manager Avia in Telegram (the company's Telegram account). */
export const SUPPORT_TELEGRAM = "Avia_Odix";
/** The company's tech news channel ИИИ in Telegram (one channel; Telegram translates the posts into the reader's language). */
export const NEWS_CHANNEL = "introvertplusai";

/** URL of a file in /public, including the base path used for preview hosting. */
export function asset(path: string): string {
  return `${BASE_PATH}${path}`;
}
