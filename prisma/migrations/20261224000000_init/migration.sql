-- CreateEnum
CREATE TYPE "ContentStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'SCHEDULED');

-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('IMAGE', 'PDF');

-- CreateTable
CREATE TABLE "Admin" (
    "id" TEXT NOT NULL,
    "singleton" BOOLEAN NOT NULL DEFAULT true,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Admin_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "adminId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Category" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nameFa" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Tag" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nameFa" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Tag_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Media" (
    "id" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "secureUrl" TEXT NOT NULL,
    "resourceType" TEXT NOT NULL,
    "type" "MediaType" NOT NULL,
    "format" TEXT NOT NULL,
    "bytes" INTEGER NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "altFa" TEXT NOT NULL DEFAULT '',
    "altEn" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Media_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Article" (
    "id" TEXT NOT NULL,
    "slugFa" TEXT,
    "titleFa" TEXT,
    "summaryFa" TEXT,
    "contentFa" TEXT,
    "seoTitleFa" TEXT,
    "seoDescriptionFa" TEXT,
    "statusFa" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAtFa" TIMESTAMP(3),
    "slugEn" TEXT,
    "titleEn" TEXT,
    "summaryEn" TEXT,
    "contentEn" TEXT,
    "seoTitleEn" TEXT,
    "seoDescriptionEn" TEXT,
    "statusEn" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAtEn" TIMESTAMP(3),
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "coverMediaId" TEXT,
    "categoryId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Article_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Book" (
    "id" TEXT NOT NULL,
    "slugFa" TEXT,
    "titleFa" TEXT,
    "descriptionFa" TEXT,
    "seoTitleFa" TEXT,
    "seoDescriptionFa" TEXT,
    "statusFa" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAtFa" TIMESTAMP(3),
    "slugEn" TEXT,
    "titleEn" TEXT,
    "descriptionEn" TEXT,
    "seoTitleEn" TEXT,
    "seoDescriptionEn" TEXT,
    "statusEn" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAtEn" TIMESTAMP(3),
    "publicationYear" INTEGER,
    "isbn" TEXT,
    "publisher" TEXT,
    "downloadEnabled" BOOLEAN NOT NULL DEFAULT false,
    "purchaseUrl" TEXT,
    "coverMediaId" TEXT,
    "pdfMediaId" TEXT,
    "categoryId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Book_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "ContactMessage" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "locale" TEXT NOT NULL,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ContactMessage_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "WebsiteSetting" (
    "id" TEXT NOT NULL DEFAULT 'main',
    "siteNameFa" TEXT NOT NULL DEFAULT 'مسعود. ا.ف',
    "siteNameEn" TEXT NOT NULL DEFAULT 'Masoud. A. F',
    "authorNameFa" TEXT NOT NULL DEFAULT 'مسعود. ا.ف',
    "authorNameEn" TEXT NOT NULL DEFAULT 'Masoud. A. F',
    "biographyFa" TEXT NOT NULL DEFAULT '',
    "biographyEn" TEXT NOT NULL DEFAULT '',
    "heroTitleFa" TEXT NOT NULL DEFAULT '',
    "heroTitleEn" TEXT NOT NULL DEFAULT '',
    "heroSubtitleFa" TEXT NOT NULL DEFAULT '',
    "heroSubtitleEn" TEXT NOT NULL DEFAULT '',
    "heroMediaId" TEXT,
    "profileMediaId" TEXT,
    "logoMediaId" TEXT,
    "contactEmail" TEXT,
    "socialLinks" JSONB NOT NULL DEFAULT '{}',
    "seoDescriptionFa" TEXT NOT NULL DEFAULT '',
    "seoDescriptionEn" TEXT NOT NULL DEFAULT '',
    "defaultLanguage" TEXT NOT NULL DEFAULT 'fa',
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WebsiteSetting_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "NewsletterSubscriber" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "locale" TEXT NOT NULL,
    "confirmedAt" TIMESTAMP(3),
    "unsubscribedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "NewsletterSubscriber_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "ActivityLog" (
    "id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT,
    "details" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ActivityLog_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "RateLimitEntry" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "resetAt" TIMESTAMP(3) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "RateLimitEntry_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "_ArticleToTag" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    CONSTRAINT "_ArticleToTag_AB_pkey" PRIMARY KEY ("A", "B")
);

CREATE UNIQUE INDEX "Admin_email_key" ON "Admin"("email");
CREATE UNIQUE INDEX "Admin_singleton_key" ON "Admin"("singleton");
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");
CREATE INDEX "Session_adminId_expiresAt_idx" ON "Session"("adminId", "expiresAt");
CREATE UNIQUE INDEX "Article_slugFa_key" ON "Article"("slugFa");
CREATE UNIQUE INDEX "Article_slugEn_key" ON "Article"("slugEn");
CREATE INDEX "Article_statusFa_publishedAtFa_idx" ON "Article"("statusFa", "publishedAtFa");
CREATE INDEX "Article_statusEn_publishedAtEn_idx" ON "Article"("statusEn", "publishedAtEn");
CREATE INDEX "Article_categoryId_idx" ON "Article"("categoryId");
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");
CREATE UNIQUE INDEX "Tag_slug_key" ON "Tag"("slug");
CREATE UNIQUE INDEX "Book_slugFa_key" ON "Book"("slugFa");
CREATE UNIQUE INDEX "Book_slugEn_key" ON "Book"("slugEn");
CREATE INDEX "Book_statusFa_publishedAtFa_idx" ON "Book"("statusFa", "publishedAtFa");
CREATE INDEX "Book_statusEn_publishedAtEn_idx" ON "Book"("statusEn", "publishedAtEn");
CREATE UNIQUE INDEX "Media_publicId_key" ON "Media"("publicId");
CREATE INDEX "Media_type_createdAt_idx" ON "Media"("type", "createdAt");
CREATE INDEX "ContactMessage_readAt_createdAt_idx" ON "ContactMessage"("readAt", "createdAt");
CREATE INDEX "ContactMessage_email_createdAt_idx" ON "ContactMessage"("email", "createdAt");
CREATE UNIQUE INDEX "NewsletterSubscriber_email_locale_key" ON "NewsletterSubscriber"("email", "locale");
CREATE INDEX "NewsletterSubscriber_unsubscribedAt_createdAt_idx" ON "NewsletterSubscriber"("unsubscribedAt", "createdAt");
CREATE INDEX "ActivityLog_createdAt_idx" ON "ActivityLog"("createdAt");
CREATE INDEX "ActivityLog_entity_entityId_idx" ON "ActivityLog"("entity", "entityId");
CREATE UNIQUE INDEX "RateLimitEntry_key_key" ON "RateLimitEntry"("key");
CREATE INDEX "RateLimitEntry_resetAt_idx" ON "RateLimitEntry"("resetAt");
CREATE INDEX "_ArticleToTag_B_index" ON "_ArticleToTag"("B");

ALTER TABLE "Session" ADD CONSTRAINT "Session_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "Admin"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Article" ADD CONSTRAINT "Article_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Article" ADD CONSTRAINT "Article_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Book" ADD CONSTRAINT "Book_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Book" ADD CONSTRAINT "Book_pdfMediaId_fkey" FOREIGN KEY ("pdfMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Book" ADD CONSTRAINT "Book_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "WebsiteSetting" ADD CONSTRAINT "WebsiteSetting_heroMediaId_fkey" FOREIGN KEY ("heroMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "WebsiteSetting" ADD CONSTRAINT "WebsiteSetting_profileMediaId_fkey" FOREIGN KEY ("profileMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "WebsiteSetting" ADD CONSTRAINT "WebsiteSetting_logoMediaId_fkey" FOREIGN KEY ("logoMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "_ArticleToTag" ADD CONSTRAINT "_ArticleToTag_A_fkey" FOREIGN KEY ("A") REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_ArticleToTag" ADD CONSTRAINT "_ArticleToTag_B_fkey" FOREIGN KEY ("B") REFERENCES "Tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

