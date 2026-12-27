import Link from "next/link";
import Image from "next/image";
import { ArrowUpLeft, ArrowUpRight } from "lucide-react";
import type { Locale } from "@/lib/locale";
import { formatDate } from "@/lib/date";

type ArticleCardData = {
  id: string;
  slugFa: string | null;
  titleFa: string | null;
  summaryFa: string | null;
  publishedAtFa: Date | null;
  slugEn: string | null;
  titleEn: string | null;
  summaryEn: string | null;
  publishedAtEn: Date | null;
  coverMedia: {
    secureUrl: string;
    altFa: string;
    altEn: string;
  } | null;
  category: {
    nameFa: string;
    nameEn: string;
  } | null;
};

export function ArticleCard({
  article,
  locale,
}: {
  article: ArticleCardData;
  locale: Locale;
}) {
  const fa = locale === "fa";
  const slug = fa ? article.slugFa : article.slugEn;

  if (!slug) return null;

  const title = (fa ? article.titleFa : article.titleEn) ?? "";
  const summary = (fa ? article.summaryFa : article.summaryEn) ?? "";
  const date = fa ? article.publishedAtFa : article.publishedAtEn;

  return (
    <article className="article-card">
      <Link
        href={`/${locale}/articles/${slug}`}
        className="card-image-link"
        aria-label={title}
      >
        {article.coverMedia ? (
          <Image
            className="card-image"
            src={article.coverMedia.secureUrl}
            alt={fa ? article.coverMedia.altFa : article.coverMedia.altEn}
            width={760}
            height={500}
          />
        ) : (
          <div className="card-art" aria-hidden="true">
            <span>م.ا</span>
          </div>
        )}
      </Link>

      <div className="card-body">
        <div className="card-meta">
          {article.category && (
            <span>
              {fa ? article.category.nameFa : article.category.nameEn}
            </span>
          )}
          {date && (
            <time dateTime={date.toISOString()}>
              {formatDate(date, locale)}
            </time>
          )}
        </div>

        <h3>
          <Link href={`/${locale}/articles/${slug}`}>{title}</Link>
        </h3>

        <p>{summary}</p>

        <Link className="text-link" href={`/${locale}/articles/${slug}`}>
          {fa ? "ادامه مطلب" : "Read story"}
          {fa ? <ArrowUpLeft size={16} /> : <ArrowUpRight size={16} />}
        </Link>
      </div>
    </article>
  );
}
