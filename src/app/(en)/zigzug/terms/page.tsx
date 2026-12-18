import type { Metadata } from "next";
import { DocPage } from "@/components/DocPage";
import { asset, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "ZigZug Terms of Use | Multiodix",
  description: "ZigZug — Terms of Use.",
  alternates: { canonical: "/zigzug/terms/" },
  icons: { icon: asset("/favicon.svg") },
  robots: { index: false, follow: false },
};

export default function Page() {
  return <DocPage file="zigzug-terms" />;
}
