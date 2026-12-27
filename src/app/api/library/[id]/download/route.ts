import { db } from "@/lib/db";
import { cloudinary } from "@/lib/cloudinary";

type Props = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Props) {
  const { id } = await params;
  const book = await db.libraryBook.findFirst({
    where: { id, status: "APPROVED", publishedAt: { not: null } },
    include: { pdfMedia: true },
  });
  if (!book) return new Response("کتاب تأییدشده یا فایل یافت نشد.", { status: 404 });

  const expiresAt = Math.floor(Date.now() / 1000) + 10 * 60;
  const url = cloudinary.url(book.pdfMedia.publicId, {
    resource_type: "raw",
    type: "authenticated",
    sign_url: true,
    secure: true,
    format: "pdf",
    expires_at: expiresAt,
  });
  if (!url || !url.startsWith("https://")) {
    return new Response("فایل در دسترس نیست.", { status: 502 });
  }
  const remote = await fetch(url, { cache: "no-store" });
  if (!remote.ok || !remote.body) return new Response("دریافت فایل ناموفق بود.", { status: 502 });
  return new Response(remote.body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="library-book-${book.id}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
