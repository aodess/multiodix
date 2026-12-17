import { AppPage } from "@/components/AppPage";
import { getTranslator } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

const t = getTranslator("en");
export const metadata = pageMetadata("en", "/dzvin/", "DZVIN", t("dzvin.desc"));

export default function Page() {
  return <AppPage locale="en" id="dzvin" />;
}
