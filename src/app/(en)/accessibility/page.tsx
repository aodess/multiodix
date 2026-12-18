import { AccessibilityPage } from "@/components/InfoPages";
import { getTranslator } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

const t = getTranslator("en");
export const metadata = pageMetadata("en", "/accessibility/", t("acc.title"), t("acc.p1"));

export default function Page() {
  return <AccessibilityPage locale="en" />;
}
