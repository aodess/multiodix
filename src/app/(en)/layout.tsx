import type { ReactNode } from "react";
import { RootShell } from "@/components/RootShell";
import "../globals.css";

export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <RootShell locale="en">{children}</RootShell>;
}
