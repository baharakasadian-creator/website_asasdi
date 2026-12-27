"use server";

import { Readable } from "node:stream";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAuthor } from "@/lib/author-auth";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { cloudinary, cloudinaryConfigured } from "@/lib/cloudinary";
import { checkRateLimit } from "@/lib/rate-limit";
import { headers } from "next/headers";

const fieldSchema = z.object({
  title: z.string().trim().min(2).max(200),
  authorName: z.string().trim().min(2).max(120),
  description: z.string().trim().min(20).max(10000),
  language: z.string().trim().min(2).max(30),
  categoryId: z.string().trim().max(100).optional(),
  publicationYear: z.number().int().min(1000).max(new Date().getUTCFullYear() + 1).optional(),
  publisher: z.string().trim().max(200).optional(),
  isbn: z.string().trim().max(30).optional(),
  contactEmail: z.string().trim().email().max(254),
  contactPhone: z.string().trim().max(40).optional(),
  ownershipConfirmed: z.boolean(),
});

async function validateCover(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("فرمت جلد باید JPG، PNG یا WebP باشد.");
  }
  if (file.size > 10 * 1024 * 1024) throw new Error("حجم جلد نباید بیشتر از ۱۰ مگابایت باشد.");
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const png = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const webp = String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  if (!jpeg && !png && !webp) throw new Error("محتوای تصویر جلد با فرمت اعلام‌شده سازگار نیست.");
}

async function validatePdf(file: File) {
  if (file.type !== "application/pdf") throw new Error("فایل کتاب باید PDF باشد.");
  if (file.size > 40 * 1024 * 1024) throw new Error("حجم PDF نباید بیشتر از ۴۰ مگابایت باشد.");
  const headBytes = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  const header = new TextDecoder("latin1").decode(headBytes);
  if (!header.startsWith("%PDF-")) throw new Error("محتوای فایل انتخاب‌شده PDF معتبر نیست.");
  if (headBytes.slice(0, 2)[0] === 0x4d && headBytes.slice(0, 2)[1] === 0x5a) {
    throw new Error("فرمت فایل معتبر نیست.");
  }
  const tailBytes = new Uint8Array(await file.slice(Math.max(0, file.size - 1024), file.size).arrayBuffer());
  const tail = new TextDecoder("latin1").decode(tailBytes);
  if (!tail.includes("%%EOF")) throw new Error("ساختار PDF معتبر نیست.");
}

async function upload(file: File, resourceType: "image" | "raw", folder: string, type: "upload" | "authenticated") {
  const buffer = Buffer.from(await file.arrayBuffer());
  return new Promise<{ public_id: string; secure_url: string; resource_type: string; format?: string; bytes: number; width?: number; height?: number }>(
    (resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: resourceType,
          type,
          access_mode: type === "authenticated" ? "authenticated" : "public",
          use_filename: false,
          unique_filename: true,
        },
        (error, result) => {
          if (error || !result) reject(error ?? new Error("Cloudinary upload failed"));
          else resolve(result as any);
        },
      );
      Readable.from(buffer).pipe(stream);
    },
  );
}

function parseFields(formData: FormData) {
  const rawYear = String(formData.get("publicationYear") ?? "").trim();
  return fieldSchema.safeParse({
    title: formData.get("title"),
    authorName: formData.get("authorName"),
    description: formData.get("description"),
    language: formData.get("language"),
    categoryId: String(formData.get("categoryId") ?? "").trim() || undefined,
    publicationYear: rawYear ? Number(rawYear) : undefined,
    publisher: String(formData.get("publisher") ?? "").trim() || undefined,
    isbn: String(formData.get("isbn") ?? "").trim() || undefined,
    contactEmail: String(formData.get("contactEmail") ?? "").trim().toLowerCase(),
    contactPhone: String(formData.get("contactPhone") ?? "").trim() || undefined,
    ownershipConfirmed: formData.get("ownershipConfirmed") === "on",
  });
}

export async function submitLibraryBook(formData: FormData) {
  const locale = formData.get("locale") === "en" ? "en" : "fa";
  const author = await requireAuthor(locale);
  const parsed = parseFields(formData);
  if (!parsed.success || !parsed.data.ownershipConfirmed) {
    redirect(`/${locale}/author/dashboard/new?error=invalid`);
  }
  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    requestHeaders.get("x-real-ip") || "unknown";
  const limit = await checkRateLimit(`library-submit-ip:${ip}:${author.id}`, 10, 60 * 60 * 1000);
  if (!limit.allowed) redirect(`/${locale}/author/dashboard/new?error=limited`);

  const cover = formData.get("cover");
  const pdf = formData.get("pdf");
  if (!(cover instanceof File) || cover.size === 0) redirect(`/${locale}/author/dashboard/new?error=cover`);
  if (!(pdf instanceof File) || pdf.size === 0) redirect(`/${locale}/author/dashboard/new?error=pdf`);
  await validateCover(cover);
  await validatePdf(pdf);
  if (!cloudinaryConfigured()) throw new Error("تنظیمات Cloudinary کامل نیست.");

  const [coverResult, pdfResult] = await Promise.all([
    upload(cover, "image", "masoud-asadian/public-library/covers", "upload"),
    upload(pdf, "raw", "masoud-asadian/public-library/pdfs", "authenticated"),
  ]);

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
        altFa: parsed.data.title,
        altEn: parsed.data.title,
      },
    });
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
    await tx.libraryBook.create({
      data: {
        ...parsed.data,
        ownershipConfirmed: true,
        authorId: author.id,
        coverMediaId: coverMedia.id,
        pdfMediaId: pdfMedia.id,
        status: "PENDING",
      },
    });
  });
  revalidatePath(`/${locale}/author/dashboard`);
  redirect(`/${locale}/author/dashboard?submitted=1`);
}

