-- RedefineTables
-- SQLite cannot ALTER TABLE ADD COLUMN with a non-constant default (CURRENT_TIMESTAMP),
-- so rebuild "AiReply" while preserving existing rows and all existing indexes.
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_AiReply" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "triggerCommentId" INTEGER NOT NULL,
    "fingerprint" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "error" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "slug" TEXT NOT NULL DEFAULT '',
    "locale" TEXT NOT NULL DEFAULT 'zh',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_AiReply" (
    "id",
    "triggerCommentId",
    "fingerprint",
    "date",
    "status",
    "error",
    "createdAt",
    "updatedAt",
    "slug",
    "locale",
    "attempts",
    "nextAttemptAt"
)
SELECT
    "id",
    "triggerCommentId",
    "fingerprint",
    "date",
    "status",
    "error",
    "createdAt",
    "updatedAt",
    "slug",
    'zh',
    0,
    CURRENT_TIMESTAMP
FROM "AiReply";
DROP TABLE "AiReply";
ALTER TABLE "new_AiReply" RENAME TO "AiReply";
CREATE UNIQUE INDEX "AiReply_triggerCommentId_key" ON "AiReply"("triggerCommentId");
CREATE INDEX "AiReply_date_status_idx" ON "AiReply"("date", "status");
CREATE INDEX "AiReply_fingerprint_date_status_idx" ON "AiReply"("fingerprint", "date", "status");
CREATE INDEX "AiReply_slug_createdAt_idx" ON "AiReply"("slug", "createdAt");
CREATE INDEX "AiReply_status_nextAttemptAt_idx" ON "AiReply"("status", "nextAttemptAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
