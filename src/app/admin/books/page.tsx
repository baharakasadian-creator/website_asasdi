
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = {
  title: "مدیریت کتاب‌ها | مسعود اسدیان",
};

export const instant = false;

export default async function AdminBooksPage() {
  await requireAdmin();

  const books = await db.book.findMany({
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      titleFa: true,
      titleEn: true,
      slugFa: true,
      statusFa: true,
      statusEn: true,
      publicationYear: true,
      downloadEnabled: true,
      updatedAt: true,
    },
  });

  return (
    <main className="login-wrap">
      <div className="login-card" style={{ maxWidth: 950 }}>
        <h1>مدیریت کتاب‌ها</h1>

        <p>تعداد کتاب‌ها: {books.length}</p>

        <Link
          className="button button-primary"
          href="/admin/books/new"
        >
          افزودن کتاب جدید
        </Link>

        <div
          style={{
            display: "grid",
            gap: 14,
            marginTop: 24,
          }}
        >
          {books.length === 0 ? (
            <p>هنوز کتابی ثبت نشده است.</p>
          ) : (
            books.map((book) => (
              <article
                key={book.id}
                style={{
                  border: "1px solid var(--line)",
                  borderRadius: 12,
                  padding: 16,
                }}
              >
                <h2>
                  {book.titleFa || book.titleEn || "بدون عنوان"}
                </h2>

                <p>وضعیت فارسی: {book.statusFa}</p>

                <p>وضعیت انگلیسی: {book.statusEn}</p>

                <p>
                  سال انتشار: {book.publicationYear ?? "ثبت نشده"}
                </p>

                <p>
                  دانلود PDF:{" "}
                  {book.downloadEnabled ? "فعال" : "غیرفعال"}
                </p>

                <p>
                  نشانی فارسی: {book.slugFa || "ثبت نشده"}
                </p>

                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    flexWrap: "wrap",
                    marginTop: 14,
                  }}
                >
                  <Link
                    className="button button-primary"
                    href={`/admin/books/${book.id}/edit`}
                  >
                    ویرایش کتاب و بارگذاری PDF
                  </Link>
                </div>
              </article>
            ))
          )}
        </div>

        <p style={{ marginTop: 24 }}>
          <Link href="/admin">
            بازگشت به پنل مدیریت
          </Link>
        </p>
      </div>
    </main>
  );
}
