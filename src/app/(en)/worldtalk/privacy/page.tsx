import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { asset, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "WorldTalk Privacy Policy | Multiodix",
  description: "How WorldTalk handles your data, including Google user data.",
  alternates: { canonical: "/worldtalk/privacy/" },
  icons: { icon: asset("/favicon.svg") },
};

export default function Page() {
  return <LegalPage id="worldtalk" />;
}
