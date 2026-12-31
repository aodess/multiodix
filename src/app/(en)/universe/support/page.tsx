import type { Metadata } from "next";
import { DocPage } from "@/components/DocPage";
import { asset, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Multiodix Support | Multiodix",
  description: "Help, rules and contacts for the Multiodix app.",
  alternates: { canonical: "/universe/support/" },
  icons: { icon: asset("/favicon.svg") },
};

export default function Page() {
  return <DocPage file="universe-support" />;
}
