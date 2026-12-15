import type { MessageKey } from "@/lib/i18n";

export type AppId = "chuyou" | "worldtalk";

export interface AppInfo {
  id: AppId;
  name: string;
  icon: string;
  storeUrl: string;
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
}

export const APPS: AppInfo[] = [
  {
    id: "chuyou",
    name: "CHUYOU",
    icon: "/img/chuyou.png",
    storeUrl: "https://apps.apple.com/app/id6840530989",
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
    links: [
      { label: "Terms of use", href: "https://web-production-86d2dc27.up.railway.app/terms" },
      { label: "Support", href: "https://web-production-86d2dc27.up.railway.app/support" },
    ],
  },
  {
    id: "worldtalk",
    name: "WorldTalk",
    icon: "/img/worldtalk.png",
    storeUrl: "https://apps.apple.com/app/id6838925225",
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
      { label: "Delete account", href: "https://web-production-2a4c66e1.up.railway.app/legal/delete-account.html" },
    ],
  },
];

export function getApp(id: AppId): AppInfo {
  const app = APPS.find((a) => a.id === id);
  if (!app) throw new Error(`Unknown app: ${id}`);
  return app;
}
