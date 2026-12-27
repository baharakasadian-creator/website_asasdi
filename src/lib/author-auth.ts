import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

const COOKIE_NAME = "masoud_author_session";
const SESSION_DAYS = 7;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createAuthorSession(authorId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.authorSession.create({
    data: { authorId, tokenHash: hashToken(token), expiresAt },
  });
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function getAuthor() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await db.authorSession.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { author: true },
  });
  if (!session || session.expiresAt <= new Date()) {
    if (session) await db.authorSession.delete({ where: { id: session.id } });
    cookieStore.delete(COOKIE_NAME);
    return null;
  }
  return session.author;
}

export async function requireAuthor(locale: "fa" | "en" = "fa") {
  const author = await getAuthor();
  if (!author) redirect(`/${locale}/author/login`);
  return author;
}

export async function destroyAuthorSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (token) {
    await db.authorSession.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  cookieStore.delete(COOKIE_NAME);
}

export function hashResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
