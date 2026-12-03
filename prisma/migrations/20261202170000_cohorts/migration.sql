-- Cohorts (application windows) move from site.ts into the database, and each
-- application points at its cohort instead of storing the cohort name as text.

-- CreateTable
CREATE TABLE "cohorts" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "opens_at" TIMESTAMP(3) NOT NULL,
    "closes_at" TIMESTAMP(3) NOT NULL,
    "starts_on" TIMESTAMP(3),
    "tracks" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cohorts_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "cohorts_slug_key" ON "cohorts"("slug");
CREATE INDEX "cohorts_opens_at_closes_at_idx" ON "cohorts"("opens_at", "closes_at");

COMMENT ON TABLE cohorts IS 'This data is Unclassified @stig | V-222393.';

-- Sample cohort: the one site.ts described as open. Edit or replace it in /manage/cohorts.
INSERT INTO "cohorts" ("id", "slug", "name", "opens_at", "closes_at", "starts_on", "tracks", "updated_at") VALUES
  ('cohort_next', 'next-cohort', 'Next Cohort', '2026-12-01 00:00:00', '2027-02-01 00:00:00', NULL,
   ARRAY['Product Management', 'Product Design', 'Software Engineering', 'Platform Engineering'], CURRENT_TIMESTAMP);

-- Any application that names a cohort other than the sample gets a closed cohort of its own,
-- so no application is lost.
INSERT INTO "cohorts" ("id", "slug", "name", "opens_at", "closes_at", "tracks", "updated_at")
SELECT 'cohort_' || md5(a."cohort"), 'legacy-' || substr(md5(a."cohort"), 1, 12), a."cohort",
       MIN(a."created_at"), MAX(a."created_at"), ARRAY[]::TEXT[], CURRENT_TIMESTAMP
FROM "applications" a
WHERE a."cohort" <> 'Next Cohort'
GROUP BY a."cohort";

-- Link applications to cohorts, then drop the text column.
ALTER TABLE "applications" ADD COLUMN "cohort_id" TEXT;
UPDATE "applications" a SET "cohort_id" = c."id" FROM "cohorts" c WHERE c."name" = a."cohort";
ALTER TABLE "applications" ALTER COLUMN "cohort_id" SET NOT NULL;

DROP INDEX "applications_cohort_status_idx";
DROP INDEX "applications_user_id_cohort_key";
ALTER TABLE "applications" DROP COLUMN "cohort";

CREATE INDEX "applications_cohort_id_status_idx" ON "applications"("cohort_id", "status");
CREATE UNIQUE INDEX "applications_user_id_cohort_id_key" ON "applications"("user_id", "cohort_id");
ALTER TABLE "applications" ADD CONSTRAINT "applications_cohort_id_fkey" FOREIGN KEY ("cohort_id") REFERENCES "cohorts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
