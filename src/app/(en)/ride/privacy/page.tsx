import type { Metadata } from "next";
import { DocPage } from "@/components/DocPage";
import { asset, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "CHUYOU Ride Privacy Policy | Multiodix",
  description: "CHUYOU Ride collects no personal data.",
  alternates: { canonical: "/ride/privacy/" },
  icons: { icon: asset("/favicon.svg") },
};

export default function Page() {
  return <DocPage file="ride" />;
}
