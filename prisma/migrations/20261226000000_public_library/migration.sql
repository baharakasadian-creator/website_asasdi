CREATE TYPE "LibrarySubmissionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

CREATE TABLE "AuthorUser" (
    "id" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "emailVerifiedAt" TIMESTAMP(3),
    "resetTokenHash" TEXT,
    "resetTokenExpiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AuthorUser_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AuthorSession" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuthorSession_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "LibraryBook" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "authorName" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "categoryId" TEXT,
    "publicationYear" INTEGER,
    "publisher" TEXT,
    "isbn" TEXT,
    "contactEmail" TEXT NOT NULL,
    "contactPhone" TEXT,
    "ownershipConfirmed" BOOLEAN NOT NULL DEFAULT false,
    "status" "LibrarySubmissionStatus" NOT NULL DEFAULT 'PENDING',
    "rejectionReason" TEXT,
    "publishedAt" TIMESTAMP(3),
    "coverMediaId" TEXT,
    "pdfMediaId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "LibraryBook_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "AuthorUser_email_key" ON "AuthorUser"("email");
CREATE INDEX "AuthorUser_resetTokenHash_idx" ON "AuthorUser"("resetTokenHash");
CREATE UNIQUE INDEX "AuthorSession_tokenHash_key" ON "AuthorSession"("tokenHash");
CREATE INDEX "AuthorSession_authorId_expiresAt_idx" ON "AuthorSession"("authorId", "expiresAt");
CREATE INDEX "LibraryBook_status_publishedAt_idx" ON "LibraryBook"("status", "publishedAt");
CREATE INDEX "LibraryBook_authorId_status_idx" ON "LibraryBook"("authorId", "status");
CREATE INDEX "LibraryBook_language_categoryId_idx" ON "LibraryBook"("language", "categoryId");

ALTER TABLE "AuthorSession" ADD CONSTRAINT "AuthorSession_authorId_fkey"
FOREIGN KEY ("authorId") REFERENCES "AuthorUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LibraryBook" ADD CONSTRAINT "LibraryBook_categoryId_fkey"
FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "LibraryBook" ADD CONSTRAINT "LibraryBook_coverMediaId_fkey"
FOREIGN KEY ("coverMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "LibraryBook" ADD CONSTRAINT "LibraryBook_pdfMediaId_fkey"
FOREIGN KEY ("pdfMediaId") REFERENCES "Media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "LibraryBook" ADD CONSTRAINT "LibraryBook_authorId_fkey"
FOREIGN KEY ("authorId") REFERENCES "AuthorUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
