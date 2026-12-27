import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logoutAdmin } from "@/app/actions/admin-logout";

export const metadata = {
  title: "پنل مدیریت | مسعود. ا.ف",
};

export const instant = false;

export default async function AdminDashboard() {
  const admin = await requireAdmin();

  return (
    <main className="login-wrap">
      <div className="login-card">
        <h1>پنل مدیریت</h1>
        <p>خوش آمدید</p>
        <p>{admin.email}</p>

        <nav style={{ display: "grid", gap: 12, marginTop: 24 }}>
          <Link className="button button-outline" href="/admin/articles">
            مدیریت مقالات
          </Link>
          <Link className="button button-outline" href="/admin/books">
            مدیریت کتاب‌ها
          </Link>
          <Link className="button button-outline" href="/admin/library">
            مدیریت کتابخانه عمومی
          </Link>
          <Link className="button button-outline" href="/admin/messages">
            پیام‌های تماس
          </Link>
                <Link className="button button-outline" href="/admin/settings">
               تنظیمات سایت و تصویر نویسنده
                </Link>
           </nav>

        <form action={logoutAdmin} style={{ marginTop: 24 }}>
          <button className="button button-primary" type="submit">
            خروج از پنل
          </button>
        </form>
      </div>
    </main>
  );
}
