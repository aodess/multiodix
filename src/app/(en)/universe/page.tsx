import { AppPage } from "@/components/AppPage";
import { getTranslator } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

const t = getTranslator("en");
export const metadata = pageMetadata("en", "/universe/", "Multiodix", t("universe.desc"));

export default function Page() {
  return <AppPage locale="en" id="universe" />;
}
