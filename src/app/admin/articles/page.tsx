import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const instant = false;

export const metadata = {
  title: "مدیریت مقالات | مسعود. ا.ف",
};

export default async function AdminArticlesPage() {
  await requireAdmin();

  const articles = await db.article.findMany({
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      titleFa: true,
      titleEn: true,
      slugFa: true,
      slugEn: true,
      statusFa: true,
      statusEn: true,
      updatedAt: true,
    },
  });

  return (
    <main className="login-wrap">
      <div className="login-card" style={{ maxWidth: 850 }}>
        <h1>مدیریت مقالات</h1>
        <p>تعداد مقالات: {articles.length}</p>

        <Link className="button button-primary" href="/admin/articles/new">
          افزودن مقاله جدید
        </Link>

        <div style={{ display: "grid", gap: 16, marginTop: 24 }}>
          {articles.length === 0 ? (
            <p>هنوز مقاله‌ای ثبت نشده است.</p>
          ) : (
            articles.map((article) => (
              <div
                key={article.id}
                style={{
                  border: "1px solid var(--line)",
                  borderRadius: 12,
                  padding: 16,
                }}
              >
                <h2>{article.titleFa || article.titleEn || "بدون عنوان"}</h2>
                <p>فارسی: {article.statusFa}</p>
                <p>انگلیسی: {article.statusEn}</p>
                <p>نشانی فارسی: {article.slugFa || "ثبت نشده"}</p>
              </div>
            ))
          )}
        </div>

        <p style={{ marginTop: 24 }}>
          <Link href="/admin">بازگشت به پنل مدیریت</Link>
        </p>
      </div>
    </main>
  );
}
