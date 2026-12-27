export const instant = false;

import { loginAdmin } from "@/app/actions/admin-auth";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="login-wrap">
      <div className="login-card">
        <h1>ورود مدیر</h1>
        <p>برای ورود به پنل مدیریت اطلاعات خود را وارد کنید.</p>

        {params.error === "1" && (
          <p role="alert" style={{ color: "#b42318" }}>
            ایمیل یا رمز عبور نادرست است، یا تعداد تلاش‌ها بیش از حد مجاز بوده است.
          </p>
        )}

        <form action={loginAdmin}>
          <label htmlFor="email">ایمیل</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
          />

          <label htmlFor="password">رمز عبور</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />

          <button className="button button-primary" type="submit">
            ورود به پنل
          </button>
        </form>
      </div>
    </main>
  );
}

