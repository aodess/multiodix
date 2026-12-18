import Link from "next/link";
import { localePath, type Locale, type Translate } from "@/lib/i18n";
import { CONTACT_EMAIL } from "@/lib/site";

export function SiteFooter({ t, locale = "en" }: { t: Translate; locale?: Locale }) {
  return (
    <footer className="bot">
      <div className="wrap">
        <span>
          © {new Date().getFullYear()} Multiodix. {t("footer.rights")}
        </span>
        <Link href={localePath(locale, "/privacy/")}>{t("footer.privacy")}</Link>
        <Link href={localePath(locale, "/accessibility/")}>{t("a11y.title")}</Link>
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </div>
    </footer>
  );
}
