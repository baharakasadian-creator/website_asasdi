import Link from "next/link";
import { BookCard } from "@/components/book-card";
import { listBooks } from "@/lib/content";
import { isLocale, messages } from "@/lib/locale";
import { notFound } from "next/navigation";

export const metadata = { title: "Books | Masoud. A.F" };

export const instant = false;

export default async function BooksPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;

  if (!isLocale(localeParam)) notFound();

  const locale = localeParam;
  const t = messages[locale];
  const books = await listBooks(locale, 100).catch(() => []);

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href={`/${locale}`}>{t.nav.home}</Link>
            {" / "}
            {t.nav.books}
          </div>
          <h1 className="page-title">{t.books}</h1>
          <p className="page-description">{t.booksIntro}</p>
        </div>
      </header>

      <section className="page-content">
        <div className="container">
          {books.length ? (
            <div className="book-grid">
              {books.map((book) => (
                <BookCard key={book.id} book={book} locale={locale} />
              ))}
            </div>
          ) : (
            <div className="empty-state">{t.emptyBooks}</div>
          )}
        </div>
      </section>
    </>
  );
}
