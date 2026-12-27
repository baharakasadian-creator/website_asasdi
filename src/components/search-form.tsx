import { Search } from "lucide-react";
import type { Locale } from "@/lib/locale";
import { messages } from "@/lib/locale";

export function SearchForm({ locale, initialQuery = "" }: { locale: Locale; initialQuery?: string }) {
  const t = messages[locale];
  return <form className="search-form" action={`/${locale}/search`} role="search"><label className="sr-only" htmlFor="site-search">{t.search}</label><input id="site-search" type="search" name="q" defaultValue={initialQuery} placeholder={t.searchPlaceholder} maxLength={100}/><button type="submit" aria-label={t.search}><Search size={19}/></button></form>;
}
