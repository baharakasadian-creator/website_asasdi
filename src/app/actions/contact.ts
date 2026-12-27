"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().min(2).max(180),
  message: z.string().trim().min(10).max(5000),
  locale: z.enum(["fa", "en"]),
});

export async function submitContactMessage(formData: FormData): Promise<void> {
  // Honeypot: درخواست‌های رباتی بدون ذخیره پیام رد می‌شوند.
  if (String(formData.get("website") ?? "").trim()) {
    return;
  }

  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
    locale: formData.get("locale"),
  });

  if (!parsed.success) {
    throw new Error("Please check your information and try again.");
  }

  const data = parsed.data;
  const requestHeaders = await headers();

  const ip =
    requestHeaders.get("x-real-ip") ||
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";

  const email = data.email.toLowerCase();
  const windowMs = 15 * 60 * 1000;

  const ipLimit = await checkRateLimit(`contact-ip:${ip}`, 5, windowMs);

  if (!ipLimit.allowed) {
    throw new Error("Too many messages. Please try again later.");
  }

  const emailLimit = await checkRateLimit(
    `contact-email:${email}`,
    3,
    windowMs
  );

  if (!emailLimit.allowed) {
    throw new Error("Too many messages from this email. Please try again later.");
  }

  try {
    await db.contactMessage.create({
      data: {
        name: data.name,
        email,
        subject: data.subject,
        message: data.message,
        locale: data.locale,
      },
    });
  } catch {
    throw new Error("Unable to send your message. Please try again later.");
  }
}
