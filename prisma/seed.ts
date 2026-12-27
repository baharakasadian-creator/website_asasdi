import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD;
  if (!email || !password) throw new Error("Set INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD in the environment for initial administrator setup.");
  if (password.length < 14) throw new Error("INITIAL_ADMIN_PASSWORD must be at least 14 characters.");

  const existing = await prisma.admin.findFirst();
  if (existing) {
    if (existing.email !== email) throw new Error("An administrator already exists. This setup script will not create or replace another account.");
    console.info("Initial administrator is already set up; no changes made.");
    return;
  }

  await prisma.$transaction(async (tx) => {
    const adminCount = await tx.admin.count();
    if (adminCount !== 0) throw new Error("An administrator already exists. This setup script will not create or replace another account.");
    await tx.admin.create({ data: { email, passwordHash: await bcrypt.hash(password, 12) } });
    await tx.websiteSetting.upsert({ where: { id: "main" }, create: { id: "main" }, update: {} });
  });
  console.info("Initial administrator created.");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Initial setup failed.");
  process.exitCode = 1;
}).finally(async () => prisma.$disconnect());
