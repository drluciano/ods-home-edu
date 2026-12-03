-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('SUBMITTED', 'IN_REVIEW', 'INTERVIEW', 'SELECTED', 'NOT_SELECTED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "RecordEventType" AS ENUM ('SUBMITTED', 'STATUS_CHANGED', 'NOTE_ADDED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "ProblemStatus" AS ENUM ('SUBMITTED', 'IN_REVIEW', 'SCOPING', 'SELECTED', 'DECLINED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "ProductCategory" AS ENUM ('SOFTWARE', 'PLATFORM', 'DATA');

-- CreateEnum
CREATE TYPE "ProductStatus" AS ENUM ('PRODUCTION', 'PILOT', 'IN_DEVELOPMENT');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "edipi" TEXT;

-- CreateTable
CREATE TABLE "roles" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_roles" (
    "user_id" TEXT NOT NULL,
    "role_id" TEXT NOT NULL,
    "granted_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_roles_pkey" PRIMARY KEY ("user_id","role_id")
);

-- CreateTable
CREATE TABLE "applications" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "cohort" TEXT NOT NULL,
    "full_name" TEXT NOT NULL,
    "rank" TEXT NOT NULL,
    "mos" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "track" TEXT NOT NULL,
    "experience" TEXT NOT NULL,
    "links" TEXT,
    "statement" TEXT NOT NULL,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'SUBMITTED',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_events" (
    "id" TEXT NOT NULL,
    "application_id" TEXT NOT NULL,
    "actor_id" TEXT NOT NULL,
    "type" "RecordEventType" NOT NULL,
    "from_status" "ApplicationStatus",
    "to_status" "ApplicationStatus",
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "application_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "problems" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "submitter_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "directorate" TEXT NOT NULL,
    "duty_position" TEXT NOT NULL,
    "is_primary_poc" BOOLEAN NOT NULL,
    "poc_name" TEXT,
    "poc_email" TEXT,
    "description" TEXT NOT NULL,
    "affected" TEXT NOT NULL,
    "frequency" TEXT NOT NULL,
    "impact" TEXT NOT NULL,
    "workaround" TEXT NOT NULL,
    "systems" TEXT,
    "commercial" TEXT,
    "comments" TEXT,
    "status" "ProblemStatus" NOT NULL DEFAULT 'SUBMITTED',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "problems_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "problem_events" (
    "id" TEXT NOT NULL,
    "problem_id" TEXT NOT NULL,
    "actor_id" TEXT NOT NULL,
    "type" "RecordEventType" NOT NULL,
    "from_status" "ProblemStatus",
    "to_status" "ProblemStatus",
    "note" TEXT,
    "submitter_note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "problem_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "ProductCategory" NOT NULL,
    "status" "ProductStatus" NOT NULL,
    "summary" TEXT NOT NULL,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

-- CreateIndex
CREATE UNIQUE INDEX "applications_reference_key" ON "applications"("reference");

-- CreateIndex
CREATE INDEX "applications_cohort_status_idx" ON "applications"("cohort", "status");

-- CreateIndex
CREATE UNIQUE INDEX "applications_user_id_cohort_key" ON "applications"("user_id", "cohort");

-- CreateIndex
CREATE INDEX "application_events_application_id_created_at_idx" ON "application_events"("application_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "problems_reference_key" ON "problems"("reference");

-- CreateIndex
CREATE INDEX "problems_status_idx" ON "problems"("status");

-- CreateIndex
CREATE INDEX "problems_submitter_id_idx" ON "problems"("submitter_id");

-- CreateIndex
CREATE INDEX "problem_events_problem_id_created_at_idx" ON "problem_events"("problem_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "products_slug_key" ON "products"("slug");

-- CreateIndex
CREATE INDEX "products_published_sort_order_idx" ON "products"("published", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "users_edipi_key" ON "users"("edipi");

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_granted_by_id_fkey" FOREIGN KEY ("granted_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "applications" ADD CONSTRAINT "applications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_events" ADD CONSTRAINT "application_events_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_events" ADD CONSTRAINT "application_events_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "problems" ADD CONSTRAINT "problems_submitter_id_fkey" FOREIGN KEY ("submitter_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "problem_events" ADD CONSTRAINT "problem_events_problem_id_fkey" FOREIGN KEY ("problem_id") REFERENCES "problems"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "problem_events" ADD CONSTRAINT "problem_events_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Data markings, matching the existing tables. Applications and problems hold PII:
-- confirm the correct marking (for example CUI//PRVCY) with the security officer.
COMMENT ON TABLE roles              IS 'This data is Unclassified @stig | V-222393.';
COMMENT ON TABLE user_roles         IS 'This data is Unclassified @stig | V-222393.';
COMMENT ON TABLE applications       IS 'This data is Unclassified @stig | V-222393.';
COMMENT ON TABLE application_events IS 'This data is Unclassified @stig | V-222393.';
COMMENT ON TABLE problems           IS 'This data is Unclassified @stig | V-222393.';
COMMENT ON TABLE problem_events     IS 'This data is Unclassified @stig | V-222393.';
COMMENT ON TABLE products           IS 'This data is Unclassified @stig | V-222393.';

-- Starting roles. Permissions for each are mapped in src/access/permissions.ts.
INSERT INTO "roles" ("id", "name", "label", "description") VALUES
  ('role_admin',              'admin',              'Admin',              'Every permission, including granting roles.'),
  ('role_problem_manager',    'problem-manager',    'Problem manager',    'Reviews, scopes, and selects submitted problems.'),
  ('role_application_review', 'application-reviewer','Application reviewer','Reviews cohort applications and moves them through selection.'),
  ('role_interviewer',        'interviewer',        'Applicant interviewer','Reads applications in full and adds interview notes.'),
  ('role_portfolio_manager',  'portfolio-manager',  'Portfolio manager',  'Adds, edits, and removes products in the portfolio.'),
  ('role_leadership',         'leadership',         'Leadership',         'Read-only view of problems and applications.');

-- First product in the portfolio.
INSERT INTO "products" ("id", "slug", "name", "category", "status", "summary", "tags", "sort_order", "published", "updated_at") VALUES
  ('prod_primus', 'primus', 'Primus', 'PLATFORM', 'PRODUCTION',
   'A STIG-aligned Next.js starter application with authentication, auditing, and containerized deployment, approved through CDSO to get new apps from idea to accredited environment fast.',
   ARRAY['Next.js', 'NextAuth', 'PostgreSQL', 'Docker'], 0, true, CURRENT_TIMESTAMP);
