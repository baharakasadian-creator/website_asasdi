import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { submitContactMessage } from "@/app/actions/contact";
import { isLocale, messages } from "@/lib/locale";
import { notFound } from "next/navigation";

export const metadata = { title: "Contact | Masoud. A.F" };

export const instant = false;

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;

  if (!isLocale(localeParam)) notFound();

  const locale = localeParam;
  const t = messages[locale];
  const fa = locale === "fa";

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href={`/${locale}`}>{t.nav.home}</Link>
            {" / "}
            {t.nav.contact}
          </div>

          <h1 className="page-title">{t.contactTitle}</h1>
          <p className="page-description">{t.contactText}</p>
        </div>
      </header>

      <section className="page-content">
        <div className="container contact-layout">
          <div
            className="contact-info"
            dir={fa ? "rtl" : "ltr"}
          >
            <div className="eyebrow">
              {fa ? "پیام شما" : "YOUR NOTE"}
            </div>

            <h2>
              {fa
                ? "هر گفت‌وگویی از یک پیام آغاز می‌شود."
                : "Every conversation begins with a note."}
            </h2>

            <p>{t.contactText}</p>
          </div>

          <ContactForm
            locale={locale}
            action={submitContactMessage}
          />
        </div>
      </section>
    </>
  );
}
