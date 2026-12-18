import { ServicesPage } from "@/components/ServicesPage";
import { getTranslator } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

const t = getTranslator("en");
export const metadata = pageMetadata("en", "/services/", t("sv.title"), t("sv.meta"));

export default function Page() {
  return <ServicesPage locale="en" />;
}
