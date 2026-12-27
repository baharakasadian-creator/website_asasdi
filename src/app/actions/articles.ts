"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

const articleSchema = z.object({
  titleFa: z.string().trim().min(2).max(200),
  slugFa: z.string().trim().min(2).max(220).optional(),
  summaryFa: z.string().trim().max(1000).optional(),
  contentFa: z.string().trim().min(1),
  titleEn: z.string().trim().max(200).optional(),
  slugEn: z.string().trim().max(220).optional(),
  summaryEn: z.string().trim().max(1000).optional(),
  contentEn: z.string().trim().optional(),
  featured: z.boolean(),
});

export async function createArticle(formData: FormData) {
  await requireAdmin();

  const parsed = articleSchema.safeParse({
    titleFa: formData.get("titleFa"),
    slugFa: formData.get("slugFa") || undefined,
    summaryFa: formData.get("summaryFa") || undefined,
    contentFa: formData.get("contentFa"),
    titleEn: formData.get("titleEn") || undefined,
    slugEn: formData.get("slugEn") || undefined,
    summaryEn: formData.get("summaryEn") || undefined,
    contentEn: formData.get("contentEn") || undefined,
    featured: formData.get("featured") === "on",
  });

  if (!parsed.success) {
    throw new Error("اطلاعات مقاله معتبر نیست.");
  }

  const data = parsed.data;

  await db.article.create({
    data: {
      titleFa: data.titleFa,
      slugFa: data.slugFa || null,
      summaryFa: data.summaryFa || null,
      contentFa: data.contentFa,
      titleEn: data.titleEn || null,
      slugEn: data.slugEn || null,
      summaryEn: data.summaryEn || null,
      contentEn: data.contentEn || null,
      featured: data.featured,
    },
  });

  redirect("/admin/articles");
}