export async function updateLibraryBook(formData: FormData) {
  const locale = formData.get("locale") === "en" ? "en" : "fa";
  const author = await requireAuthor(locale);
  const id = String(formData.get("id") ?? "");
  const parsed = parseFields(formData);
  if (!id || !parsed.success || !parsed.data.ownershipConfirmed) {
    redirect(`/${locale}/author/dashboard/${id}/edit?error=invalid`);
  }
  const existing = await db.libraryBook.findFirst({
    where: { id, authorId: author.id, status: { in: ["PENDING", "REJECTED"] } },
    include: { coverMedia: true, pdfMedia: true },
  });
  if (!existing) redirect(`/${locale}/author/dashboard?error=forbidden`);

  const cover = formData.get("cover");
  const pdf = formData.get("pdf");
  let coverMediaId = existing.coverMediaId;
  let pdfMediaId = existing.pdfMediaId;

  if (cover instanceof File && cover.size > 0) {
    await validateCover(cover);
    if (!cloudinaryConfigured()) throw new Error("تنظیمات Cloudinary کامل نیست.");
    const result = await upload(cover, "image", "masoud-asadian/public-library/covers", "upload");
    const media = await db.media.create({
      data: {
        publicId: result.public_id,
        secureUrl: result.secure_url,
        resourceType: result.resource_type,
        type: "IMAGE",
        format: result.format || "jpg",
        bytes: result.bytes,
        width: result.width ?? null,
        height: result.height ?? null,
        altFa: parsed.data.title,
        altEn: parsed.data.title,
      },
    });
    coverMediaId = media.id;
  }
  if (pdf instanceof File && pdf.size > 0) {
    await validatePdf(pdf);
    if (!cloudinaryConfigured()) throw new Error("تنظیمات Cloudinary کامل نیست.");
    const result = await upload(pdf, "raw", "masoud-asadian/public-library/pdfs", "authenticated");
    const media = await db.media.create({
      data: {
        publicId: result.public_id,
        secureUrl: result.secure_url,
        resourceType: result.resource_type,
        type: "PDF",
        format: result.format || "pdf",
        bytes: result.bytes,
      },
    });
    pdfMediaId = media.id;
  }

  await db.libraryBook.update({
    where: { id: existing.id },
    data: {
      ...parsed.data,
      ownershipConfirmed: true,
      coverMediaId,
      pdfMediaId,
      status: "PENDING",
      rejectionReason: null,
      publishedAt: null,
    },
  });
  revalidatePath(`/${locale}/author/dashboard`);
  redirect(`/${locale}/author/dashboard?updated=1`);
}

export async function approveLibraryBook(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("شناسه نامعتبر است.");
  await db.libraryBook.update({
    where: { id },
    data: { status: "APPROVED", rejectionReason: null, publishedAt: new Date() },
  });
  revalidatePath("/");
  redirect("/admin/library");
}

export async function rejectLibraryBook(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const reason = String(formData.get("rejectionReason") ?? "").trim();
  if (!id || reason.length < 5) throw new Error("علت رد الزامی و حداقل ۵ کاراکتر است.");
  await db.libraryBook.update({
    where: { id },
    data: { status: "REJECTED", rejectionReason: reason, publishedAt: null },
  });
  revalidatePath("/");
  redirect("/admin/library");
}

export async function unpublishLibraryBook(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("شناسه نامعتبر است.");
  await db.libraryBook.update({
    where: { id },
    data: { status: "PENDING", publishedAt: null },
  });
  revalidatePath("/");
  redirect("/admin/library");
}

export async function deleteLibraryBook(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("شناسه نامعتبر است.");
  const book = await db.libraryBook.findUnique({
    where: { id },
    include: { coverMedia: true, pdfMedia: true },
  });
  if (!book) throw new Error("کتاب پیدا نشد.");
  await db.libraryBook.delete({ where: { id } });
  if (cloudinaryConfigured()) {
    await Promise.all([
      book.coverMedia
        ? cloudinary.uploader.destroy(book.coverMedia.publicId, { resource_type: "image" })
        : Promise.resolve(),
      cloudinary.api.delete_resources([book.pdfMedia.publicId], { resource_type: "raw", type: "authenticated" }),
    ]);
  }
  revalidatePath("/");
  redirect("/admin/library");
}

export async function updateLibraryBookAdmin(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const parsed = parseFields(formData);
  if (!id || !parsed.success) throw new Error("اطلاعات کتاب معتبر نیست.");
  await db.libraryBook.update({
    where: { id },
    data: {
      ...parsed.data,
      ownershipConfirmed: true,
    },
  });
  revalidatePath("/");
  redirect(`/admin/library/${id}`);
}
