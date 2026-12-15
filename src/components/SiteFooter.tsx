import Link from "next/link";
import type { Translate } from "@/lib/i18n";
import { CONTACT_EMAIL } from "@/lib/site";

export function SiteFooter({ t }: { t: Translate }) {
  return (
    <footer className="bot">
      <div className="wrap">
        <span>
          © {new Date().getFullYear()} Multiodix. {t("footer.rights")}
        </span>
        <Link href="/chuyou/privacy/">{t("footer.chuyouPrivacy")}</Link>
        <Link href="/worldtalk/privacy/">{t("footer.worldtalkPrivacy")}</Link>
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </div>
    </footer>
  );
}
