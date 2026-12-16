import type { Metadata } from "next";
import { DocPage } from "@/components/DocPage";
import { asset, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "CHUYOU Ride Support | Multiodix",
  description: "CHUYOU Ride help and contact.",
  alternates: { canonical: "/ride/support/" },
  icons: { icon: asset("/favicon.svg") },
};

export default function Page() {
  return <DocPage file="ride-support" />;
}
