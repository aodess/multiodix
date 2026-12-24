import { BotPage, botMetadata, botParams } from "@/components/BotPage";

type Props = { params: Promise<{ bot: string }> };

export const dynamicParams = false;
export const generateStaticParams = botParams;
export const generateMetadata = async ({ params }: Props) => botMetadata("en", (await params).bot);

export default async function Page({ params }: Props) {
  return <BotPage locale="en" id={(await params).bot} />;
}
