import type { FeatureIconName } from "@/components/FeatureIcon";
import type { MessageKey } from "@/lib/i18n";
import storeStatus from "./store-status.json";

export type AppId = "chuyou" | "worldtalk";

export interface AppInfo {
  id: AppId;
  name: string;
  icon: string;
  storeUrl: string;
  /** Google Play page; without it the Google Play badge shows "Coming soon". */
  playUrl?: string;
  /** Made for iPhone only: the site shows no Google Play badge. */
  iosOnly?: boolean;
  /** Short platform and technology tags on the home page card. */
  chips: string[];
  /** Full technology stack on the app page. */
  stack: string[];
  /** Translation keys used by the app page. */
  keys: {
    tag: MessageKey;
    desc: MessageKey;
    h1: MessageKey;
    steps: [MessageKey, MessageKey, MessageKey];
  };
  /** Extra links shown under the official section. */
  links: { label: string; href: string }[];
  /** Optional short promo video shown under the app's first screen (files in /public). */
  promo?: { src: string; poster: string };
  /** Optional demo of the Google sign-in and consent flow, shown with sound in the Google section. */
  demo?: { src: string; poster: string };
  /** Optional feature cards on the app page ("What's inside"). */
  features?: { icon: FeatureIconName; t: MessageKey; d: MessageKey }[];
}

export const APPS: AppInfo[] = [
  {
    id: "chuyou",
    name: "CHUYOU",
    icon: "/img/chuyou.webp",
    storeUrl: "https://apps.apple.com/app/id6840530989",
    iosOnly: true,
    promo: { src: "/video/chuyou-promo-2.mp4", poster: "/video/chuyou-promo-2.jpg" },
    chips: ["iPhone", "AirPods", "Swift", "Gemini"],
    stack: [
      "Swift", "SwiftUI", "AVFoundation", "Apple Speech & Translation", "Core ML",
      "Gemini Live API", "Soniox real-time ASR", "StoreKit", "Sign in with Apple / Google",
      "Node.js", "Railway", "Codemagic CI",
    ],
    keys: {
      tag: "chuyou.tag",
      desc: "chuyou.desc",
      h1: "chuyou.h1",
      steps: ["chuyou.s1", "chuyou.s2", "chuyou.s3"],
    },
    features: [
      { icon: "ear", t: "chuyou.f1t", d: "chuyou.f1d" },
      { icon: "users", t: "chuyou.f2t", d: "chuyou.f2d" },
      { icon: "dev", t: "chuyou.f3t", d: "chuyou.f3d" },
      { icon: "radar", t: "chuyou.f4t", d: "chuyou.f4d" },
      { icon: "bolt", t: "chuyou.f5t", d: "chuyou.f5d" },
      { icon: "free", t: "chuyou.f6t", d: "chuyou.f6d" },
    ],
    links: [
      { label: "Terms of use", href: "/chuyou/terms/" },
      { label: "Support", href: "/chuyou/support/" },
    ],
  },
  {
    id: "worldtalk",
    name: "WorldTalk",
    icon: "/img/worldtalk.webp",
    storeUrl: "https://apps.apple.com/app/id6838925225",
    promo: { src: "/video/worldtalk-promo.mp4", poster: "/video/worldtalk-promo.jpg" },
    demo: { src: "/video/worldtalk-google-oauth-demo.mp4", poster: "/video/worldtalk-google-oauth-demo.jpg" },
    features: [
      { icon: "mic", t: "worldtalk.f1t", d: "worldtalk.f1d" },
      { icon: "chat", t: "worldtalk.f2t", d: "worldtalk.f2d" },
      { icon: "feed", t: "worldtalk.f3t", d: "worldtalk.f3d" },
      { icon: "radar", t: "worldtalk.f4t", d: "worldtalk.f4d" },
      { icon: "free", t: "worldtalk.f5t", d: "worldtalk.f5d" },
      { icon: "users", t: "worldtalk.f6t", d: "worldtalk.f6d" },
    ],
    chips: ["iPhone", "React Native", "Expo", "Gemini"],
    stack: [
      "TypeScript", "React Native", "Expo", "Expo Router", "Reanimated", "SQLite",
      "TanStack Query", "Gemini Live API", "Node.js", "WebSocket", "PostgreSQL", "MapLibre",
      "Railway",
    ],
    keys: {
      tag: "worldtalk.tag",
      desc: "worldtalk.desc",
      h1: "worldtalk.h1",
      steps: ["worldtalk.s1", "worldtalk.s2", "worldtalk.s3"],
    },
    links: [
      { label: "Web version", href: "https://worldtalk.multiodix.com/" },
      { label: "Delete account", href: "https://web-production-2a4c66e1.up.railway.app/legal/delete-account.html" },
    ],
  },
];

