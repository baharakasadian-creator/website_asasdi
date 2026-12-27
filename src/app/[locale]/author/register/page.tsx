
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/locale";
import { registerAuthor } from "@/app/actions/author-auth";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
};

function RegisterLoading() {
  return (
    <main className="login-wrap">
      <div className="login-card" dir="rtl">
        <p>در حال بارگذاری صفحه ثبت‌نام...</p>
      </div>
    </main>
  );
}

export default function AuthorRegisterPage(props: PageProps) {
  return (
    <Suspense fallback={<RegisterLoading />}>
      <AuthorRegisterContent {...props} />
    </Suspense>
  );
}

async function AuthorRegisterContent({
  params,
  searchParams,
}: PageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) notFound();

  const sp = await searchParams;
  const fa = locale === "fa";

  return (
    <main className="login-wrap" dir={fa ? "rtl" : "ltr"}>
      <div className="login-card" style={{ maxWidth: 520 }}>
        <h1>{fa ? "ثبت‌نام نویسنده" : "Author registration"}</h1>

        {sp.error && (
          <p role="alert" className="admin-error">
            {sp.error === "exists"
              ? fa
                ? "این ایمیل قبلاً ثبت شده است."
                : "This email is already registered."
              : fa
                ? "اطلاعات نامعتبر یا تعداد تلاش زیاد است."
                : "Invalid information or too many attempts."}
          </p>
        )}

        <form action={registerAuthor} className="author-form">
          <input type="hidden" name="locale" value={locale} />

          <label>
            {fa ? "نام" : "First name"}
            <input name="firstName" required minLength={2} maxLength={60} />
          </label>

          <label>
            {fa ? "نام خانوادگی" : "Last name"}
            <input name="lastName" required minLength={2} maxLength={60} />
          </label>

          <label>
            {fa ? "ایمیل" : "Email"}
            <input name="email" type="email" autoComplete="email" required maxLength={254} />
          </label>

          <label>
            {fa ? "رمز عبور" : "Password"}
            <input name="password" type="password" autoComplete="new-password" required minLength={10} maxLength={200} />
          </label>

          <label>
            {fa ? "تکرار رمز عبور" : "Confirm password"}
            <input name="confirmPassword" type="password" autoComplete="new-password" required minLength={10} maxLength={200} />
          </label>

          <button className="button button-primary" type="submit">
            {fa ? "ایجاد حساب" : "Create account"}
          </button>
        </form>

        <p>
          <Link href={`/${locale}/author/login`}>
            {fa ? "قبلاً حساب دارید؟ ورود" : "Already have an account? Sign in"}
          </Link>
        </p>
      </div>
    </main>
  );
}
