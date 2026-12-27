import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { isLocale, type Locale } from "@/lib/locale";

export default async function LibraryBookDetail({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: localeParam, id } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale: Locale = localeParam;
  const fa = locale === "fa";
  const book = await db.libraryBook.findFirst({
    where: { id, status: "APPROVED" },
    include: { coverMedia: true, category: true, pdfMedia: true },
  });
  if (!book) notFound();

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href={`/${locale}`}>{fa ? "خانه" : "Home"}</Link>{" / "}
            <Link href={`/${locale}/library`}>{fa ? "کتابخانه عمومی" : "Public Library"}</Link>
          </div>
        </div>
      </header>
      <section className="page-content">
        <article className="container book-detail" dir={fa ? "rtl" : "ltr"}>
          <div className="book-cover">
            {book.coverMedia ? (
              <Image src={book.coverMedia.secureUrl} alt={book.title} width={600} height={780} priority />
            ) : (
              <div className="book-cover-art"><span>{book.title}</span></div>
            )}
          </div>
          <div>
            <div className="eyebrow">{fa ? "کتابخانه عمومی" : "Public Library"}</div>
            <h1>{book.title}</h1>
            <div className="book-facts">
              <span>{fa ? "نویسنده:" : "Author:"} {book.authorName}</span>
              {book.publicationYear && <span>{fa ? "سال انتشار:" : "Published:"} {book.publicationYear}</span>}
              {book.publisher && <span>{fa ? "ناشر:" : "Publisher:"} {book.publisher}</span>}
              {book.isbn && <span>ISBN: {book.isbn}</span>}
            </div>
            {book.category && (
              <p><strong>{fa ? "دسته‌بندی:" : "Category:"}</strong> {fa ? book.category.nameFa : book.category.nameEn}</p>
            )}
            <p><strong>{fa ? "زبان:" : "Language:"}</strong> {book.language}</p>
            <p>{book.description}</p>
            <a className="button button-primary" href={`/api/library/${book.id}/download`}>
              {fa ? "مطالعه / دریافت PDF" : "Read / Download PDF"}
            </a>
          </div>
        </article>
      </section>
    </>
  );
}
