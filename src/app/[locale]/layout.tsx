import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/locale";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const instant = false;

export default async function LocaleLayout({ children, params }: Readonly<{ children: React.ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const lang: Locale = locale;

  return (
    <div lang={lang} dir={lang === "fa" ? "rtl" : "ltr"} className="public-shell">
      <SiteHeader locale={lang} />
      <main>{children}</main>
      <SiteFooter locale={lang} />
    </div>
  );
}
