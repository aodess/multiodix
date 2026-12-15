import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { RootShell } from "@/components/RootShell";
import { isLocale, PREFIXED_LOCALES } from "@/lib/i18n";
import "../globals.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return PREFIXED_LOCALES.map((lang) => ({ lang }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang) || lang === "en") notFound();
  return <RootShell locale={lang}>{children}</RootShell>;
}
