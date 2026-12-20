-- Phase 9: accessibility assessments (three-state, human-verified)
CREATE TABLE IF NOT EXISTS "AccessibilityAssessment" (
  "id" TEXT PRIMARY KEY,
  "submitterId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "targetType" TEXT NOT NULL,
  "targetSlug" TEXT NOT NULL,
  "attribute" TEXT NOT NULL,
  "state" TEXT NOT NULL CHECK ("state" IN ('available','not-available')),
  "evidenceNote" TEXT NOT NULL,
  "status" "SubmissionStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
  "reviewerNote" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "AccessibilityAssessment_status_idx" ON "AccessibilityAssessment"("status","createdAt");
CREATE INDEX IF NOT EXISTS "AccessibilityAssessment_target_idx" ON "AccessibilityAssessment"("targetType","targetSlug");
ALTER TABLE "AccessibilityAssessment" ENABLE ROW LEVEL SECURITY;
SELECT (SELECT count(*) FROM "AccessibilityAssessment") AS assessments;
