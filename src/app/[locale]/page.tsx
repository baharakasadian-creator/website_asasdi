import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft, ArrowUpRight, ArrowDown } from "lucide-react";
import { ArticleCard } from "@/components/article-card";
import { BookCard } from "@/components/book-card";
import { SearchForm } from "@/components/search-form";
import { listArticles, listBooks } from "@/lib/content";
import { db } from "@/lib/db";
import { isLocale, messages } from "@/lib/locale";
import { notFound } from "next/navigation";


export const instant = false;

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  const locale = localeParam;
  const fa = locale === "fa";
  const t = messages[locale];
  const [articles, books, setting] = await Promise.all([
    listArticles(locale, 3).catch(() => []),
    listBooks(locale, 4).catch(() => []),
    db.websiteSetting.findUnique({ where: { id: "main" } }).catch(() => null),
  ]);
  const heroTitle = (fa ? setting?.heroTitleFa : setting?.heroTitleEn) || t.heroTitle;
  const heroSubtitle = (fa ? setting?.heroSubtitleFa : setting?.heroSubtitleEn) || t.heroBody;

  const bio = (fa ? setting?.biographyFa : setting?.biographyEn) || t.aboutText;
  const author = fa ? "مسعود. ا.ف" : "Masoud. A.F";
  const Arrow = fa ? ArrowUpLeft : ArrowUpRight;

  return <>
    <section className="hero" dir={fa ? "rtl" : "ltr"}>
      <Image className="hero-image" src="/hero-landscape.webp" alt={fa ? "منظره طبیعی" : "Landscape view"} fill priority sizes="100vw"/>
      <div className="hero-inner"><div className="hero-copy">
        <div className="hero-kicker">{t.heroKicker}</div>
        <h1>{heroTitle}</h1>
        <p>{heroSubtitle}</p>
        <div className="button-row"><Link className="button button-primary" href={`/${locale}/articles`}>{t.discover}<Arrow size={16}/></Link><Link className="button button-outline" href={`/${locale}/books`}>{t.exploreBooks}</Link></div>
      </div></div>
      <a className="hero-index" href="#latest"><span>01</span> / 03 <ArrowDown size={13} style={{ display: "inline", verticalAlign: "middle" }}/></a>
    </section>
    <section id="latest" className="section"><div className="container">
      <div className="section-heading"><div><div className="eyebrow">{fa ? "مجله" : "THE JOURNAL"}</div><h2>{t.latest}</h2></div><Link className="text-link" href={`/${locale}/articles`}>{t.viewAll}<Arrow size={16}/></Link></div>
      {articles.length ? <div className="article-grid">{articles.map((article) => <ArticleCard key={article.id} article={article} locale={locale}/>)}</div> : <div className="empty-state">{t.emptyArticles}</div>}
    </div></section>
    <section className="feature-band"><div className="container feature-inner"><div className="feature-monogram" aria-hidden="true">م.ا</div><div className="feature-copy"><div className="eyebrow">{fa ? "یادداشت نویسنده" : "A NOTE FROM THE AUTHOR"}</div><h2>{fa ? `روایت جهان از نگاه ${author}` : `A world observed by ${author}`}</h2><p>{bio}</p><Link className="button button-primary" href={`/${locale}/about`}>{t.nav.about}<Arrow size={16}/></Link></div></div></section>
    <section className="section section-white"><div className="container"><div className="section-heading"><div><div className="eyebrow">{fa ? "انتشارات" : "SELECTED TITLES"}</div><h2>{t.latestBooks}</h2></div><Link className="text-link" href={`/${locale}/books`}>{t.viewAll}<Arrow size={16}/></Link></div>
      {books.length ? <div className="book-grid">{books.map((book) => <BookCard key={book.id} book={book} locale={locale}/>)}</div> : <div className="empty-state">{t.emptyBooks}</div>}
    </div></section>
    <section className="newsletter"><div className="container newsletter-inner"><div><h2>{t.newsletter}</h2><p>{t.newsletterBody}</p></div><form className="newsletter-form" action="/api/newsletter" method="post"><label className="sr-only" htmlFor="newsletter-email">{t.email}</label><input id="newsletter-email" type="email" name="email" required maxLength={254} placeholder={t.email}/><input type="hidden" name="locale" value={locale}/><button type="submit">{t.subscribe}</button></form></div></section>
    <section className="section"><div className="container"><div className="section-heading"><div><div className="eyebrow">{fa ? "در جست‌وجو" : "FIND A STORY"}</div><h2>{t.search}</h2></div></div><SearchForm locale={locale}/></div></section>
  </>;
}

