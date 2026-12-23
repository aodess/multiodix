import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TesterPage } from "@/components/TesterPage";
import { getTranslator, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getTranslator(lang);
  return pageMetadata(lang, "/zigzug/testers/", t("tst.title").split("{app}").join("ZigZug"), t("tst.note").split("{app}").join("ZigZug"));
}

export default async function Page({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <TesterPage locale={lang} id="zigzug" />;
}
