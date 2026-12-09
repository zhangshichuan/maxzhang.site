-- AlterTable
ALTER TABLE "AiReply" ADD COLUMN "slug" TEXT NOT NULL DEFAULT '';

-- Backfill article slug from the trigger comment
UPDATE "AiReply"
SET "slug" = (
    SELECT "Comment"."slug"
    FROM "Comment"
    WHERE "Comment"."id" = "AiReply"."triggerCommentId"
)
WHERE "slug" = '';

-- CreateIndex
CREATE INDEX "AiReply_slug_createdAt_idx" ON "AiReply"("slug", "createdAt");

-- CreateIndex
CREATE INDEX "CommentLog_fingerprint_createdAt_idx" ON "CommentLog"("fingerprint", "createdAt");
