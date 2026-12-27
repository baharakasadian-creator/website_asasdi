import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createArticle } from "@/app/actions/articles";

export const instant = false;

export const metadata = {
  title: "افزودن مقاله | مسعود. ا.ف",
};

export default async function NewArticlePage() {
  await requireAdmin();

  return (
    <main className="login-wrap">
      <div className="login-card" style={{ maxWidth: 850 }}>
        <h1>افزودن مقاله جدید</h1>
        <p>اطلاعات فارسی الزامی و اطلاعات انگلیسی اختیاری هستند.</p>

        <form action={createArticle} style={{ display: "grid", gap: 12 }}>
          <h2>اطلاعات فارسی</h2>

          <label htmlFor="titleFa">عنوان مقاله *</label>
          <input id="titleFa" name="titleFa" required minLength={2} maxLength={200} />

          <label htmlFor="slugFa">نشانی مقاله (Slug)</label>
          <input id="slugFa" name="slugFa" maxLength={220} />

          <label htmlFor="summaryFa">خلاصه مقاله</label>
          <textarea id="summaryFa" name="summaryFa" rows={3} maxLength={1000} />

          <label htmlFor="contentFa">متن کامل مقاله *</label>
          <textarea id="contentFa" name="contentFa" rows={12} required />

          <hr />

          <h2>English content</h2>

          <label htmlFor="titleEn">Article title</label>
          <input id="titleEn" name="titleEn" maxLength={200} />

          <label htmlFor="slugEn">Article slug</label>
          <input id="slugEn" name="slugEn" maxLength={220} />

          <label htmlFor="summaryEn">Article summary</label>
          <textarea id="summaryEn" name="summaryEn" rows={3} maxLength={1000} />

          <label htmlFor="contentEn">Full article</label>
          <textarea id="contentEn" name="contentEn" rows={12} />

          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input type="checkbox" name="featured" />
            مقاله برگزیده باشد
          </label>

          <button className="button button-primary" type="submit">
            ذخیره مقاله به‌صورت پیش‌نویس
          </button>
        </form>

        <p style={{ marginTop: 20 }}>
          <Link href="/admin/articles">بازگشت به فهرست مقالات</Link>
        </p>
      </div>
    </main>
  );
}
