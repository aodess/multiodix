import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { asset, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "CHUYOU Privacy Policy | Multiodix",
  description: "How CHUYOU handles your data, including Google user data.",
  alternates: { canonical: "/chuyou/privacy/" },
  icons: { icon: asset("/favicon.svg") },
};

export default function Page() {
  return <LegalPage id="chuyou" />;
}
