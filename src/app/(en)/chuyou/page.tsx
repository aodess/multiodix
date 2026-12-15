import { AppPage } from "@/components/AppPage";
import { getTranslator } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

const t = getTranslator("en");
export const metadata = pageMetadata("en", "/chuyou/", "CHUYOU", t("chuyou.desc"));

export default function Page() {
  return <AppPage locale="en" id="chuyou" />;
}
