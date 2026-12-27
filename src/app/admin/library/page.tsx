import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

function Loading() {
  return (
    <main className="login-wrap">
      <div className="login-card" dir="rtl">
        <p>در حال بارگذاری مدیریت کتابخانه...</p>
      </div>
    </main>
  );
}

export default function AdminLibraryPage() {
  return (
    <Suspense fallback={<Loading />}>
      <AdminLibraryContent />
    </Suspense>
  );
}

async function AdminLibraryContent() {
  await requireAdmin();

  const books = await db.libraryBook.findMany({
    include: {
      author: true,
      category: true,
      coverMedia: true,
      pdfMedia: true,
    },
    orderBy: [
      { status: "asc" },
      { createdAt: "desc" },
    ],
  });

  const pending = books.filter(
    (book) => book.status === "PENDING"
  );

  const approved = books.filter(
    (book) => book.status === "APPROVED"
  );

  const rejected = books.filter(
    (book) => book.status === "REJECTED"
  );

  function list(title: string, items: typeof books) {
    return (
      <section style={{ marginTop: 28 }}>
        <h2>
          {title} ({items.length})
        </h2>

        {items.length === 0 ? (
          <p>موردی یافت نشد.</p>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {items.map((book) => (
              <article
                key={book.id}
                style={{
                  border: "1px solid var(--line)",
                  borderRadius: 12,
                  padding: 16,
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <h3 style={{ marginTop: 0 }}>
                    {book.title}
                  </h3>

                  <p>نویسنده اثر: {book.authorName}</p>

                  <p>
                    کاربر: {book.author.firstName}{" "}
                    {book.author.lastName} — {book.author.email}
                  </p>

                  <p>وضعیت: {book.status}</p>

                  {book.rejectionReason && (
                    <p style={{ color: "#b42318" }}>
                      علت رد: {book.rejectionReason}
                    </p>
                  )}
                </div>

                <Link
                  className="button button-primary"
                  href={`/admin/library/${book.id}`}
                >
                  بررسی و مدیریت
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <main className="login-wrap">
      <div
        className="login-card"
        style={{ maxWidth: 1050, width: "100%" }}
        dir="rtl"
      >
        <h1>مدیریت کتابخانه عمومی</h1>

        <p>تعداد کل ارسال‌ها: {books.length}</p>

        {list("در انتظار بررسی", pending)}

        {list("تأیید و منتشرشده", approved)}

        {list("ردشده", rejected)}

        <p style={{ marginTop: 24 }}>
          <Link href="/admin">
            بازگشت به پنل مدیریت
          </Link>
        </p>
      </div>
    </main>
  );
}