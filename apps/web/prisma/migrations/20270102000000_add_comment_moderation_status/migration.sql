-- AlterTable
ALTER TABLE "Comment" ADD COLUMN "moderationStatus" TEXT NOT NULL DEFAULT 'pending';

-- Backfill: historical comments were already public before pre-publication moderation.
UPDATE "Comment" SET "moderationStatus" = 'approved';

-- CreateIndex
CREATE INDEX "Comment_slug_moderationStatus_idx" ON "Comment"("slug", "moderationStatus");
