import type { Metadata } from "next";
import { DocPage } from "@/components/DocPage";
import { asset, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "CHUYOU Tokens and Subscriptions | Multiodix",
  description: "How CHUYOU counts tokens, plans and auto-renewal.",
  alternates: { canonical: "/chuyou/terms/" },
  icons: { icon: asset("/favicon.svg") },
};

export default function Page() {
  return <DocPage file="chuyou-terms" />;
}
