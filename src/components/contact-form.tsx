"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import type { Locale } from "@/lib/locale";

function SubmitButton({ locale }: { locale: Locale }) {
  const { pending } = useFormStatus();

  return (
    <button className="button button-primary" type="submit" disabled={pending}>
      {pending
        ? (locale === "fa" ? "در حال ارسال…" : "Sending…")
        : (locale === "fa" ? "ارسال پیام" : "Send message")}
    </button>
  );
}

export function ContactForm({
  locale,
  action,
}: {
  locale: Locale;
  action: (formData: FormData) => Promise<void>;
}) {
  const [notice, setNotice] = useState("");
  const fa = locale === "fa";

  async function submit(formData: FormData) {
    setNotice("");

    try {
      await action(formData);
      setNotice(
        fa
          ? "پیام شما دریافت شد. سپاسگزاریم."
          : "Your message has been received. Thank you."
      );

      (document.getElementById("contact-form") as HTMLFormElement | null)?.reset();
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : fa
            ? "ارسال پیام ممکن نشد. دوباره تلاش کنید."
            : "Unable to send the message. Please try again."
      );
    }
  }

  return (
    <form id="contact-form" className="contact-form" action={submit}>
      <div className="form-two">
        <label>
          {fa ? "نام و نام خانوادگی" : "Full name"}
          <input
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={120}
          />
        </label>

        <label>
          {fa ? "ایمیل" : "Email"}
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
          />
        </label>
      </div>

      <label>
        {fa ? "موضوع" : "Subject"}
        <input name="subject" required minLength={2} maxLength={180} />
      </label>

      <label>
        {fa ? "پیام شما" : "Your message"}
        <textarea
          name="message"
          rows={6}
          required
          minLength={10}
          maxLength={5000}
        />
      </label>

      <div className="honeypot" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <input type="hidden" name="locale" value={locale} />

      <SubmitButton locale={locale} />
      <p className="form-notice" aria-live="polite">
        {notice}
      </p>
    </form>
  );
}
