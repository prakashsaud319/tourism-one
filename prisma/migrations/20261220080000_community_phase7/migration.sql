-- Phase 7: Community reporting, participation and verification
ALTER TABLE "CommunityReport" ADD COLUMN IF NOT EXISTS "category" TEXT;
CREATE TABLE IF NOT EXISTS "CommunityEvent" (
  "id" TEXT PRIMARY KEY,
  "submitterId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "name" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "locationLabel" TEXT NOT NULL,
  "district" TEXT NOT NULL,
  "province" TEXT NOT NULL,
  "latitude" DECIMAL(10,7) CHECK ("latitude" IS NULL OR "latitude" BETWEEN -90 AND 90),
  "longitude" DECIMAL(10,7) CHECK ("longitude" IS NULL OR "longitude" BETWEEN -180 AND 180),
  "startDate" TIMESTAMP(3) NOT NULL,
  "endDate" TIMESTAMP(3) NOT NULL CHECK ("endDate" >= "startDate"),
  "organizer" TEXT,
  "sourceNote" TEXT NOT NULL,
  "status" "SubmissionStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
  "reviewerNote" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "CommunityEvent_status_start_idx" ON "CommunityEvent"("status","startDate");
CREATE TABLE IF NOT EXISTS "InformationCorrection" (
  "id" TEXT PRIMARY KEY,
  "submitterId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "targetType" TEXT NOT NULL,
  "targetSlug" TEXT NOT NULL,
  "field" TEXT NOT NULL,
  "currentValue" TEXT,
  "correction" TEXT NOT NULL,
  "evidenceNote" TEXT,
  "status" "SubmissionStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
  "reviewerNote" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "InformationCorrection_status_idx" ON "InformationCorrection"("status","createdAt");
ALTER TABLE "CommunityEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "InformationCorrection" ENABLE ROW LEVEL SECURITY;
SELECT (SELECT count(*) FROM "CommunityReport") AS reports,
       (SELECT count(*) FROM "CommunityEvent") AS events,
       (SELECT count(*) FROM "InformationCorrection") AS corrections;
