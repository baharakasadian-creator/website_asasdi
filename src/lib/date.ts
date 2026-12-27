import type { Locale } from "@/lib/locale";

export function formatDate(date: Date, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR-u-ca-persian" : "en-US", {
    year: "numeric", month: "long", day: "numeric",
  }).format(date);
}
