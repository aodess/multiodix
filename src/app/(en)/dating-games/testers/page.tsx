import { TesterPage } from "@/components/TesterPage";
import { getTranslator } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

const t = getTranslator("en");
export const metadata = pageMetadata("en", "/dating-games/testers/", t("tst.title").split("{app}").join("Dating Games"), t("tst.note").split("{app}").join("Dating Games"));

export default function Page() {
  return <TesterPage locale="en" id="datinggames" />;
}
