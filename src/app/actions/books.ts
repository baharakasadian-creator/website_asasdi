
"use server";

import { Readable } from "node:stream";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { cloudinary, cloudinaryConfigured } from "@/lib/cloudinary";

const schema = z.object({
  titleFa: z.string().trim().min(2).max(200),
  descriptionFa: z.string().trim().max(10000).optional(),
  slugFa: z.string().trim().max(220).optional(),
  titleEn: z.string().trim().max(200).optional(),
  descriptionEn: z.string().trim().max(10000).optional(),
  slugEn: z.string().trim().max(220).optional(),
  publisher: z.string().trim().max(200).optional(),
  publicationYear: z.number().int().min(1000).max(2200).optional(),
  isbn: z.string().trim().max(30).optional(),
  purchaseUrl: z.string().trim().url().max(2000).optional(),
  publishFa: z.boolean(),
  publishEn: z.boolean(),
  enableDownload: z.boolean(),
});

function makeSlug(value: string) {
  return value
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 220);
}

async function uploadToCloudinary(
  file: File,
  resourceType: "image" | "raw",
) {
  const buffer = Buffer.from(await file.arrayBuffer());

  return new Promise<any>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "masoud-asadian/books",
        resource_type: resourceType,
        use_filename: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary upload failed"));
        } else {
          resolve(result);
        }
      },
    );

    Readable.from(buffer).pipe(stream);
  });
}

export async function createBook(formData: FormData) {
  await requireAdmin();

  const rawYear = String(formData.get("publicationYear") ?? "").trim();

  const parsed = schema.safeParse({
    titleFa: formData.get("titleFa"),
    descriptionFa: formData.get("descriptionFa") || undefined,
    slugFa: formData.get("slugFa") || undefined,
    titleEn: formData.get("titleEn") || undefined,
    descriptionEn: formData.get("descriptionEn") || undefined,
    slugEn: formData.get("slugEn") || undefined,
    publisher: formData.get("publisher") || undefined,
    publicationYear: rawYear ? Number(rawYear) : undefined,
    isbn: formData.get("isbn") || undefined,
    purchaseUrl: formData.get("purchaseUrl") || undefined,
    publishFa: formData.get("publishFa") === "on",
    publishEn: formData.get("publishEn") === "on",
    enableDownload: formData.get("enableDownload") === "on",
  });

  if (!parsed.success) {
    throw new Error("اطلاعات کتاب معتبر نیست.");
  }

  const data = parsed.data;
  const cover = formData.get("cover");
  const pdf = formData.get("pdf");

  if (!(cover instanceof File) || cover.size === 0) {
    throw new Error("انتخاب تصویر جلد الزامی است.");
  }

  if (!["image/jpeg", "image/png", "image/webp"].includes(cover.type)) {
    throw new Error("فرمت جلد باید JPG، PNG یا WebP باشد.");
  }

  if (cover.size > 10 * 1024 * 1024) {
    throw new Error("حجم تصویر جلد نباید بیشتر از ۱۰ مگابایت باشد.");
  }

  const hasPdf = pdf instanceof File && pdf.size > 0;

  if (hasPdf && pdf.type !== "application/pdf") {
    throw new Error("فایل کتاب باید PDF باشد.");
  }

  if (hasPdf && pdf.size > 40 * 1024 * 1024) {
    throw new Error("حجم PDF نباید بیشتر از ۴۰ مگابایت باشد.");
  }

  const enableDownload = data.enableDownload && hasPdf;

  if (!cloudinaryConfigured()) {
    throw new Error("تنظیمات Cloudinary در فایل محیطی کامل نیست.");
  }

  const slugFa = makeSlug(data.slugFa || data.titleFa);
  const slugEn = data.titleEn
    ? makeSlug(data.slugEn || data.titleEn)
    : null;

  if (!slugFa) {
    throw new Error("نشانی فارسی کتاب معتبر نیست.");
  }

  if (data.publishEn && (!data.titleEn || !slugEn)) {
    throw new Error("برای انتشار انگلیسی، عنوان انگلیسی لازم است.");
  }

  const coverResult = await uploadToCloudinary(cover, "image");
  const pdfResult = hasPdf
    ? await uploadToCloudinary(pdf, "raw")
    : null;

  await db.$transaction(async (tx) => {
    const coverMedia = await tx.media.create({
      data: {
        publicId: coverResult.public_id,
        secureUrl: coverResult.secure_url,
        resourceType: coverResult.resource_type,
        type: "IMAGE",
        format: coverResult.format || "jpg",
        bytes: coverResult.bytes,
        width: coverResult.width ?? null,
        height: coverResult.height ?? null,
        altFa: data.titleFa,
        altEn: data.titleEn || "",
      },
    });

    const pdfMedia = pdfResult
      ? await tx.media.create({
          data: {
            publicId: pdfResult.public_id,
            secureUrl: pdfResult.secure_url,
            resourceType: pdfResult.resource_type,
            type: "PDF",
            format: pdfResult.format || "pdf",
            bytes: pdfResult.bytes,
          },
        })
      : null;

    await tx.book.create({
      data: {
        titleFa: data.titleFa,
        descriptionFa: data.descriptionFa || null,
        slugFa,
        statusFa: data.publishFa ? "PUBLISHED" : "DRAFT",
        publishedAtFa: data.publishFa ? new Date() : null,

        titleEn: data.titleEn || null,
        descriptionEn: data.descriptionEn || null,
        slugEn,
        statusEn:
          data.publishEn && data.titleEn ? "PUBLISHED" : "DRAFT",
        publishedAtEn:
          data.publishEn && data.titleEn ? new Date() : null,

        publisher: data.publisher || null,
        publicationYear: data.publicationYear ?? null,
        isbn: data.isbn || null,
        purchaseUrl: data.purchaseUrl || null,
        downloadEnabled: enableDownload && Boolean(pdfMedia),
        coverMediaId: coverMedia.id,
        pdfMediaId: pdfMedia?.id ?? null,
      },
    });
  });

  redirect("/admin/books");
}

