import Link from "next/link";
import { ArrowUpLeft, ArrowUpRight, Search } from "lucide-react";
import type { Locale } from "@/lib/locale";
import { messages } from "@/lib/locale";

export function SiteHeader({ locale }: { locale: Locale }) {
  const t = messages[locale];
  const fa = locale === "fa";

  return (
    <header className="site-header">
      <div className="topline">
        <span>{t.role}</span>
        <span className="topline-mark">
          M<span>.</span>A
        </span>
        <span>{fa ? "دفتر نویسنده" : "THE AUTHOR'S JOURNAL"}</span>
      </div>

      <div className="nav-row">
        <Link
          className="brand"
          href={`/${locale}`}
          aria-label={t.brand}
        >
          <span className="brand-mark">
            م<span>ا</span>
          </span>
          <span className="brand-name">
            {t.brand}
            <small>{t.role}</small>
          </span>
        </Link>

        <nav
          className="main-nav"
          aria-label={fa ? "ناوبری اصلی" : "Main navigation"}
        >
          {(["home", "about", "articles", "books", "contact"] as const).map(
            (key) => {
              const href =
                key === "home" ? `/${locale}` : `/${locale}/${key}`;

              return (
                <Link key={key} href={href}>
                  {t.nav[key]}
                </Link>
              );
            }
          )}
          <Link href={`/${locale}/library`}>
            {fa ? "کتابخانه عمومی" : "Public Library"}
          </Link>
        </nav>

        <div className="nav-actions">
          <Link
            className="language-switch"
            href={`/${locale === "fa" ? "en" : "fa"}`}
            hrefLang={fa ? "en" : "fa"}
            aria-label={
              fa ? "Switch to English" : "تغییر زبان به فارسی"
            }
          >
            {fa ? "EN" : "فا"}
          </Link>

          <Link
            className="search-link"
            href={`/${locale}/search`}
            aria-label={t.search}
          >
            <Search size={18} />
          </Link>

          <Link className="admin-link" href={`/${locale}/author/dashboard`}>
            {fa ? "پنل نویسنده" : "Author"}
          </Link>

          <Link className="admin-link" href="/admin/login">
            {fa ? "ورود" : "Admin"}
            {fa ? (
              <ArrowUpLeft size={15} />
            ) : (
              <ArrowUpRight size={15} />
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
