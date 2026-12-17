import { AppPage } from "@/components/AppPage";
import { getTranslator } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

const t = getTranslator("en");
export const metadata = pageMetadata("en", "/dating-games/", "Dating Games", t("dating.desc"));

export default function Page() {
  return <AppPage locale="en" id="datinggames" />;
}
