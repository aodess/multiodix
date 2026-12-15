import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppPage } from "@/components/AppPage";
import { getTranslator, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata(lang, "/worldtalk/", "WorldTalk", getTranslator(lang)("worldtalk.desc"));
}

export default async function Page({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <AppPage locale={lang} id="worldtalk" />;
}
