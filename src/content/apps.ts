import type { FeatureIconName } from "@/components/FeatureIcon";
import type { MessageKey } from "@/lib/i18n";
import storeStatus from "./store-status.json";

export type AppId = "chuyou" | "worldtalk" | "dzvin" | "ride" | "datinggames" | "zehoze" | "universe";

export interface AppInfo {
  id: AppId;
  name: string;
  /** Address of the app page: /<slug>/ (the id when not set). */
  slug?: string;
  icon: string;
  /** App Store page known in advance; otherwise found at build time from appStoreId. */
  storeUrl?: string;
  /** App Store Connect app id and Google Play package, checked at build time. */
  appStoreId?: string;
  playId?: string;
  /** The App Store version is waiting for Apple's review (badge «In review»). */
  review?: boolean;
  /** The app has Google sign-in: the page shows the official Google data section. */
  google?: boolean;
  /** Google Play page; without it the Google Play badge shows "Coming soon". */
  playUrl?: string;
  /** Page of this site where the Android app is downloaded; shown until the app is in Google Play. */
  apk?: string;
  /** Made for iPhone only: the site shows no Google Play badge. */
  iosOnly?: boolean;
  /** The web version of the app on this site: a button under the store badges opens it right in the browser. */
  web?: string;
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

/**
 * false: the site shows the simple ecosystem scheme, the full universe and the web version of the app have no links here
 * (owner, 27.12.2026). They stay at /cabinet/full/ and /app/. To bring them back: true here and in public/cabinet/index.html.
 */
const FULL_UNIVERSE = false;

export const APPS: AppInfo[] = [
  {
    id: "chuyou",
    name: "CHUYOU",
    icon: "/img/chuyou.webp",
    storeUrl: "https://apps.apple.com/app/id6840530989",
    iosOnly: true,
    google: true,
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
    google: true,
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
  {
    id: "dzvin",
    name: "DZVIN",
    icon: "/img/dzvin.webp",
    appStoreId: "6844648493",
    iosOnly: true,
    chips: ["iPhone", "Swift", "CallKit", "Gemini"],
    stack: ["Swift", "SwiftUI", "CallKit", "PushKit", "AVFoundation", "Gemini Live API", "Twilio", "Node.js", "WebSocket", "Railway", "Codemagic CI"],
    keys: { tag: "dzvin.tag", desc: "dzvin.desc", h1: "dzvin.h1", steps: ["dzvin.s1", "dzvin.s2", "dzvin.s3"] },
    features: [
      { icon: "lang", t: "dzvin.f1t", d: "dzvin.f1d" },
      { icon: "dev", t: "dzvin.f2t", d: "dzvin.f2d" },
      { icon: "users", t: "dzvin.f3t", d: "dzvin.f3d" },
      { icon: "bolt", t: "dzvin.f4t", d: "dzvin.f4d" },
    ],
    links: [
      { label: "Privacy", href: "/dzvin/privacy/" },
      { label: "Support", href: "/dzvin/support/" },
    ],
  },
  {
    id: "ride",
    name: "CHUYOU Ride",
    icon: "/img/ride.webp",
    appStoreId: "6840959029",
    iosOnly: true,
    chips: ["iPhone", "Swift", "AirPods", "Offline"],
    stack: ["Swift", "SwiftUI", "AVFoundation", "MultipeerConnectivity", "SoundAnalysis", "XcodeGen", "GitHub Actions"],
    keys: { tag: "ride.tag", desc: "ride.desc", h1: "ride.h1", steps: ["ride.s1", "ride.s2", "ride.s3"] },
    features: [
      { icon: "ear", t: "ride.f1t", d: "ride.f1d" },
      { icon: "radar", t: "ride.f2t", d: "ride.f2d" },
      { icon: "mic", t: "ride.f3t", d: "ride.f3d" },
      { icon: "priv", t: "ride.f4t", d: "ride.f4d" },
    ],
    links: [
      { label: "Privacy", href: "/ride/privacy/" },
      { label: "Support", href: "/ride/support/" },
    ],
  },
  {
    id: "datinggames",
    slug: "dating-games",
    name: "Dating Games",
    icon: "/img/dating.webp",
    storeUrl: "https://apps.apple.com/app/id6848487269",
    appStoreId: "6848487269",
    playId: "com.aodess.datinggames",
    chips: ["iPhone", "Android", "React Native", "Expo"],
    stack: ["TypeScript", "React Native", "Expo", "Expo Router", "Reanimated", "Node.js", "Railway"],
    keys: { tag: "dating.tag", desc: "dating.desc", h1: "dating.h1", steps: ["dating.s1", "dating.s2", "dating.s3"] },
    features: [
      { icon: "users", t: "dating.f1t", d: "dating.f1d" },
      { icon: "lang", t: "dating.f2t", d: "dating.f2d" },
      { icon: "key", t: "dating.f3t", d: "dating.f3d" },
      { icon: "priv", t: "dating.f4t", d: "dating.f4d" },
    ],
    links: [
      { label: "Web version", href: "https://datinggames.multiodix.com/" },
      { label: "Privacy", href: "https://datinggames.multiodix.com/privacy" },
      { label: "Support", href: "https://datinggames.multiodix.com/support" },
    ],
  },
  {
    id: "zehoze",
    name: "ZeHoze",
    icon: "/img/zehoze.webp",
    appStoreId: "6849663438",
    playId: "com.aodess.zehoze",
    review: true,
    chips: ["iPhone", "Android", "Web", "React Native", "Expo"],
    stack: ["TypeScript", "React Native", "Expo", "Expo Router", "Node.js", "Railway"],
    keys: { tag: "zehoze.tag", desc: "zehoze.desc", h1: "zehoze.h1", steps: ["zehoze.s1", "zehoze.s2", "zehoze.s3"] },
    features: [
      { icon: "lang", t: "zehoze.f1t", d: "zehoze.f1d" },
      { icon: "key", t: "zehoze.f2t", d: "zehoze.f2d" },
      { icon: "chat", t: "zehoze.f3t", d: "zehoze.f3d" },
      { icon: "priv", t: "zehoze.f4t", d: "zehoze.f4d" },
    ],
    links: [
      { label: "Privacy", href: "https://zehoze.multiodix.com/privacy" },
      { label: "Terms", href: "https://zehoze.multiodix.com/terms" },
      { label: "Support", href: "https://zehoze.multiodix.com/support" },
    ],
  },
  {
    // The Multiodix app: the 3D universe of the site (public/cabinet/) as an app of its own, plus the directory
    // where anyone connects a site, bot or channel by API (api.multiodix.com). Sources: aodess/multiodix-universe, aodess/multiodix-app.
    id: "universe",
    name: "Multiodix",
    icon: "/img/multiodix-app.webp",
    chips: ["iPhone", "Android", "Web", "Open API", "3D"],
    web: FULL_UNIVERSE ? "/app/" : undefined,
    apk: "/android/",
    appStoreId: "6852544166",
    review: true,
    stack: ["TypeScript", "React Native", "Expo", "Expo Router", "three.js", "WebGL", "Cloudflare Workers", "D1", "OpenAPI"],
    keys: { tag: "universe.tag", desc: "universe.desc", h1: "universe.h1", steps: ["universe.s1", "universe.s2", "universe.s3"] },
    features: [
      { icon: "radar", t: "universe.f1t", d: "universe.f1d" },
      { icon: "bolt", t: "universe.f2t", d: "universe.f2d" },
      { icon: "code", t: "universe.f3t", d: "universe.f3d" },
      { icon: "dev", t: "universe.f4t", d: "universe.f4d" },
    ],
    links: [
      ...(FULL_UNIVERSE ? [{ label: "Open the universe", href: "/cabinet/" }] : []),
      { label: "Connect your world", href: "https://api.multiodix.com/" },
      ...(FULL_UNIVERSE ? [{ label: "Web version", href: "/app/" }] : []),
      { label: "API guide", href: "https://api.multiodix.com/llms.txt" },
    ],
  },
];

export function appSlug(app: AppInfo): string {
  return app.slug ?? app.id;
}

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
  apk?: string;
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

const GLOW: Record<AppId, string> = {
  chuyou: "#1238ffaa",
  worldtalk: "#3fae8a99",
  dzvin: "#ff8a3d88",
  ride: "#e2365b88",
  datinggames: "#e0307a88",
  zehoze: "#5262f088",
  universe: "#ffb64888",
};

export const PROJECTS: ProjectCard[] = APPS.map((a): ProjectCard => ({
  id: a.id,
  name: a.name,
  icon: a.icon,
  chips: a.chips,
  tag: a.keys.tag,
  desc: a.keys.desc,
  page: a.id,
  storeUrl: a.storeUrl,
  playUrl: a.playUrl,
  apk: a.apk,
  iosOnly: a.iosOnly,
  appStoreId: a.appStoreId,
  playId: a.playId,
  review: a.review,
  glow: GLOW[a.id],
}));

/** Store links and stage of an app, the same on its card and on its page. */
export function appState(id: AppId): ProjectState {
  return projectState(PROJECTS.find((p) => p.id === id)!);
}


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
  /** The Play test is not open yet: only the group step works, the note says to wait. */
  playPending?: boolean;
  /** Extra lines in the site dictionary: what the tester gets, and the note shown while the Play test is pending. */
  gift?: MessageKey;
  wait?: MessageKey;
  /** Two steps instead of three: the Play test page has the download link itself. The text of step two, how to go on playing, and the browser version. */
  short?: { step2: MessageKey; next: MessageKey; web: MessageKey; webButton: MessageKey; webUrl: string };
}

/** Tester pages on this site, by card id; the page lives at /<slug>/testers/ in every language. */
export const TESTER_PAGES: Record<string, TesterSetup & { slug: string }> = {
  zigzug: { slug: "zigzug", name: "ZigZug", icon: "/img/zigzug.webp", playId: "com.aodess.zigzug", playPending: true, gift: "zz.tstGift", wait: "zz.tstWait" },
  datinggames: { slug: "dating-games", name: "Dating Games", icon: "/img/dating.webp", playId: "com.aodess.datinggames", group: "https://groups.google.com/g/dating-games-testers/about",
    short: { step2: "tst.dg2p", next: "tst.dgNext", web: "tst.dgWeb", webButton: "tst.dgWebB", webUrl: "https://datinggames.multiodix.com/?from=testers" } },
};

/** Tester pages kept by the app's own project; "?lang=" and the visitor's language are added. */
export const EXTERNAL_TESTER_PAGES: Record<string, string> = {
  worldtalk: "https://worldtalk.multiodix.com/testers.html",
};
