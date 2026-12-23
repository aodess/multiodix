import { TesterPage } from "@/components/TesterPage";
import { getTranslator } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

const t = getTranslator("en");
export const metadata = pageMetadata("en", "/zigzug/testers/", t("tst.title").split("{app}").join("ZigZug"), t("tst.note").split("{app}").join("ZigZug"));

export default function Page() {
  return <TesterPage locale="en" id="zigzug" />;
}
