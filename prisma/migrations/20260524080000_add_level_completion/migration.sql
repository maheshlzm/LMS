-- Stores a per-student, per-level snapshot of clear percentage and "cleared"
-- status so the dashboard can show category (BASIC / MEDIUM / ADVANCED) and
-- overall percentages after a level is finished. Statements are idempotent so
-- they're safe to re-apply on environments that already contain the table.

CREATE TABLE IF NOT EXISTS "LevelCompletion" (
  "id"                  TEXT NOT NULL,
  "userId"              TEXT NOT NULL,
  "levelId"             TEXT NOT NULL,
  "percent"             INTEGER NOT NULL DEFAULT 0,
  "cleared"             BOOLEAN NOT NULL DEFAULT false,
  "lessonsPercent"      INTEGER NOT NULL DEFAULT 0,
  "quizBestScore"       INTEGER NOT NULL DEFAULT 0,
  "assignmentsPercent"  INTEGER NOT NULL DEFAULT 0,
  "clearedAt"           TIMESTAMP(3),
  "updatedAt"           TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "LevelCompletion_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "LevelCompletion_userId_levelId_key"
  ON "LevelCompletion" ("userId", "levelId");

CREATE INDEX IF NOT EXISTS "LevelCompletion_userId_idx"
  ON "LevelCompletion" ("userId");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'LevelCompletion_userId_fkey'
  ) THEN
    ALTER TABLE "LevelCompletion"
      ADD CONSTRAINT "LevelCompletion_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'LevelCompletion_levelId_fkey'
  ) THEN
    ALTER TABLE "LevelCompletion"
      ADD CONSTRAINT "LevelCompletion_levelId_fkey"
      FOREIGN KEY ("levelId") REFERENCES "Level"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END$$;
