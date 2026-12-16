import type { Metadata } from "next";
import { DocPage } from "@/components/DocPage";
import { asset, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "CHUYOU Support | Multiodix",
  description: "CHUYOU help and contact.",
  alternates: { canonical: "/chuyou/support/" },
  icons: { icon: asset("/favicon.svg") },
};

export default function Page() {
  return <DocPage file="chuyou-support" />;
}
