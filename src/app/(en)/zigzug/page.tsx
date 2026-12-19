import type { Metadata } from "next";
import { DocPage } from "@/components/DocPage";
import { asset, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "ZigZug | Multiodix",
  description: "A private dating app for adults in Israel. Support, terms and privacy.",
  alternates: { canonical: "/zigzug/" },
  icons: { icon: asset("/favicon.svg") },
  robots: { index: false, follow: false },
};

export default function Page() {
  return <DocPage file="zigzug" />;
}
