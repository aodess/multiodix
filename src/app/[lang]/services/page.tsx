import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServicesPage } from "@/components/ServicesPage";
import { getTranslator, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getTranslator(lang);
  return pageMetadata(lang, "/services/", t("sv.title"), t("sv.meta"));
}

export default async function Page({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <ServicesPage locale={lang} />;
}
