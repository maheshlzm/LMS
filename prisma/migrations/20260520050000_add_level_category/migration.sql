-- Adds the LevelCategory enum, plus Level.category / Level.categoryLevelNumber, and the
-- per-category uniqueness rule that classifies levels into BASIC / MEDIUM / ADVANCED
-- tiers. The Neon production database was created with this shape ahead of time, so the
-- statements are idempotent and safe to re-apply on a fresh dev database.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'LevelCategory') THEN
    CREATE TYPE "LevelCategory" AS ENUM ('BASIC', 'MEDIUM', 'ADVANCED');
  END IF;
END$$;

ALTER TABLE "Level"
  ADD COLUMN IF NOT EXISTS "category" "LevelCategory" NOT NULL DEFAULT 'BASIC',
  ADD COLUMN IF NOT EXISTS "categoryLevelNumber" INTEGER NOT NULL DEFAULT 1;

CREATE UNIQUE INDEX IF NOT EXISTS "Level_languageId_category_categoryLevelNumber_key"
  ON "Level" ("languageId", "category", "categoryLevelNumber");
