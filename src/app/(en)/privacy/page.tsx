import { PrivacyPage } from "@/components/InfoPages";
import { getTranslator } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

const t = getTranslator("en");
export const metadata = pageMetadata("en", "/privacy/", t("pp.title"), t("pp.intro"));

export default function Page() {
  return <PrivacyPage locale="en" />;
}
