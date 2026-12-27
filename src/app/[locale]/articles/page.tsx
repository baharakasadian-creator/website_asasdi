import Link from "next/link";
import { ArrowUpLeft, ArrowUpRight } from "lucide-react";
import { ArticleCard } from "@/components/article-card";
import { SearchForm } from "@/components/search-form";
import { listArticles } from "@/lib/content";
import { isLocale, messages } from "@/lib/locale";
import { notFound } from "next/navigation";

export const metadata = { title: "Articles | Masoud. A.F" };

export const instant = false;

export default async function ArticlesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const [{ locale: localeParam }, query] = await Promise.all([
    params,
    searchParams,
  ]);

  if (!isLocale(localeParam)) notFound();

  const locale = localeParam;
  const fa = locale === "fa";
  const t = messages[locale];

  const page = Math.max(
    1,
    Number.parseInt(query.page ?? "1", 10) || 1
  );

  const articles = await listArticles(locale, 100).catch(() => []);
  const pageSize = 9;
  const pages = Math.max(1, Math.ceil(articles.length / pageSize));
  const current = articles.slice((page - 1) * pageSize, page * pageSize);
  const Arrow = fa ? ArrowUpLeft : ArrowUpRight;

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href={`/${locale}`}>{t.nav.home}</Link>
            {" / "}
            {t.nav.articles}
          </div>

          <h1 className="page-title">{t.nav.articles}</h1>

          <p className="page-description">
            {fa
              ? "نوشته‌ها، جستارها و یادداشت‌های نویسنده"
              : "Essays, reflections, and notes from the author."}
          </p>
        </div>
      </header>

      <section className="page-content">
        <div className="container">
          <div style={{ marginBottom: 28 }}>
            <SearchForm locale={locale} />
          </div>

          {current.length ? (
            <div className="article-grid">
              {current.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  locale={locale}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">{t.emptyArticles}</div>
          )}

          {pages > 1 && (
            <nav
              aria-label={fa ? "صفحه‌بندی" : "Pagination"}
              style={{
                display: "flex",
                justifyContent: "center",
                gap: 12,
                marginTop: 36,
              }}
            >
              {page > 1 && (
                <Link
                  className="button button-primary"
                  href={`/${locale}/articles?page=${page - 1}`}
                >
                  <Arrow size={16} />
                  {fa ? "قبلی" : "Previous"}
                </Link>
              )}

              <span className="button">
                {page} / {pages}
              </span>

              {page < pages && (
                <Link
                  className="button button-primary"
                  href={`/${locale}/articles?page=${page + 1}`}
                >
                  {fa ? "بعدی" : "Next"}
                  <Arrow size={16} />
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
