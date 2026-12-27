"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { createAdminSession } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(200),
});

export async function loginAdmin(formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password: String(formData.get("password") ?? ""),
  });

  if (!parsed.success) redirect("/admin/login?error=1");

  const requestHeaders = await headers();
  const ip =
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    requestHeaders.get("x-real-ip") ||
    "unknown";

  const ipLimit = await checkRateLimit(`admin-login-ip:${ip}`, 10, 15 * 60 * 1000);
  const emailLimit = await checkRateLimit(
    `admin-login-email:${parsed.data.email}`,
    5,
    15 * 60 * 1000
  );

  if (!ipLimit.allowed || !emailLimit.allowed) {
    redirect("/admin/login?error=1");
  }

  const admin = await db.admin.findUnique({
    where: { email: parsed.data.email },
  });

  if (!admin) redirect("/admin/login?error=1");

  const valid = await bcrypt.compare(parsed.data.password, admin.passwordHash);
  if (!valid) redirect("/admin/login?error=1");

  await createAdminSession(admin.id);
  redirect("/admin");
}
