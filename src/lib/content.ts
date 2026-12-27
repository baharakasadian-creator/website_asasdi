import { connection } from "next/server";
import { db } from "@/lib/db";
import type { Locale } from "@/lib/locale";

export async function listArticles(locale: Locale, take = 9) {
  await connection();
  const now = new Date();
  const isFa = locale === "fa";

  const records = await db.article.findMany({
    where: {
      ...(isFa
        ? { statusFa: "PUBLISHED" as const, titleFa: { not: null }, slugFa: { not: null } }
        : { statusEn: "PUBLISHED" as const, titleEn: { not: null }, slugEn: { not: null } }),
      OR: [
        { ...(isFa ? { publishedAtFa: null } : { publishedAtEn: null }) },
        { ...(isFa ? { publishedAtFa: { lte: now } } : { publishedAtEn: { lte: now } }) },
      ],
    },
    include: { coverMedia: true, category: true },
    orderBy: isFa
      ? [{ publishedAtFa: "desc" }, { createdAt: "desc" }]
      : [{ publishedAtEn: "desc" }, { createdAt: "desc" }],
    take,
  });

  return records;
}

export async function listBooks(locale: Locale, take = 8) {
  const isFa = locale === "fa";

  return db.book.findMany({
    where: isFa
      ? { statusFa: "PUBLISHED", titleFa: { not: null }, slugFa: { not: null } }
      : { statusEn: "PUBLISHED", titleEn: { not: null }, slugEn: { not: null } },
    include: { coverMedia: true, category: true },
    orderBy: { createdAt: "desc" },
    take,
  });
}

export async function findArticle(locale: Locale, slug: string) {
  await connection();
  const now = new Date();
  const isFa = locale === "fa";

  return db.article.findFirst({
    where: isFa
      ? {
          slugFa: slug,
          statusFa: "PUBLISHED",
          OR: [{ publishedAtFa: null }, { publishedAtFa: { lte: now } }],
        }
      : {
          slugEn: slug,
          statusEn: "PUBLISHED",
          OR: [{ publishedAtEn: null }, { publishedAtEn: { lte: now } }],
        },
    include: { coverMedia: true, category: true, tags: true },
  });
}

export async function findBook(locale: Locale, slug: string) {
  await connection();
  const now = new Date();
  const isFa = locale === "fa";

  return db.book.findFirst({
    where: isFa
      ? {
          slugFa: slug,
          statusFa: "PUBLISHED",
          OR: [{ publishedAtFa: null }, { publishedAtFa: { lte: now } }],
        }
      : {
          slugEn: slug,
          statusEn: "PUBLISHED",
          OR: [{ publishedAtEn: null }, { publishedAtEn: { lte: now } }],
        },
    include: { coverMedia: true, category: true },
  });
}

export async function searchContent(locale: Locale, query: string) {
  const term = query.trim().slice(0, 100);
  if (!term) return { articles: [], books: [] };

  const isFa = locale === "fa";

  const [articles, books] = await Promise.all([
    db.article.findMany({
      where: isFa
        ? {
            statusFa: "PUBLISHED",
            OR: [
              { titleFa: { contains: term, mode: "insensitive" } },
              { summaryFa: { contains: term, mode: "insensitive" } },
              { contentFa: { contains: term, mode: "insensitive" } },
            ],
          }
        : {
            statusEn: "PUBLISHED",
            OR: [
              { titleEn: { contains: term, mode: "insensitive" } },
              { summaryEn: { contains: term, mode: "insensitive" } },
              { contentEn: { contains: term, mode: "insensitive" } },
            ],
          },
      include: { coverMedia: true },
      take: 20,
    }),
    db.book.findMany({
      where: isFa
        ? {
            statusFa: "PUBLISHED",
            OR: [
              { titleFa: { contains: term, mode: "insensitive" } },
              { descriptionFa: { contains: term, mode: "insensitive" } },
            ],
          }
        : {
            statusEn: "PUBLISHED",
            OR: [
              { titleEn: { contains: term, mode: "insensitive" } },
              { descriptionEn: { contains: term, mode: "insensitive" } },
            ],
          },
      include: { coverMedia: true },
      take: 20,
    }),
  ]);

  return { articles, books };
}