export async function updateBook(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();

  if (!id) {
    throw new Error("شناسه کتاب معتبر نیست.");
  }

  const existingBook = await db.book.findUnique({
    where: { id },
    include: {
      coverMedia: true,
      pdfMedia: true,
    },
  });

  if (!existingBook) {
    throw new Error("کتاب موردنظر پیدا نشد.");
  }

  const rawYear = String(formData.get("publicationYear") ?? "").trim();

  const parsed = schema.safeParse({
    titleFa: formData.get("titleFa"),
    descriptionFa: formData.get("descriptionFa") || undefined,
    slugFa: formData.get("slugFa") || undefined,
    titleEn: formData.get("titleEn") || undefined,
    descriptionEn: formData.get("descriptionEn") || undefined,
    slugEn: formData.get("slugEn") || undefined,
    publisher: formData.get("publisher") || undefined,
    publicationYear: rawYear ? Number(rawYear) : undefined,
    isbn: formData.get("isbn") || undefined,
    purchaseUrl: formData.get("purchaseUrl") || undefined,
    publishFa: formData.get("publishFa") === "on",
    publishEn: formData.get("publishEn") === "on",
    enableDownload: formData.get("enableDownload") === "on",
  });

  if (!parsed.success) {
    throw new Error("اطلاعات کتاب معتبر نیست.");
  }

  const data = parsed.data;

  const cover = formData.get("cover");
  const pdf = formData.get("pdf");

  // نمایش مشخصات واقعی فایل‌های دریافتی برای بررسی خطا
  console.log("COVER FILE:", {
    name: cover instanceof File ? cover.name : "No file",
    sizeMB:
      cover instanceof File
        ? (cover.size / (1024 * 1024)).toFixed(2)
        : 0,
    type: cover instanceof File ? cover.type : "No file",
  });

  console.log("PDF FILE:", {
    name: pdf instanceof File ? pdf.name : "No file",
    sizeMB:
      pdf instanceof File
        ? (pdf.size / (1024 * 1024)).toFixed(2)
        : 0,
    type: pdf instanceof File ? pdf.type : "No file",
  });

  const hasNewCover = cover instanceof File && cover.size > 0;
  const hasNewPdf = pdf instanceof File && pdf.size > 0;

  if (hasNewCover) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(cover.type)) {
      throw new Error("فرمت جلد باید JPG، PNG یا WebP باشد.");
    }

    if (cover.size > 10 * 1024 * 1024) {
      throw new Error("حجم تصویر جلد نباید بیشتر از ۱۰ مگابایت باشد.");
    }
  }

  if (hasNewPdf) {
    if (pdf.type !== "application/pdf") {
      throw new Error("فایل کتاب باید PDF باشد.");
    }

    if (pdf.size > 40 * 1024 * 1024) {
      throw new Error("حجم PDF نباید بیشتر از ۴۰ مگابایت باشد.");
    }
  }

  const slugFa = makeSlug(data.slugFa || data.titleFa);
  const slugEn = data.titleEn
    ? makeSlug(data.slugEn || data.titleEn)
    : null;

  if (!slugFa) {
    throw new Error("نشانی فارسی کتاب معتبر نیست.");
  }

  if (data.publishEn && (!data.titleEn || !slugEn)) {
    throw new Error("برای انتشار انگلیسی، عنوان انگلیسی لازم است.");
  }

  const duplicate = await db.book.findFirst({
    where: {
      id: { not: id },
      OR: [
        { slugFa },
        ...(slugEn ? [{ slugEn }] : []),
      ],
    },
    select: { id: true },
  });

  if (duplicate) {
    throw new Error("این نشانی قبلاً برای کتاب دیگری استفاده شده است.");
  }

  const needsCloudinary = hasNewCover || hasNewPdf;

  if (needsCloudinary && !cloudinaryConfigured()) {
    throw new Error("تنظیمات Cloudinary در فایل محیطی کامل نیست.");
  }

  const coverResult = hasNewCover
    ? await uploadToCloudinary(cover, "image")
    : null;

  const pdfResult = hasNewPdf
    ? await uploadToCloudinary(pdf, "raw")
    : null;

  const publishFa = data.publishFa;
  const publishEn = data.publishEn && Boolean(data.titleEn);

  await db.$transaction(async (tx) => {
    let coverMediaId = existingBook.coverMediaId;
    let pdfMediaId = existingBook.pdfMediaId;

    if (coverResult) {
      const coverMedia = await tx.media.create({
        data: {
          publicId: coverResult.public_id,
          secureUrl: coverResult.secure_url,
          resourceType: coverResult.resource_type,
          type: "IMAGE",
          format: coverResult.format || "jpg",
          bytes: coverResult.bytes,
          width: coverResult.width ?? null,
          height: coverResult.height ?? null,
          altFa: data.titleFa,
          altEn: data.titleEn || "",
        },
      });

      coverMediaId = coverMedia.id;
    }

    if (pdfResult) {
      const pdfMedia = await tx.media.create({
        data: {
          publicId: pdfResult.public_id,
          secureUrl: pdfResult.secure_url,
          resourceType: pdfResult.resource_type,
          type: "PDF",
          format: pdfResult.format || "pdf",
          bytes: pdfResult.bytes,
        },
      });

      pdfMediaId = pdfMedia.id;
    }

    await tx.book.update({
      where: { id },
      data: {
        titleFa: data.titleFa,
        descriptionFa: data.descriptionFa || null,
        slugFa,
        statusFa: publishFa ? "PUBLISHED" : "DRAFT",
        publishedAtFa: publishFa
          ? existingBook.publishedAtFa ?? new Date()
          : null,

        titleEn: data.titleEn || null,
        descriptionEn: data.descriptionEn || null,
        slugEn,
        statusEn: publishEn ? "PUBLISHED" : "DRAFT",
        publishedAtEn: publishEn
          ? existingBook.publishedAtEn ?? new Date()
          : null,

        publisher: data.publisher || null,
        publicationYear: data.publicationYear ?? null,
        isbn: data.isbn || null,
        purchaseUrl: data.purchaseUrl || null,

        coverMediaId,
        pdfMediaId,
        downloadEnabled: data.enableDownload && Boolean(pdfMediaId),
      },
    });
  });

  redirect("/admin/books");
}
