import { AppPage } from "@/components/AppPage";
import { getTranslator } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

const t = getTranslator("en");
export const metadata = pageMetadata("en", "/ride/", "CHUYOU Ride", t("ride.desc"));

export default function Page() {
  return <AppPage locale="en" id="ride" />;
}
