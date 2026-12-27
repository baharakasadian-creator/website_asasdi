
"use server";

import { Readable } from "node:stream";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { cloudinary, cloudinaryConfigured } from "@/lib/cloudinary";

export async function uploadProfileImage(formData: FormData) {
  await requireAdmin();

  const file = formData.get("profileImage");

  if (!(file instanceof File) || file.size === 0) {
    throw new Error("لطفاً تصویر نویسنده را انتخاب کنید.");
  }

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("فرمت تصویر باید JPG، PNG یا WebP باشد.");
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("حجم تصویر نباید بیشتر از ۱۰ مگابایت باشد.");
  }

  if (!cloudinaryConfigured()) {
    throw new Error("تنظیمات Cloudinary کامل نیست.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const result = await new Promise<any>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "masoud-asadian/profile",
        resource_type: "image",
        unique_filename: true,
      },
      (error, uploaded) => {
        if (error || !uploaded) {
          reject(error ?? new Error("بارگذاری تصویر ناموفق بود."));
        } else {
          resolve(uploaded);
        }
      },
    );

    Readable.from(buffer).pipe(stream);
  });

  await db.$transaction(async (tx) => {
    const media = await tx.media.create({
      data: {
        publicId: result.public_id,
        secureUrl: result.secure_url,
        resourceType: result.resource_type,
        type: "IMAGE",
        format: result.format || "jpg",
        bytes: result.bytes,
        width: result.width ?? null,
        height: result.height ?? null,
        altFa: "تصویر نویسنده",
        altEn: "Author profile image",
      },
    });

    await tx.websiteSetting.upsert({
      where: { id: "main" },
      create: {
        id: "main",
        profileMediaId: media.id,
      },
      update: {
        profileMediaId: media.id,
      },
    });
  });

  revalidatePath("/fa/about");
  revalidatePath("/en/about");
  revalidatePath("/admin/settings");
}
