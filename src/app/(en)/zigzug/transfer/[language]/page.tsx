import { notFound } from "next/navigation";
import { transferLanguages, transferMetadata, ZigzugTransfer } from "@/components/ZigzugTransfer";

export const dynamicParams = false;

export function generateStaticParams() {
  return transferLanguages.filter((language) => language !== "en").map((language) => ({ language }));
}

type Params = { params: Promise<{ language: string }> };

async function getLanguage({ params }: Params) {
  const { language } = await params;
  return transferLanguages.find((item) => item === language && item !== "en") ?? notFound();
}

export async function generateMetadata(props: Params) {
  return transferMetadata(await getLanguage(props));
}

export default async function Page(props: Params) {
  return <ZigzugTransfer language={await getLanguage(props)} />;
}
