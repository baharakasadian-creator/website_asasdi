import Link from "next/link";
import { notFound } from "next/navigation";
import { SearchForm } from "@/components/search-form";
import { searchContent } from "@/lib/content";
import { isLocale, messages } from "@/lib/locale";

export const metadata = { title: "Search | Masoud. A.F" };

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ locale: localeParam }, queryParams] = await Promise.all([
    params,
    searchParams,
  ]);

  if (!isLocale(localeParam)) notFound();

  const locale = localeParam;
  const fa = locale === "fa";
  const t = messages[locale];
  const q = (queryParams.q ?? "").slice(0, 100);

  const results = q
    ? await searchContent(locale, q).catch(() => ({
        articles: [],
        books: [],
      }))
    : { articles: [], books: [] };

  const hasResults =
    results.articles.length > 0 || results.books.length > 0;

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href={`/${locale}`}>{t.nav.home}</Link>
            {" / "}
            {t.search}
          </div>

          <h1 className="page-title">{t.search}</h1>
        </div>
      </header>

      <section className="page-content">
        <div className="container">
          <SearchForm locale={locale} initialQuery={q} />

          {q && (
            <div style={{ marginTop: 35 }}>
              <h2>
                {fa
                  ? `نتایج «${q}»`
                  : `Results for "${q}"`}
              </h2>

              {!hasResults && (
                <p>
                  {t.noResults}
                </p>
              )}

              {results.articles.length > 0 && (
                <section style={{ marginTop: 28 }}>
                  <h3>{t.nav.articles}</h3>
                  <div className="article-grid">
                    {results.articles.map((article) => {
                      const slug =
                        fa ? article.slugFa : article.slugEn;
                      const title =
                        (fa ? article.titleFa : article.titleEn) ?? "";

                      if (!slug) return null;

                      return (
                        <article className="article-card" key={article.id}>
                          <div className="card-body">
                            <h3>
                              <Link href={`/${locale}/articles/${slug}`}>
                                {title}
                              </Link>
                            </h3>
                            <Link
                              className="text-link"
                              href={`/${locale}/articles/${slug}`}
                            >
                              {t.readMore}
                            </Link>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}

              {results.books.length > 0 && (
                <section style={{ marginTop: 28 }}>
                  <h3>{t.nav.books}</h3>
                  <div className="book-grid">
                    {results.books.map((book) => {
                      const slug = fa ? book.slugFa : book.slugEn;
                      const title =
                        (fa ? book.titleFa : book.titleEn) ?? "";

                      if (!slug) return null;

                      return (
                        <article className="book-card" key={book.id}>
                          <div className="book-card-copy">
                            <h3>
                              <Link href={`/${locale}/books/${slug}`}>
                                {title}
                              </Link>
                            </h3>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
