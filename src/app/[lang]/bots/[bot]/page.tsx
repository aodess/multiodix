import { notFound } from "next/navigation";
import { BotPage, botMetadata, botParams } from "@/components/BotPage";
import { isLocale } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string; bot: string }> };

export const dynamicParams = false;
export const generateStaticParams = botParams;
export async function generateMetadata({ params }: Props) {
  const { lang, bot } = await params;
  return isLocale(lang) ? botMetadata(lang, bot) : {};
}

export default async function Page({ params }: Props) {
  const { lang, bot } = await params;
  if (!isLocale(lang)) notFound();
  return <BotPage locale={lang} id={bot} />;
}
