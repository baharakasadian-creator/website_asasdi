import Link from "next/link";
import { requireAuthor } from "@/lib/author-auth";
import { db } from "@/lib/db";
import { isLocale } from "@/lib/locale";
import { logoutAuthor, updateAuthorProfile } from "@/app/actions/author-auth";
import { notFound } from "next/navigation";

export default async function AuthorDashboard({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ submitted?: string; updated?: string; error?: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const author = await requireAuthor(locale);
  const fa = locale === "fa";
  const books = await db.libraryBook.findMany({
    where: { authorId: author.id },
    include: { category: true, coverMedia: true },
    orderBy: { updatedAt: "desc" },
  });
  return (
    <main className="author-dashboard" dir={fa ? "rtl" : "ltr"}>
      <aside>
        <h1>{fa ? "پنل نویسنده" : "Author dashboard"}</h1>
        <p>{author.firstName} {author.lastName}</p>
        <nav>
          <Link href={`/${locale}/author/dashboard`}>{fa ? "کتاب‌های من" : "My books"}</Link>
          <Link href={`/${locale}/author/dashboard/new`}>{fa ? "ارسال کتاب" : "Submit book"}</Link>
          <Link href={`/${locale}/library`}>{fa ? "کتابخانه عمومی" : "Public library"}</Link>
        </nav>
        <form action={logoutAuthor}>
          <input type="hidden" name="locale" value={locale} />
          <button className="button button-outline" type="submit">{fa ? "خروج" : "Sign out"}</button>
        </form>
      </aside>
      <section>
        {sp.submitted && <div className="admin-success">{fa ? "کتاب ارسال شد و در انتظار بررسی است." : "Book submitted and awaiting review."}</div>}
        {sp.updated && <div className="admin-success">{fa ? "تغییرات ذخیره شد." : "Changes saved."}</div>}
        {sp.error && <div className="admin-error">{fa ? "دسترسی مجاز نیست." : "Access denied."}</div>}

        <div className="author-profile">
          <h2>{fa ? "اطلاعات حساب" : "Account details"}</h2>
          <form action={updateAuthorProfile} className="author-form">
            <input type="hidden" name="locale" value={locale} />
            <label>{fa ? "نام" : "First name"}<input name="firstName" defaultValue={author.firstName} required /></label>
            <label>{fa ? "نام خانوادگی" : "Last name"}<input name="lastName" defaultValue={author.lastName} required /></label>
            <label>{fa ? "ایمیل" : "Email"}<input value={author.email} disabled /></label>
            <button className="button button-primary" type="submit">{fa ? "ذخیره مشخصات" : "Save profile"}</button>
          </form>
        </div>

        <div className="author-books-heading">
          <h2>{fa ? "کتاب‌های ارسالی" : "Submitted books"}</h2>
          <Link className="button button-primary" href={`/${locale}/author/dashboard/new`}>{fa ? "ارسال کتاب جدید" : "Submit new book"}</Link>
        </div>
        <div className="author-books">
          {books.length === 0 ? <div className="empty-state">{fa ? "هنوز کتابی ارسال نکرده‌اید." : "You have not submitted a book yet."}</div> : books.map((book) => (
            <article key={book.id}>
              <div>
                <h3>{book.title}</h3>
                <p>{fa ? "نویسنده:" : "Author:"} {book.authorName}</p>
                {book.category && <p>{fa ? "دسته:" : "Category:"} {fa ? book.category.nameFa : book.category.nameEn}</p>}
                {book.status === "REJECTED" && <p className="admin-error">{fa ? "علت رد:" : "Rejection reason:"} {book.rejectionReason}</p>}
              </div>
              <div>
                <span className={`status-pill status-${book.status.toLowerCase()}`}>{book.status}</span>
                {(book.status === "PENDING" || book.status === "REJECTED") && (
                  <Link className="button button-outline" href={`/${locale}/author/dashboard/${book.id}/edit`}>
                    {book.status === "REJECTED" ? (fa ? "اصلاح و ارسال مجدد" : "Edit and resubmit") : (fa ? "ویرایش" : "Edit")}
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
