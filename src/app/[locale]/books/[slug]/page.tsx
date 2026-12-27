import type { Metadata } from "next";

export const instant = false;
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findBook } from "@/lib/content";
import { isLocale, messages } from "@/lib/locale";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { locale: localeParam, slug } = await params;
  const decodedSlug = decodeURIComponent(slug);

  if (!isLocale(localeParam)) return {};

  const book = await findBook(localeParam, decodedSlug).catch(() => null);
  if (!book) return {};

  const fa = localeParam === "fa";
  const title = fa
    ? book.seoTitleFa || book.titleFa
    : book.seoTitleEn || book.titleEn;
  const description = fa
    ? book.seoDescriptionFa || book.descriptionFa
    : book.seoDescriptionEn || book.descriptionEn;

  return {
    title: title ?? undefined,
    description: description ?? undefined,
    alternates: {
      canonical: `/${localeParam}/books/${decodedSlug}`,
      languages: {
        "fa-IR": book.slugFa ? `/fa/books/${book.slugFa}` : undefined,
        "en-US": book.slugEn ? `/en/books/${book.slugEn}` : undefined,
      },
    },
    openGraph: {
      type: "book",
      title: title ?? undefined,
      description: description ?? undefined,
      images: book.coverMedia?.secureUrl
        ? [book.coverMedia.secureUrl]
        : [],
    },
  };
}

export default async function BookDetailPage({ params }: Props) {
  const { locale: localeParam, slug } = await params;
  const decodedSlug = decodeURIComponent(slug);

  if (!isLocale(localeParam)) notFound();

  const locale = localeParam;
  const fa = locale === "fa";
  const t = messages[locale];

  const book = await findBook(locale, decodedSlug);
  if (!book) notFound();

  const title = (fa ? book.titleFa : book.titleEn) ?? "";
  const description = (fa ? book.descriptionFa : book.descriptionEn) ?? "";
  const alternateSlug = fa ? book.slugEn : book.slugFa;

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href={`/${locale}`}>{t.nav.home}</Link>
            {" / "}
            <Link href={`/${locale}/books`}>{t.nav.books}</Link>
          </div>
        </div>
      </header>

      <section className="page-content">
        <article className="container book-detail" dir={fa ? "rtl" : "ltr"}>
          <div className="book-cover">
            {book.coverMedia ? (
              <Image
                src={book.coverMedia.secureUrl}
                alt={fa ? book.coverMedia.altFa : book.coverMedia.altEn}
                width={600}
                height={780}
                priority
              />
            ) : (
              <div className="book-cover-art">
                <span>{title}</span>
                <small>{fa ? "مسعود ا. ف" : "Masoud. A.F"}</small>
              </div>
            )}
          </div>

          <div>
            <div className="eyebrow">{fa ? "کتاب" : "BOOK"}</div>
            <h1>{title}</h1>

            <div className="book-facts">
              {book.publicationYear && (
                <span>
                  {fa
                    ? `سال انتشار: ${book.publicationYear}`
                    : `Published ${book.publicationYear}`}
                </span>
              )}
              {book.isbn && <span>ISBN: {book.isbn}</span>}
              {book.publisher && <span>{book.publisher}</span>}
            </div>

            <p>{description}</p>

            {book.downloadEnabled && book.pdfMediaId && (
              <a
                className="button button-primary"
                href={`/api/books/${book.id}/download`}
              >
                {fa ? "دریافت کتاب" : "Download book"}
              </a>
            )}

            {book.purchaseUrl && (
              <a
                className="button button-outline"
                style={{
                  marginInlineStart: 10,
                  color: "var(--navy)",
                  borderColor: "var(--line)",
                }}
                href={book.purchaseUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {fa ? "خرید کتاب" : "Purchase book"}
              </a>
            )}

            {alternateSlug && (
              <p>
                <Link
                  className="text-link"
                  href={`/${fa ? "en" : "fa"}/books/${alternateSlug}`}
                >
                  {fa ? "English" : "فارسی"}
                </Link>
              </p>
            )}
          </div>
        </article>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Book",
            name: title,
            description,
            isbn: book.isbn,
            datePublished: book.publicationYear?.toString(),
            image: book.coverMedia?.secureUrl,
          }).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}




