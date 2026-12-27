import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findArticle } from "@/lib/content";
import { formatDate } from "@/lib/date";
import { isLocale, messages } from "@/lib/locale";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { locale: localeParam, slug } = await params;

  if (!isLocale(localeParam)) return {};

  const article = await findArticle(localeParam, slug).catch(() => null);
  if (!article) return {};

  const fa = localeParam === "fa";
  const title = fa
    ? article.seoTitleFa || article.titleFa
    : article.seoTitleEn || article.titleEn;
  const description = fa
    ? article.seoDescriptionFa || article.summaryFa
    : article.seoDescriptionEn || article.summaryEn;

  return {
    title: title ?? undefined,
    description: description ?? undefined,
    alternates: {
      canonical: `/${localeParam}/articles/${slug}`,
      languages: {
        "fa-IR": article.slugFa
          ? `/fa/articles/${article.slugFa}`
          : undefined,
        "en-US": article.slugEn
          ? `/en/articles/${article.slugEn}`
          : undefined,
      },
    },
    openGraph: {
      type: "article",
      title: title ?? undefined,
      description: description ?? undefined,
      images: article.coverMedia?.secureUrl
        ? [article.coverMedia.secureUrl]
        : [],
    },
  };
}

export default async function ArticleDetailPage({ params }: Props) {
  const { locale: localeParam, slug } = await params;

  if (!isLocale(localeParam)) notFound();

  const locale = localeParam;
  const fa = locale === "fa";
  const t = messages[locale];

  const article = await findArticle(locale, slug).catch(() => null);
  if (!article) notFound();

  const title = (fa ? article.titleFa : article.titleEn) ?? "";
  const summary = fa ? article.summaryFa : article.summaryEn;
  const content = fa ? article.contentFa : article.contentEn;
  const date = fa ? article.publishedAtFa : article.publishedAtEn;
  const alternateSlug = fa ? article.slugEn : article.slugFa;

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href={`/${locale}`}>{t.nav.home}</Link>
            {" / "}
            <Link href={`/${locale}/articles`}>{t.nav.articles}</Link>
          </div>

          <div className="eyebrow">
            {article.category
              ? fa
                ? article.category.nameFa
                : article.category.nameEn
              : fa
                ? "یادداشت"
                : "JOURNAL"}
          </div>
        </div>
      </header>

      <section className="page-content">
        <article className="article-detail" dir={fa ? "rtl" : "ltr"}>
          <h1>{title}</h1>

          {date && (
            <time className="card-meta" dateTime={date.toISOString()}>
              {formatDate(date, locale)}
            </time>
          )}

          {article.coverMedia && (
            <Image
              className="detail-cover"
              src={article.coverMedia.secureUrl}
              alt={fa ? article.coverMedia.altFa : article.coverMedia.altEn}
              width={1200}
              height={780}
              priority
            />
          )}

          {summary && <p className="lead">{summary}</p>}

          <div className="rich-content">{content}</div>

          {article.tags.length > 0 && (
            <div className="detail-tags">
              {article.tags.map((tag) => (
                <span key={tag.id}>
                  {fa ? tag.nameFa : tag.nameEn}
                </span>
              ))}
            </div>
          )}

          {alternateSlug && (
            <p style={{ marginTop: 32 }}>
              <Link
                className="text-link"
                href={`/${fa ? "en" : "fa"}/articles/${alternateSlug}`}
              >
                {fa
                  ? "Read this article in English"
                  : "خواندن این مقاله به فارسی"}
              </Link>
            </p>
          )}
        </article>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: title,
            description: summary,
            datePublished: date?.toISOString(),
            dateModified: article.updatedAt.toISOString(),
            author: {
              "@type": "Person",
              name: "Masoud. A.F",
            },
            image: article.coverMedia?.secureUrl,
          }).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
