import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/locale";
import { loginAuthor } from "@/app/actions/author-auth";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string; reset?: string }>;
};

export default function AuthorLoginPage(props: PageProps) {
  return (
    <Suspense fallback={<LoginLoading />}>
      <AuthorLoginContent {...props} />
    </Suspense>
  );
}

function LoginLoading() {
  return (
    <main className="login-wrap">
      <div className="login-card">
        <p>Loading...</p>
      </div>
    </main>
  );
}

async function AuthorLoginContent({
  params,
  searchParams,
}: PageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const sp = await searchParams;
  const fa = locale === "fa";

  return (
    <main className="login-wrap" dir={fa ? "rtl" : "ltr"}>
      <div className="login-card">
        <h1>{fa ? "ورود نویسنده" : "Author sign in"}</h1>

        {sp.error && (
          <p role="alert" className="admin-error">
            {fa
              ? "ایمیل یا رمز عبور نادرست است."
              : "Incorrect email or password."}
          </p>
        )}

        {sp.reset && (
          <p className="admin-success">
            {fa
              ? "رمز عبور با موفقیت تغییر کرد."
              : "Password changed successfully."}
          </p>
        )}

        <form action={loginAuthor} className="author-form">
          <input type="hidden" name="locale" value={locale} />

          <label>
            {fa ? "ایمیل" : "Email"}
            <input
              name="email"
              type="email"
              autoComplete="username"
              required
            />
          </label>

          <label>
            {fa ? "رمز عبور" : "Password"}
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>

          <button className="button button-primary" type="submit">
            {fa ? "ورود" : "Sign in"}
          </button>
        </form>

        <p>
          <Link href={`/${locale}/author/forgot-password`}>
            {fa ? "رمز عبور را فراموش کرده‌اید؟" : "Forgot password?"}
          </Link>
        </p>

        <p>
          <Link href={`/${locale}/author/register`}>
            {fa ? "حساب نویسندگی بسازید" : "Create an author account"}
          </Link>
        </p>
      </div>
    </main>
  );
}