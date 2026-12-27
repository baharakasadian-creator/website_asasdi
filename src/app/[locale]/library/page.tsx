
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { isLocale, type Locale } from "@/lib/locale";

type SearchParams = {
  q?: string | string[];
  author?: string | string[];
  category?: string | string[];
  language?: string | string[];
  sort?: string | string[];
  page?: string | string[];
};

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
};

function getValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function LibraryLoading({ fa }: { fa: boolean }) {
  return (
    <section className="page-content">
      <div className="container">
        <div className="empty-state">
          {fa ? "در حال بارگذاری کتابخانه..." : "Loading library..."}
        </div>
      </div>
    </section>
  );
}

export default function PublicLibraryPage(props: Props) {
  return (
    <Suspense fallback={<LibraryLoading fa={true} />}>
      <PublicLibraryContent {...props} />
    </Suspense>
  );
}

async function PublicLibraryContent({ params, searchParams }: Props) {
  const { locale: localeParam } = await params;

  if (!isLocale(localeParam)) {
    notFound();
  }

  const locale: Locale = localeParam;
  const fa = locale === "fa";

  const sp = await searchParams;

  const q = getValue(sp.q);
  const author = getValue(sp.author);
  const categorySlug = getValue(sp.category);
  const language = getValue(sp.language);
  const sort = getValue(sp.sort);
  const pageValue = getValue(sp.page);

  const requestedPage = Number(pageValue || 1);
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const take = 12;

  const where: any = {
    status: "APPROVED",
  };

  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { authorName: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { isbn: { contains: q, mode: "insensitive" } },
    ];
  }

  if (author) {
    where.authorName = {
      contains: author,
      mode: "insensitive",
    };
  }

  if (language) {
    where.language = language;
  }

  if (categorySlug) {
    where.category = {
      slug: categorySlug,
    };
  }

  const [books, total, categories] = await Promise.all([
    db.libraryBook.findMany({
      where,
      include: {
        coverMedia: true,
        category: true,
      },
      orderBy:
        sort === "oldest"
          ? [
              { publishedAt: "asc" },
              { createdAt: "asc" },
            ]
          : [
              { publishedAt: "desc" },
              { createdAt: "desc" },
            ],
      skip: (page - 1) * take,
      take,
    }),

    db.libraryBook.count({ where }),

    db.category.findMany({
      orderBy: fa ? { nameFa: "asc" } : { nameEn: "asc" },
    }),
  ]);

  const pages = Math.max(1, Math.ceil(total / take));

  function pageHref(nextPage: number) {
    const queryParams = new URLSearchParams();

    if (q) queryParams.set("q", q);
    if (author) queryParams.set("author", author);
    if (categorySlug) queryParams.set("category", categorySlug);
    if (language) queryParams.set("language", language);
    if (sort) queryParams.set("sort", sort);

    queryParams.set("page", String(nextPage));

    return `/${locale}/library?${queryParams.toString()}`;
  }

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href={`/${locale}`}>
              {fa ? "خانه" : "Home"}
            </Link>
            {" / "}
            {fa ? "کتابخانه عمومی" : "Public Library"}
          </div>

          <h1 className="page-title">
            {fa ? "کتابخانه عمومی" : "Public Library"}
          </h1>

          <p className="page-description">
            {fa
              ? "کتاب‌های تأییدشده نویسندگان را کشف کنید."
              : "Discover books approved by our editorial team."}
          </p>

          {/* دکمه ثبت‌نام نویسنده */}
          <div style={{ marginTop: 24 }}>
            <Link
              href={`/${locale}/author/register`}
              className="button button-primary"
            >
              {fa
                ? "ثبت‌نام نویسنده و ارسال کتاب"
                : "Register as an author and submit a book"}
            </Link>
          </div>
        </div>
      </header>

      <section className="page-content">
        <div className="container library-layout">
          <aside className="library-filter">
            <form
              method="get"
              action={`/${locale}/library`}
              className="library-search"
            >
              <label>
                {fa ? "جست‌وجو" : "Search"}

                <input
                  name="q"
                  defaultValue={q}
                  placeholder={
                    fa
                      ? "عنوان، نویسنده یا شابک"
                      : "Title, author or ISBN"
                  }
                />
              </label>

              <label>
                {fa ? "نام نویسنده" : "Author"}

                <input
                  name="author"
                  defaultValue={author}
                />
              </label>

              <label>
                {fa ? "دسته‌بندی" : "Category"}

                <select
                  name="category"
                  defaultValue={categorySlug}
                >
                  <option value="">
                    {fa ? "همه" : "All"}
                  </option>

                  {categories.map((item) => (
                    <option key={item.id} value={item.slug}>
                      {fa ? item.nameFa : item.nameEn}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                {fa ? "زبان" : "Language"}

                <select
                  name="language"
                  defaultValue={language}
                >
                  <option value="">
                    {fa ? "همه" : "All"}
                  </option>
                  <option value="fa">
                    {fa ? "فارسی" : "Persian"}
                  </option>
                  <option value="en">English</option>
                  <option value="ar">
                    {fa ? "عربی" : "Arabic"}
                  </option>
                  <option value="fr">
                    {fa ? "فرانسوی" : "French"}
                  </option>
                  <option value="other">
                    {fa ? "سایر" : "Other"}
                  </option>
                </select>
              </label>

              <label>
                {fa ? "مرتب‌سازی" : "Sort"}

                <select
                  name="sort"
                  defaultValue={sort || "newest"}
                >
                  <option value="newest">
                    {fa ? "جدیدترین" : "Newest"}
                  </option>
                  <option value="oldest">
                    {fa ? "قدیمی‌ترین" : "Oldest"}
                  </option>
                </select>
              </label>

              <button
                className="button button-primary"
                type="submit"
              >
                {fa ? "اعمال فیلتر" : "Apply filters"}
              </button>
            </form>
          </aside>

          <div>
            {books.length > 0 ? (
              <div className="library-grid">
                {books.map((book) => (
                  <article className="library-card" key={book.id}>
                    <Link
                      href={`/${locale}/library/${book.id}`}
                      className="library-cover"
                    >
                      {book.coverMedia ? (
                        <Image
                          src={book.coverMedia.secureUrl}
                          alt={book.title}
                          width={400}
                          height={520}
                        />
                      ) : (
                        <div className="book-cover-art">
                          <span>{book.title}</span>
                        </div>
                      )}
                    </Link>

                    <div className="library-card-copy">
                      <h2>
                        <Link href={`/${locale}/library/${book.id}`}>
                          {book.title}
                        </Link>
                      </h2>

                      <p>
                        {fa ? "نویسنده:" : "Author:"}{" "}
                        {book.authorName}
                      </p>

                      {book.category && (
                        <span className="status-pill">
                          {fa
                            ? book.category.nameFa
                            : book.category.nameEn}
                        </span>
                      )}

                      {book.publicationYear && (
                        <small>{book.publicationYear}</small>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                {fa ? "کتابی پیدا نشد." : "No books found."}
              </div>
            )}

            {pages > 1 && (
              <nav
                className="library-pagination"
                aria-label={fa ? "صفحات کتابخانه" : "Library pages"}
              >
                {Array.from(
                  { length: pages },
                  (_, index) => index + 1
                ).map((item) => (
                  <Link
                    key={item}
                    className={item === page ? "active" : ""}
                    href={pageHref(item)}
                    aria-current={item === page ? "page" : undefined}
                  >
                    {item}
                  </Link>
                ))}
              </nav>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
