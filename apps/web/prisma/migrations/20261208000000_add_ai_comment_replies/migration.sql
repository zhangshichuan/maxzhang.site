-- AlterTable
ALTER TABLE "Comment" ADD COLUMN "quoteStart" INTEGER;
ALTER TABLE "Comment" ADD COLUMN "quoteEnd" INTEGER;
ALTER TABLE "Comment" ADD COLUMN "quotePrefix" TEXT;
ALTER TABLE "Comment" ADD COLUMN "quoteSuffix" TEXT;
ALTER TABLE "Comment" ADD COLUMN "isAi" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "Comment_isAi_createdAt_idx" ON "Comment"("isAi", "createdAt");

-- CreateTable
CREATE TABLE "AiReply" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "triggerCommentId" INTEGER NOT NULL,
    "fingerprint" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "error" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "AiReply_triggerCommentId_key" ON "AiReply"("triggerCommentId");

-- CreateIndex
CREATE INDEX "AiReply_date_status_idx" ON "AiReply"("date", "status");

-- CreateIndex
CREATE INDEX "AiReply_fingerprint_date_status_idx" ON "AiReply"("fingerprint", "date", "status");

-- CreateTable
CREATE TABLE "AiReplyQuota" (
    "date" TEXT NOT NULL PRIMARY KEY,
    "used" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" DATETIME NOT NULL
);
