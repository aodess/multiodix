import type { Metadata } from "next";
import { DocPage } from "@/components/DocPage";
import { asset, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Multiodix Privacy Policy | Multiodix",
  description: "What the Multiodix app keeps, what stays on your phone and how to erase it.",
  alternates: { canonical: "/universe/privacy/" },
  icons: { icon: asset("/favicon.svg") },
};

export default function Page() {
  return <DocPage file="universe" />;
}
