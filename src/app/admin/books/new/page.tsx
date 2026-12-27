import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createBook } from "@/app/actions/books";

export const metadata = {
  title: "افزودن کتاب | مسعود. ا.ف",
};

export const instant = false;

export default async function NewBookPage() {
  await requireAdmin();

  return (
    <main className="login-wrap">
      <div className="login-card" style={{ maxWidth: 850 }}>
        <h1>افزودن کتاب جدید</h1>
        <p>عنوان فارسی و تصویر جلد الزامی هستند. اطلاعات انگلیسی اختیاری است.</p>

        <form action={createBook} style={{ display: "grid", gap: 12 }}>
          <h2>اطلاعات فارسی</h2>

          <label htmlFor="titleFa">عنوان فارسی *</label>
          <input id="titleFa" name="titleFa" required minLength={2} maxLength={200} />

          <label htmlFor="slugFa">نشانی فارسی (اختیاری)</label>
<input
  id="slugFa"
  name="slugFa"
  maxLength={220}
  placeholder="مثلاً test-book-2 (باید تکراری نباشد)"
/>

          <label htmlFor="descriptionFa">توضیحات فارسی</label>
          <textarea id="descriptionFa" name="descriptionFa" rows={5} maxLength={10000} />

          <hr />

          <h2>English information</h2>

          <label htmlFor="titleEn">Book title</label>
          <input id="titleEn" name="titleEn" maxLength={200} />

          <label htmlFor="slugEn">English slug</label>
          <input id="slugEn" name="slugEn" maxLength={220} />

          <label htmlFor="descriptionEn">Description</label>
          <textarea id="descriptionEn" name="descriptionEn" rows={5} maxLength={10000} />

          <hr />

          <h2>مشخصات نشر</h2>

          <label htmlFor="publisher">ناشر</label>
          <input id="publisher" name="publisher" maxLength={200} />

          <label htmlFor="publicationYear">سال انتشار</label>
          <input id="publicationYear" name="publicationYear" type="number" min={1000} max={2200} />

          <label htmlFor="isbn">ISBN</label>
          <input id="isbn" name="isbn" maxLength={30} />

          <label htmlFor="purchaseUrl">لینک خرید (اختیاری)</label>
          <input id="purchaseUrl" name="purchaseUrl" type="url" maxLength={2000} />

          <hr />

          <h2>فایل‌های کتاب</h2>

          <label htmlFor="cover">تصویر جلد * (JPG، PNG یا WebP؛ حداکثر ۱۰ مگابایت)</label>
          <input id="cover" name="cover" type="file" accept="image/jpeg,image/png,image/webp" required />

          <label htmlFor="pdf">فایل PDF کتاب (حداکثر ۴۰ مگابایت)</label>
          <input id="pdf" name="pdf" type="file" accept="application/pdf,.pdf" />

          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input type="checkbox" name="enableDownload" />
            فعال‌کردن دانلود PDF برای بازدیدکنندگان
          </label>

          <hr />

          <h2>وضعیت انتشار</h2>

          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input type="checkbox" name="publishFa" />
            انتشار نسخه فارسی
          </label>

          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input type="checkbox" name="publishEn" />
            انتشار نسخه انگلیسی
          </label>

          <button className="button button-primary" type="submit">
            ذخیره کتاب
          </button>
        </form>

        <p style={{ marginTop: 20 }}>
          <Link href="/admin/books">بازگشت به فهرست کتاب‌ها</Link>
        </p>
      </div>
    </main>
  );
}