export function getApp(id: AppId): AppInfo {
  const app = APPS.find((a) => a.id === id);
  if (!app) throw new Error(`Unknown app: ${id}`);
  return app;
}

/**
 * Everything shown on the home page. To add a project, add one entry here
 * (and its tag and desc keys in the locale files).
 * appStoreId / playId: the build asks the stores whether the app is out yet (scripts/store-status.mjs).
 * Once a store has it, the card becomes "Production" with a working store badge.
 * Until then the badge says "Coming soon" (or "In review" with review: true).
 * Until the app is in Google Play, the card links to its tester page (TESTER_PAGES, EXTERNAL_TESTER_PAGES).
 */
export interface ProjectCard {
  id: string;
  name: string;
  icon: string;
  chips: string[];
  tag: MessageKey;
  desc: MessageKey;
  /** App with its own page on this site. */
  page?: AppId;
  /** Store links known in advance (apps that were published before the automatic check). */
  storeUrl?: string;
  playUrl?: string;
  /** Made for iPhone only: no Google Play badge. */
  iosOnly?: boolean;
  /** App Store Connect app id and Google Play package, checked at build time. */
  appStoreId?: string;
  playId?: string;
  /** The App Store version is waiting for Apple's review. */
  review?: boolean;
  /** Accent glow of the card. */
  glow: string;
}

export interface ProjectState {
  storeUrl?: string;
  playUrl?: string;
  live: boolean;
  stage: "production" | "pre-production";
}

const STATUS = storeStatus as { apple: Record<string, boolean>; play: Record<string, boolean> };

export function projectState(p: ProjectCard): ProjectState {
  const storeUrl = p.storeUrl ?? (p.appStoreId && STATUS.apple[p.appStoreId] ? `https://apps.apple.com/app/id${p.appStoreId}` : undefined);
  const playUrl = p.playUrl ?? (p.playId && STATUS.play[p.playId] ? `https://play.google.com/store/apps/details?id=${p.playId}` : undefined);
  const live = Boolean(storeUrl || playUrl);
  return { storeUrl, playUrl, live, stage: live ? "production" : "pre-production" };
}

export const PROJECTS: ProjectCard[] = [
  ...APPS.map((a): ProjectCard => ({
    id: a.id,
    name: a.name,
    icon: a.icon,
    chips: a.chips,
    tag: a.keys.tag,
    desc: a.keys.desc,
    page: a.id,
    storeUrl: a.storeUrl,
    playUrl: a.playUrl,
    iosOnly: a.iosOnly,
    glow: a.id === "chuyou" ? "#1238ffaa" : "#3fae8a99",
  })),
  {
    id: "dzvin",
    name: "DZVIN",
    icon: "/img/dzvin.webp",
    chips: ["iPhone", "Swift", "CallKit", "Gemini"],
    tag: "dzvin.tag",
    desc: "dzvin.desc",
    appStoreId: "6844648493",
    iosOnly: true,
    glow: "#ff8a3d88",
  },
  {
    id: "ride",
    name: "CHUYOU Ride",
    icon: "/img/ride.webp",
    chips: ["iPhone", "Swift", "AirPods", "Offline"],
    tag: "ride.tag",
    desc: "ride.desc",
    appStoreId: "6840959029",
    iosOnly: true,
    glow: "#e2365b88",
  },
  {
    id: "datinggames",
    name: "Dating Games",
    icon: "/img/dating.webp",
    chips: ["iPhone", "Android", "React Native", "Expo"],
    tag: "dating.tag",
    desc: "dating.desc",
    appStoreId: "6848487269",
    playId: "com.aodess.datinggames",
    glow: "#e0307a88",
  },
];


/**
 * Android testers: while an app is not in Google Play, its card shows "Become a tester".
 * People join by link (Google group, then the Play test, then the download), not by email.
 */
export interface TesterSetup {
  name: string;
  icon: string;
  playId: string;
  /** Join link of the Google group that is the closed test's tester list. Until it is set, the steps show with the buttons off. */
  group?: string;
}

/** Tester pages on this site, by card id; the page lives at /<slug>/testers/ in every language. */
export const TESTER_PAGES: Record<string, TesterSetup & { slug: string }> = {
  datinggames: { slug: "dating-games", name: "Dating Games", icon: "/img/dating.webp", playId: "com.aodess.datinggames" },
};

/** Tester pages kept by the app's own project; "?lang=" and the visitor's language are added. */
export const EXTERNAL_TESTER_PAGES: Record<string, string> = {
  worldtalk: "https://worldtalk.multiodix.com/testers.html",
};
