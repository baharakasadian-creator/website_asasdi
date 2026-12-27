import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { isLocale } from "@/lib/locale";
import { requireAuthor } from "@/lib/author-auth";
import { submitLibraryBook } from "@/app/actions/library";

export default async function NewLibraryBookPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const author = await requireAuthor(locale);
  const sp = await searchParams;
  const fa = locale === "fa";
  const categories = await db.category.findMany({ orderBy: fa ? { nameFa: "asc" } : { nameEn: "asc" } });
  return (
    <main className="login-wrap" dir={fa ? "rtl" : "ltr"}>
      <div className="login-card" style={{ maxWidth: 780 }}>
        <h1>{fa ? "ارسال کتاب برای کتابخانه عمومی" : "Submit a public library book"}</h1>
        {sp.error && <p role="alert" className="admin-error">{fa ? "اطلاعات یا فایل‌ها معتبر نیستند. لطفاً مشخصات را بررسی کنید." : "Information or files are invalid. Please review your submission."}</p>}
        <form action={submitLibraryBook} className="author-form" encType="multipart/form-data">
          <input type="hidden" name="locale" value={locale} />
          <label>{fa ? "عنوان کتاب *" : "Book title *"}<input name="title" required minLength={2} maxLength={200} /></label>
          <label>{fa ? "نام نویسنده *" : "Author name *"}<input name="authorName" required minLength={2} maxLength={120} defaultValue={`${author.firstName} ${author.lastName}`} /></label>
          <label>{fa ? "معرفی کامل کتاب *" : "Full description *"}<textarea name="description" required minLength={20} maxLength={10000} rows={7} /></label>
          <div className="author-form-grid">
            <label>{fa ? "زبان کتاب *" : "Book language *"}<select name="language" required defaultValue={locale}><option value="fa">فارسی / Persian</option><option value="en">English</option><option value="ar">Arabic</option><option value="fr">French</option><option value="other">{fa ? "سایر" : "Other"}</option></select></label>
            <label>{fa ? "دسته‌بندی" : "Category"}<select name="categoryId" defaultValue=""><option value="">-</option>{categories.map((category) => <option key={category.id} value={category.id}>{fa ? category.nameFa : category.nameEn}</option>)}</select></label>
            <label>{fa ? "سال انتشار" : "Publication year"}<input name="publicationYear" type="number" min={1000} max={new Date().getUTCFullYear() + 1} /></label>
            <label>{fa ? "ناشر" : "Publisher"}<input name="publisher" maxLength={200} /></label>
            <label>ISBN<input name="isbn" maxLength={30} /></label>
            <label>{fa ? "ایمیل تماس *" : "Contact email *"}<input name="contactEmail" type="email" required defaultValue={author.email} /></label>
            <label>{fa ? "تلفن تماس" : "Contact phone"}<input name="contactPhone" maxLength={40} /></label>
          </div>
          <label>{fa ? "تصویر جلد * (JPG، PNG یا WebP؛ حداکثر ۱۰ مگابایت)" : "Cover image * (JPG, PNG or WebP; max 10 MB)"}<input name="cover" type="file" accept="image/jpeg,image/png,image/webp" required /></label>
          <label>{fa ? "فایل PDF * (فقط PDF؛ حداکثر ۴۰ مگابایت)" : "PDF file * (PDF only; max 40 MB)"}<input name="pdf" type="file" accept="application/pdf,.pdf" required /></label>
          <label className="author-confirm"><input name="ownershipConfirmed" type="checkbox" required />{fa ? "مالکیت اثر را تأیید و اجازه انتشار آن را دارم." : "I confirm ownership of this work and grant permission for publication."}</label>
          <button className="button button-primary" type="submit">{fa ? "ارسال برای بررسی" : "Submit for review"}</button>
        </form>
      </div>
    </main>
  );
}
