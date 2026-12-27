
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { updateBook } from "@/app/actions/books";

export const metadata = {
  title: "ویرایش کتاب | مدیریت سایت",
};

export const instant = false;

const sectionStyle = {
  border: "1px solid var(--line)",
  borderRadius: 14,
  padding: 22,
  background: "var(--card, #fff)",
};

const fieldStyle = {
  display: "grid",
  gap: 8,
  minWidth: 0,
};

const inputStyle = {
  width: "100%",
  minWidth: 0,
  padding: "12px 14px",
  border: "1px solid var(--line)",
  borderRadius: 9,
  background: "var(--background, #fff)",
  color: "inherit",
  font: "inherit",
  boxSizing: "border-box" as const,
};

export default async function EditBookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();

  const { id } = await params;

  const book = await db.book.findUnique({
    where: { id },
    include: {
      coverMedia: true,
      pdfMedia: true,
    },
  });

  if (!book) notFound();

  return (
    <main
      dir="rtl"
      style={{
        width: "100%",
        padding: "40px 18px 70px",
        boxSizing: "border-box",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 1000,
          margin: "0 auto",
        }}
      >
        <header style={{ textAlign: "center", marginBottom: 30 }}>
          <h1 style={{ fontSize: 30, marginBottom: 10 }}>
            ویرایش کتاب
          </h1>

          <p style={{ color: "var(--muted)", margin: 0 }}>
            اطلاعات کتاب و فایل‌های آن را مدیریت کنید.
          </p>

          <div style={{ marginTop: 18 }}>
            <Link href="/admin/books">
              بازگشت به فهرست کتاب‌ها
            </Link>
          </div>
        </header>

        <form
          action={updateBook}
          style={{
            display: "grid",
            gap: 22,
          }}
        >
          <input type="hidden" name="id" value={book.id} />

          <section style={sectionStyle}>
            <h2 style={{ fontSize: 19, marginTop: 0, marginBottom: 20 }}>
              اطلاعات فارسی
            </h2>

            <div className="edit-book-grid">
              <label style={fieldStyle}>
                <span>عنوان فارسی *</span>
                <input
                  style={inputStyle}
                  name="titleFa"
                  required
                  defaultValue={book.titleFa ?? ""}
                />
              </label>

              <label style={fieldStyle}>
                <span>نشانی فارسی</span>
                <input
                  style={inputStyle}
                  name="slugFa"
                  defaultValue={book.slugFa ?? ""}
                  dir="ltr"
                />
              </label>

              <label style={{ ...fieldStyle, gridColumn: "1 / -1" }}>
                <span>توضیحات فارسی</span>
                <textarea
                  style={{ ...inputStyle, minHeight: 110, resize: "vertical" }}
                  name="descriptionFa"
                  defaultValue={book.descriptionFa ?? ""}
                />
              </label>
            </div>
          </section>

          <section style={sectionStyle}>
            <h2 style={{ fontSize: 19, marginTop: 0, marginBottom: 20 }}>
              اطلاعات انگلیسی
            </h2>

            <div className="edit-book-grid" dir="ltr">
              <label style={fieldStyle}>
                <span>عنوان انگلیسی</span>
                <input
                  style={inputStyle}
                  name="titleEn"
                  defaultValue={book.titleEn ?? ""}
                />
              </label>

              <label style={fieldStyle}>
                <span>نشانی انگلیسی</span>
                <input
                  style={inputStyle}
                  name="slugEn"
                  defaultValue={book.slugEn ?? ""}
                />
              </label>

              <label style={{ ...fieldStyle, gridColumn: "1 / -1" }}>
                <span>توضیحات انگلیسی</span>
                <textarea
                  style={{ ...inputStyle, minHeight: 110, resize: "vertical" }}
                  name="descriptionEn"
                  defaultValue={book.descriptionEn ?? ""}
                />
              </label>
            </div>
          </section>

          <section style={sectionStyle}>
            <h2 style={{ fontSize: 19, marginTop: 0, marginBottom: 20 }}>
              مشخصات نشر
            </h2>

            <div className="edit-book-grid">
              <label style={fieldStyle}>
                <span>ناشر</span>
                <input
                  style={inputStyle}
                  name="publisher"
                  defaultValue={book.publisher ?? ""}
                />
              </label>

              <label style={fieldStyle}>
                <span>سال انتشار</span>
                <input
                  style={inputStyle}
                  type="number"
                  name="publicationYear"
                  defaultValue={book.publicationYear ?? ""}
                />
              </label>

              <label style={fieldStyle}>
                <span>ISBN</span>
                <input
                  style={inputStyle}
                  name="isbn"
                  defaultValue={book.isbn ?? ""}
                  dir="ltr"
                />
              </label>

              <label style={fieldStyle}>
                <span>لینک خرید</span>
                <input
                  style={inputStyle}
                  name="purchaseUrl"
                  type="url"
                  defaultValue={book.purchaseUrl ?? ""}
                  dir="ltr"
                />
              </label>
            </div>
          </section>

          <section style={sectionStyle}>
            <h2 style={{ fontSize: 19, marginTop: 0, marginBottom: 20 }}>
              تصویر جلد
            </h2>

            {book.coverMedia?.secureUrl && (
              <div style={{ marginBottom: 20 }}>
                <p>تصویر جلد فعلی:</p>

                <img
                  src={book.coverMedia.secureUrl}
                  alt={book.titleFa ?? ""}
                  style={{
                    width: 160,
                    height: 210,
                    objectFit: "cover",
                    borderRadius: 10,
                    border: "1px solid var(--line)",
                  }}
                />
              </div>
            )}

            <label style={fieldStyle}>
              <span>جایگزینی تصویر جلد (اختیاری)</span>

              <input
                style={inputStyle}
                type="file"
                name="cover"
                accept="image/jpeg,image/png,image/webp"
              />

              <small style={{ color: "var(--muted)" }}>
                فرمت JPG، PNG یا WebP؛ حداکثر ۱۰ مگابایت.
              </small>
            </label>
          </section>

          <section style={sectionStyle}>
            <h2 style={{ fontSize: 19, marginTop: 0, marginBottom: 20 }}>
              فایل PDF کتاب
            </h2>

            {book.pdfMedia?.secureUrl ? (
              <p style={{ marginBottom: 20 }}>
                فایل PDF فعلی:{" "}
                <a
                  href={book.pdfMedia.secureUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  مشاهده فایل PDF
                </a>
              </p>
            ) : (
              <p style={{ color: "var(--muted)", marginBottom: 20 }}>
                هنوز فایل PDF برای این کتاب بارگذاری نشده است.
              </p>
            )}

            <label style={fieldStyle}>
              <span>بارگذاری یا جایگزینی فایل PDF</span>

              <input
                style={inputStyle}
                type="file"
                name="pdf"
                accept="application/pdf,.pdf"
              />

              <small style={{ color: "var(--muted)" }}>
                فقط PDF؛ حداکثر ۴۰ مگابایت.
              </small>
            </label>

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginTop: 22,
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                name="enableDownload"
                defaultChecked={book.downloadEnabled}
              />
              فعال‌سازی دانلود فایل کتاب
            </label>
          </section>

          <section style={sectionStyle}>
            <h2 style={{ fontSize: 19, marginTop: 0, marginBottom: 20 }}>
              وضعیت انتشار
            </h2>

            <div style={{ display: "grid", gap: 16 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <input
                  type="checkbox"
                  name="publishFa"
                  defaultChecked={book.statusFa === "PUBLISHED"}
                />
                انتشار نسخه فارسی
              </label>

              <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <input
                  type="checkbox"
                  name="publishEn"
                  defaultChecked={book.statusEn === "PUBLISHED"}
                />
                انتشار نسخه انگلیسی
              </label>
            </div>
          </section>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 14,
              flexWrap: "wrap",
              padding: 20,
              border: "1px solid var(--line)",
              borderRadius: 14,
            }}
          >
            <button
              type="submit"
              className="button button-primary"
              style={{ minWidth: 190, cursor: "pointer" }}
            >
              ذخیره تغییرات کتاب
            </button>

            <Link
              href="/admin/books"
              className="button"
              style={{ minWidth: 100, textAlign: "center" }}
            >
              انصراف
            </Link>
          </div>
        </form>

        <style>{`
          .edit-book-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 20px;
          }

          @media (max-width: 650px) {
            .edit-book-grid {
              grid-template-columns: minmax(0, 1fr);
            }

            .edit-book-grid > label {
              grid-column: 1 / -1;
            }
          }
        `}</style>
      </div>
    </main>
  );
}
