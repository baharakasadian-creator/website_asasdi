import { notFound } from "next/navigation";
import { isLocale } from "@/lib/locale";
import { resetAuthorPassword } from "@/app/actions/author-auth";

export default async function ResetPasswordPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ token?: string; error?: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const fa = locale === "fa";
  return (
    <main className="login-wrap" dir={fa ? "rtl" : "ltr"}>
      <div className="login-card">
        <h1>{fa ? "رمز عبور جدید" : "New password"}</h1>
        {sp.error && <p role="alert" className="admin-error">{fa ? "لینک معتبر نیست یا منقضی شده است." : "The reset link is invalid or expired."}</p>}
        <form action={resetAuthorPassword} className="author-form">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="token" value={sp.token ?? ""} />
          <label>{fa ? "رمز عبور جدید" : "New password"}<input name="password" type="password" required minLength={10} /></label>
          <label>{fa ? "تکرار رمز عبور" : "Confirm password"}<input name="confirmPassword" type="password" required minLength={10} /></label>
          <button className="button button-primary" type="submit">{fa ? "تغییر رمز" : "Change password"}</button>
        </form>
      </div>
    </main>
  );
}
