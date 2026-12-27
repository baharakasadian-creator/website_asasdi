import Link from "next/link";
import { messages, type Locale } from "@/lib/locale";

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = messages[locale];
  return <footer className="site-footer"><div className="container footer-inner"><Link className="footer-brand" href={`/${locale}`}>{t.brand}<span> · {t.role}</span></Link><p>{t.footer}</p><div className="footer-links"><Link href={`/${locale}/about`}>{t.nav.about}</Link><Link href={`/${locale}/contact`}>{t.nav.contact}</Link></div><small>© {2026} {t.brand}</small></div></footer>;
}
