import { createHash } from "node:crypto";
import { db } from "@/lib/db";

export async function checkRateLimit(key: string, limit: number, windowMs: number) {
  const now = new Date();
  const hashedKey = createHash("sha256").update(key).digest("hex");
  const resetAt = new Date(now.getTime() + windowMs);
  return db.$transaction(async (tx) => {
    await tx.rateLimitEntry.deleteMany({ where: { resetAt: { lte: now } } });
    const existing = await tx.rateLimitEntry.findUnique({ where: { key: hashedKey } });
    if (!existing || existing.resetAt <= now) {
      await tx.rateLimitEntry.upsert({
        where: { key: hashedKey },
        create: { key: hashedKey, count: 1, resetAt },
        update: { count: 1, resetAt },
      });
      return { allowed: true, retryAfter: 0 };
    }
    if (existing.count >= limit) return { allowed: false, retryAfter: Math.ceil((existing.resetAt.getTime() - now.getTime()) / 1000) };
    await tx.rateLimitEntry.update({ where: { key: hashedKey }, data: { count: { increment: 1 } } });
    return { allowed: true, retryAfter: 0 };
  });
}
