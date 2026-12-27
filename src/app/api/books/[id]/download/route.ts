import { db } from "@/lib/db";

type Props = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: Props) {
  const { id } = await params;
  const now = new Date();

  const book = await db.book.findFirst({
    where: {
      id,
      downloadEnabled: true,
      pdfMediaId: { not: null },
      OR: [
        {
          statusFa: "PUBLISHED",
          OR: [
            { publishedAtFa: null },
            { publishedAtFa: { lte: now } },
          ],
        },
        {
          statusEn: "PUBLISHED",
          OR: [
            { publishedAtEn: null },
            { publishedAtEn: { lte: now } },
          ],
        },
      ],
    },
    include: { pdfMedia: true },
  });

  if (!book?.pdfMedia?.secureUrl) {
    return new Response("کتاب یا فایل دانلودی پیدا نشد.", {
      status: 404,
    });
  }

  const fileUrl = new URL(book.pdfMedia.secureUrl);

  if (
    fileUrl.protocol !== "https:" ||
    !fileUrl.hostname.endsWith(".cloudinary.com")
  ) {
    return new Response("آدرس فایل معتبر نیست.", { status: 502 });
  }

  const remoteFile = await fetch(fileUrl, { cache: "no-store" });

  if (!remoteFile.ok || !remoteFile.body) {
    return new Response("دریافت فایل از سرویس ذخیره‌سازی ناموفق بود.", {
      status: 502,
    });
  }

  return new Response(remoteFile.body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="book-${book.id}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
