import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { isLocale } from "@/lib/locale";
import { requireAuthor } from "@/lib/author-auth";
import { updateLibraryBook } from "@/app/actions/library";

export default async function EditLibraryBookPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const author = await requireAuthor(locale);
  const fa = locale === "fa";
  const book = await db.libraryBook.findFirst({
    where: { id, authorId: author.id, status: { in: ["PENDING", "REJECTED"] } },
  });
  if (!book) notFound();
  const categories = await db.category.findMany({ orderBy: fa ? { nameFa: "asc" } : { nameEn: "asc" } });
  return (
    <main className="login-wrap" dir={fa ? "rtl" : "ltr"}>
      <div className="login-card" style={{ maxWidth: 780 }}>
        <h1>{fa ? "ویرایش و ارسال مجدد کتاب" : "Edit and resubmit book"}</h1>
        {book.status === "REJECTED" && <p className="admin-error">{fa ? "علت رد:" : "Rejection reason:"} {book.rejectionReason}</p>}
        <form action={updateLibraryBook} className="author-form" encType="multipart/form-data">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="id" value={book.id} />
          <label>{fa ? "عنوان کتاب *" : "Book title *"}<input name="title" required defaultValue={book.title} maxLength={200} /></label>
          <label>{fa ? "نام نویسنده *" : "Author name *"}<input name="authorName" required defaultValue={book.authorName} maxLength={120} /></label>
          <label>{fa ? "معرفی کامل کتاب *" : "Full description *"}<textarea name="description" required minLength={20} maxLength={10000} rows={7} defaultValue={book.description} /></label>
          <div className="author-form-grid">
            <label>{fa ? "زبان" : "Language"}<select name="language" defaultValue={book.language}><option value="fa">Persian</option><option value="en">English</option><option value="ar">Arabic</option><option value="fr">French</option><option value="other">Other</option></select></label>
            <label>{fa ? "دسته‌بندی" : "Category"}<select name="categoryId" defaultValue={book.categoryId ?? ""}><option value="">-</option>{categories.map((category) => <option key={category.id} value={category.id}>{fa ? category.nameFa : category.nameEn}</option>)}</select></label>
            <label>{fa ? "سال انتشار" : "Publication year"}<input name="publicationYear" type="number" defaultValue={book.publicationYear ?? ""} /></label>
            <label>{fa ? "ناشر" : "Publisher"}<input name="publisher" defaultValue={book.publisher ?? ""} /></label>
            <label>ISBN<input name="isbn" defaultValue={book.isbn ?? ""} /></label>
            <label>{fa ? "ایمیل تماس" : "Contact email"}<input name="contactEmail" type="email" required defaultValue={book.contactEmail} /></label>
            <label>{fa ? "تلفن تماس" : "Contact phone"}<input name="contactPhone" defaultValue={book.contactPhone ?? ""} /></label>
          </div>
          <label>{fa ? "جایگزینی تصویر جلد (اختیاری)" : "Replace cover (optional)"}<input name="cover" type="file" accept="image/jpeg,image/png,image/webp" /></label>
          <label>{fa ? "جایگزینی فایل PDF (اختیاری)" : "Replace PDF (optional)"}<input name="pdf" type="file" accept="application/pdf,.pdf" /></label>
          <label className="author-confirm"><input name="ownershipConfirmed" type="checkbox" defaultChecked={book.ownershipConfirmed} required />{fa ? "مالکیت اثر را تأیید و اجازه انتشار آن را دارم." : "I confirm ownership and publication permission."}</label>
          <button className="button button-primary" type="submit">{fa ? "ذخیره و ارسال مجدد" : "Save and resubmit"}</button>
        </form>
      </div>
    </main>
  );
}
