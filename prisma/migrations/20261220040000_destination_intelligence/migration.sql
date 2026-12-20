-- Phase 3: Tourism Destination Intelligence Engine
DO $$ BEGIN CREATE TYPE "DestinationWorkflowStatus" AS ENUM ('DRAFT','PENDING_REVIEW','UNDER_REVIEW','VERIFIED','REJECTED','NEEDS_UPDATE','ARCHIVED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "SourceType" AS ENUM ('OFFICIAL_AUTHORITY','GOVERNMENT_DATASET','LOCAL_BUSINESS','COMMUNITY','FIELD_OBSERVATION','EXTERNAL_DATASET'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "ReviewStatus" AS ENUM ('PENDING','APPROVED','REJECTED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "SubmissionStatus" AS ENUM ('DRAFT','PENDING_REVIEW','UNDER_REVIEW','APPROVED','REJECTED','NEEDS_UPDATE'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "sourceType" "SourceType" NOT NULL DEFAULT 'EXTERNAL_DATASET';
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "sourceUrl" TEXT;
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "alternativeNames" TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "tourismTypes" TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "ward" TEXT;
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "elevationM" INTEGER;
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "significance" TEXT;
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "recommendedDuration" TEXT;
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "transportInfo" TEXT;
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "accommodationInfo" TEXT;
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "foodInfo" TEXT;
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "emergencyInfo" TEXT;
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "accessibilityInfo" TEXT;
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "confidenceLevel" TEXT NOT NULL DEFAULT 'NEEDS_CONFIRMATION';
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "workflowStatus" "DestinationWorkflowStatus" NOT NULL DEFAULT 'PENDING_REVIEW';
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "verifiedById" TEXT;
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "reviewDueAt" TIMESTAMP(3);
ALTER TABLE "DestinationImage" ADD COLUMN IF NOT EXISTS "caption" TEXT;
ALTER TABLE "SavedDestination" ADD COLUMN IF NOT EXISTS "collection" TEXT NOT NULL DEFAULT 'Saved places';
CREATE TABLE IF NOT EXISTS "DestinationReview" (
  "id" TEXT PRIMARY KEY,
  "destinationId" TEXT NOT NULL REFERENCES "Destination"("id") ON DELETE CASCADE,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "rating" INTEGER NOT NULL CHECK ("rating" BETWEEN 1 AND 5),
  "title" TEXT,
  "body" TEXT NOT NULL,
  "status" "ReviewStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE ("destinationId","userId")
);
CREATE INDEX IF NOT EXISTS "DestinationReview_destination_status_idx" ON "DestinationReview"("destinationId","status","createdAt");
CREATE TABLE IF NOT EXISTS "DestinationSubmission" (
  "id" TEXT PRIMARY KEY,
  "submitterId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "destinationId" TEXT REFERENCES "Destination"("id"),
  "name" TEXT NOT NULL,
  "summary" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "district" TEXT NOT NULL,
  "province" TEXT NOT NULL,
  "municipality" TEXT,
  "category" TEXT NOT NULL,
  "tourismTypes" TEXT[] NOT NULL DEFAULT '{}',
  "latitude" DECIMAL(10,7) NOT NULL CHECK ("latitude" BETWEEN -90 AND 90),
  "longitude" DECIMAL(10,7) NOT NULL CHECK ("longitude" BETWEEN -180 AND 180),
  "sourceNote" TEXT NOT NULL,
  "imageUrl" TEXT,
  "status" "SubmissionStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
  "reviewerNote" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "DestinationSubmission_status_idx" ON "DestinationSubmission"("status","createdAt");
CREATE INDEX IF NOT EXISTS "DestinationSubmission_submitter_idx" ON "DestinationSubmission"("submitterId","createdAt");
ALTER TABLE "DestinationReview" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DestinationSubmission" ENABLE ROW LEVEL SECURITY;
-- Tourism types derived from the existing category for the seeded catalogue.
UPDATE "Destination" d SET "tourismTypes" = CASE c."name"
  WHEN 'National Park' THEN ARRAY['Natural tourism','Wildlife tourism','Ecotourism']
  WHEN 'Wildlife Reserve' THEN ARRAY['Natural tourism','Wildlife tourism','Ecotourism']
  WHEN 'Conservation Area' THEN ARRAY['Natural tourism','Ecotourism']
  WHEN 'Lake' THEN ARRAY['Natural tourism','Recreational tourism']
  WHEN 'Mountain' THEN ARRAY['Natural tourism','Adventure tourism']
  WHEN 'Heritage' THEN ARRAY['Cultural tourism','Historical tourism']
  WHEN 'Temple' THEN ARRAY['Religious tourism','Cultural tourism']
  WHEN 'Sacred Landscape' THEN ARRAY['Religious tourism','Natural tourism']
  WHEN 'Town' THEN ARRAY['Rural tourism','Community-based tourism','Cultural tourism']
  WHEN 'City & Lake' THEN ARRAY['Recreational tourism','Cultural tourism']
  WHEN 'River' THEN ARRAY['Natural tourism','Adventure tourism']
  ELSE ARRAY['Other destinations'] END
FROM "DestinationCategory" c WHERE c."id" = d."categoryId" AND cardinality(d."tourismTypes") = 0;
SELECT (SELECT count(*) FROM "Destination") AS destinations,
       (SELECT count(*) FROM "Destination" WHERE cardinality("tourismTypes") > 0) AS with_tourism_types,
       (SELECT count(*) FROM "DestinationReview") AS reviews,
       (SELECT count(*) FROM "DestinationSubmission") AS submissions;
