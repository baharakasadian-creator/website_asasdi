import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  approveLibraryBook,
  rejectLibraryBook,
  unpublishLibraryBook,
  deleteLibraryBook,
  updateLibraryBookAdmin,
} from "@/app/actions/library";

export const instant = false;

export default async function AdminLibraryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const book = await db.libraryBook.findUnique({
    where: { id },
    include: { author: true, category: true, coverMedia: true, pdfMedia: true },
  });
  if (!book) notFound();
  const categories = await db.category.findMany({ orderBy: { nameFa: "asc" } });

  return (
    <main className="login-wrap">
      <div className="login-card" style={{ maxWidth: 900, width: "100%" }} dir="rtl">
        <h1>بررسی کتاب: {book.title}</h1>
        <p>وضعیت: <strong>{book.status}</strong></p>
        <p>نویسنده حساب: {book.author.firstName} {book.author.lastName} ({book.author.email})</p>

        {book.coverMedia && (
          <img src={book.coverMedia.secureUrl} alt={book.title} style={{ width: 180, height: 235, objectFit: "cover", borderRadius: 10 }} />
        )}
        {book.pdfMedia && (
          <p><a href={book.pdfMedia.secureUrl} target="_blank" rel="noreferrer">باز کردن فایل PDF ارسالی</a></p>
        )}

        <form action={updateLibraryBookAdmin} className="author-form">
          <input type="hidden" name="id" value={book.id} />
          <input type="hidden" name="locale" value="fa" />
          <label>عنوان<input name="title" defaultValue={book.title} required /></label>
          <label>نام نویسنده<input name="authorName" defaultValue={book.authorName} required /></label>
          <label>معرفی<textarea name="description" defaultValue={book.description} required rows={7} /></label>
          <label>زبان<input name="language" defaultValue={book.language} required /></label>
          <label>دسته‌بندی
            <select name="categoryId" defaultValue={book.categoryId ?? ""}>
              <option value="">بدون دسته‌بندی</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.nameFa}</option>)}
            </select>
          </label>
          <label>سال انتشار<input name="publicationYear" type="number" defaultValue={book.publicationYear ?? ""} /></label>
          <label>ناشر<input name="publisher" defaultValue={book.publisher ?? ""} /></label>
          <label>ISBN<input name="isbn" defaultValue={book.isbn ?? ""} /></label>
          <label>ایمیل تماس<input name="contactEmail" type="email" defaultValue={book.contactEmail} required /></label>
          <label>تلفن تماس<input name="contactPhone" defaultValue={book.contactPhone ?? ""} /></label>
          <label className="author-confirm"><input type="checkbox" name="ownershipConfirmed" defaultChecked={book.ownershipConfirmed} /> تأیید مالکیت اثر</label>
          <button className="button button-primary" type="submit">ذخیره تغییرات</button>
        </form>

        <div style={{ display: "grid", gap: 14, marginTop: 24 }}>
          <form action={approveLibraryBook}>
            <input type="hidden" name="id" value={book.id} />
            <button className="button button-primary" type="submit">تأیید و انتشار</button>
          </form>
          <form action={rejectLibraryBook} className="author-form">
            <input type="hidden" name="id" value={book.id} />
            <label>علت رد کتاب<textarea name="rejectionReason" defaultValue={book.rejectionReason ?? ""} required minLength={5} rows={4} /></label>
            <button className="button button-outline" type="submit">رد کتاب</button>
          </form>
          {book.status === "APPROVED" && (
            <form action={unpublishLibraryBook}>
              <input type="hidden" name="id" value={book.id} />
              <button className="button button-outline" type="submit">خارج‌کردن از انتشار</button>
            </form>
          )}
          <form action={deleteLibraryBook} onSubmit={(event) => { if (!confirm("حذف این کتاب و فایل‌های آن قطعی است.")) event.preventDefault(); }}>
            <input type="hidden" name="id" value={book.id} />
            <button className="button button-outline" type="submit" style={{ color: "#b42318" }}>حذف کتاب</button>
          </form>
        </div>
        <p style={{ marginTop: 24 }}><Link href="/admin/library">بازگشت به فهرست</Link></p>
      </div>
    </main>
  );
}
