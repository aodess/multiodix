import type { Metadata } from "next";
import { DocPage } from "@/components/DocPage";
import { asset, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "ZigZug Support | Multiodix",
  description: "ZigZug — Support.",
  alternates: { canonical: "/zigzug/support/" },
  icons: { icon: asset("/favicon.svg") },
  robots: { index: false, follow: false },
};

export default function Page() {
  return <DocPage file="zigzug-support" />;
}
