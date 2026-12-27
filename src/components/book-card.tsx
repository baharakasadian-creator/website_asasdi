import Link from "next/link";
import Image from "next/image";
import type { Locale } from "@/lib/locale";

type BookCardData = {
  id: string;
  slugFa: string | null;
  titleFa: string | null;
  descriptionFa: string | null;
  slugEn: string | null;
  titleEn: string | null;
  descriptionEn: string | null;
  publicationYear: number | null;
  coverMedia: {
    secureUrl: string;
    altFa: string;
    altEn: string;
  } | null;
};

export function BookCard({
  book,
  locale,
}: {
  book: BookCardData;
  locale: Locale;
}) {
  const fa = locale === "fa";
  const slug = fa ? book.slugFa : book.slugEn;

  if (!slug) return null;

  const title = (fa ? book.titleFa : book.titleEn) ?? "";

  return (
    <article className="book-card">
      <Link
        href={`/${locale}/books/${slug}`}
        className="book-cover"
        aria-label={title}
      >
        {book.coverMedia ? (
          <Image
            src={book.coverMedia.secureUrl}
            alt={fa ? book.coverMedia.altFa : book.coverMedia.altEn}
            width={600}
            height={780}
          />
        ) : (
          <div className="book-cover-art">
            <span>{title}</span>
            <small>{fa ? "مسعود. ا.ف" : "Masoud. A.F"}</small>
          </div>
        )}
      </Link>

      <div className="book-card-copy">
        <h3>
          <Link href={`/${locale}/books/${slug}`}>{title}</Link>
        </h3>
        <p>
          {book.publicationYear ?? (fa ? "کتاب" : "A book")}
        </p>
      </div>
    </article>
  );
}
