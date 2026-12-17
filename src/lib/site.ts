export const SITE_NAME = "Multiodix";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://multiodix.com";
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const CONTACT_EMAIL = "legalboostbot@gmail.com";
/** Support manager Avia in Telegram (the company's Telegram account). */
export const SUPPORT_TELEGRAM = "SMMmaster_agent";

/** URL of a file in /public, including the base path used for preview hosting. */
export function asset(path: string): string {
  return `${BASE_PATH}${path}`;
}
