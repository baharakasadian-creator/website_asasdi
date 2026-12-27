import { notFound } from "next/navigation";
import { isLocale } from "@/lib/locale";
import { requestAuthorPasswordReset } from "@/app/actions/author-auth";

export default async function ForgotPasswordPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ sent?: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const fa = locale === "fa";
  return (
    <main className="login-wrap" dir={fa ? "rtl" : "ltr"}>
      <div className="login-card">
        <h1>{fa ? "بازیابی رمز عبور" : "Reset password"}</h1>
        {sp.sent && <p className="admin-success">{fa ? "اگر حسابی با این ایمیل وجود دارد، درخواست بازیابی ایجاد شد." : "If an account exists for this email, a reset request was created."}</p>}
        <form action={requestAuthorPasswordReset} className="author-form">
          <input type="hidden" name="locale" value={locale} />
          <label>{fa ? "ایمیل" : "Email"}<input name="email" type="email" required /></label>
          <button className="button button-primary" type="submit">{fa ? "درخواست بازیابی" : "Request reset"}</button>
        </form>
      </div>
    </main>
  );
}
