"use server";

import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  createAuthorSession,
  destroyAuthorSession,
  hashResetToken,
  requireAuthor,
} from "@/lib/author-auth";

const registerSchema = z.object({
  firstName: z.string().trim().min(2).max(60),
  lastName: z.string().trim().min(2).max(60),
  email: z.string().trim().email().max(254),
  password: z.string().min(10).max(200),
  confirmPassword: z.string().min(10).max(200),
});

export async function registerAuthor(formData: FormData) {
  const locale = formData.get("locale") === "en" ? "en" : "fa";
  const parsed = registerSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });
  if (!parsed.success || parsed.data.password !== parsed.data.confirmPassword) {
    redirect(`/${locale}/author/register?error=invalid`);
  }

  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    requestHeaders.get("x-real-ip") || "unknown";
  const ipLimit = await checkRateLimit(`author-register-ip:${ip}`, 5, 15 * 60 * 1000);
  const emailLimit = await checkRateLimit(
    `author-register-email:${parsed.data.email}`,
    3,
    60 * 60 * 1000,
  );
  if (!ipLimit.allowed || !emailLimit.allowed) {
    redirect(`/${locale}/author/register?error=limited`);
  }

  const existing = await db.authorUser.findUnique({ where: { email: parsed.data.email } });
  if (existing) redirect(`/${locale}/author/register?error=exists`);

  const author = await db.authorUser.create({
    data: {
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      email: parsed.data.email,
      passwordHash: await bcrypt.hash(parsed.data.password, 12),
    },
  });
  await createAuthorSession(author.id);
  redirect(`/${locale}/author/dashboard`);
}

export async function loginAuthor(formData: FormData) {
  const locale = formData.get("locale") === "en" ? "en" : "fa";
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!z.string().email().safeParse(email).success || password.length < 1) {
    redirect(`/${locale}/author/login?error=1`);
  }
  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    requestHeaders.get("x-real-ip") || "unknown";
  const ipLimit = await checkRateLimit(`author-login-ip:${ip}`, 10, 15 * 60 * 1000);
  const emailLimit = await checkRateLimit(`author-login-email:${email}`, 5, 15 * 60 * 1000);
  if (!ipLimit.allowed || !emailLimit.allowed) {
    redirect(`/${locale}/author/login?error=1`);
  }
  const author = await db.authorUser.findUnique({ where: { email } });
  if (!author || !(await bcrypt.compare(password, author.passwordHash))) {
    redirect(`/${locale}/author/login?error=1`);
  }
  await createAuthorSession(author.id);
  redirect(`/${locale}/author/dashboard`);
}

export async function logoutAuthor(formData: FormData) {
  await destroyAuthorSession();
  const locale = formData.get("locale") === "en" ? "en" : "fa";
  redirect(`/${locale}/author/login`);
}

export async function updateAuthorProfile(formData: FormData) {
  const locale = formData.get("locale") === "en" ? "en" : "fa";
  const author = await requireAuthor(locale);
  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const parsed = z.object({
    firstName: z.string().trim().min(2).max(60),
    lastName: z.string().trim().min(2).max(60),
  }).safeParse({ firstName, lastName });
  if (!parsed.success) redirect(`/${locale}/author/dashboard?error=profile`);
  await db.authorUser.update({ where: { id: author.id }, data: parsed.data });
  redirect(`/${locale}/author/dashboard?updated=1`);
}

export async function requestAuthorPasswordReset(formData: FormData) {
  const locale = formData.get("locale") === "en" ? "en" : "fa";
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!z.string().email().safeParse(email).success) {
    redirect(`/${locale}/author/forgot-password?sent=1`);
  }
  const author = await db.authorUser.findUnique({ where: { email } });
  if (author) {
    const token = randomBytes(32).toString("base64url");
    await db.authorUser.update({
      where: { id: author.id },
      data: {
        resetTokenHash: hashResetToken(token),
        resetTokenExpiresAt: new Date(Date.now() + 30 * 60 * 1000),
      },
    });
    if (process.env.NODE_ENV !== "production") {
      redirect(`/${locale}/author/reset-password?token=${encodeURIComponent(token)}&sent=1`);
    }
  }
  redirect(`/${locale}/author/forgot-password?sent=1`);
}

export async function resetAuthorPassword(formData: FormData) {
  const locale = formData.get("locale") === "en" ? "en" : "fa";
  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  if (!token || password.length < 10 || password !== confirmPassword) {
    redirect(`/${locale}/author/reset-password?token=${encodeURIComponent(token)}&error=1`);
  }
  const author = await db.authorUser.findFirst({
    where: {
      resetTokenHash: hashResetToken(token),
      resetTokenExpiresAt: { gt: new Date() },
    },
  });
  if (!author) redirect(`/${locale}/author/reset-password?error=expired`);
  await db.authorUser.update({
    where: { id: author.id },
    data: {
      passwordHash: await bcrypt.hash(password, 12),
      resetTokenHash: null,
      resetTokenExpiresAt: null,
    },
  });
  await db.authorSession.deleteMany({ where: { authorId: author.id } });
  redirect(`/${locale}/author/login?reset=1`);
}
