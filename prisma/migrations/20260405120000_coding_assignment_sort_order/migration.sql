-- Drop old one-assignment-per-level constraint; allow multiple with sortOrder.
DROP INDEX IF EXISTS "CodingAssignment_levelId_key";

ALTER TABLE "CodingAssignment" ADD COLUMN IF NOT EXISTS "sortOrder" INTEGER NOT NULL DEFAULT 1;

UPDATE "CodingAssignment" SET "sortOrder" = 1 WHERE "sortOrder" IS NULL;

CREATE UNIQUE INDEX "CodingAssignment_levelId_sortOrder_key" ON "CodingAssignment"("levelId", "sortOrder");
