import { transferMetadata, ZigzugTransfer } from "@/components/ZigzugTransfer";

export const metadata = transferMetadata("en");

export default function Page() {
  return <ZigzugTransfer language="en" />;
}
