-- Phase 5: AI Travel Assistant usage logging (no message content stored)
CREATE TABLE IF NOT EXISTS "AIUsageLog" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT,
  "endpoint" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "model" TEXT,
  "inputChars" INTEGER NOT NULL DEFAULT 0,
  "outputChars" INTEGER NOT NULL DEFAULT 0,
  "success" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "AIUsageLog_endpoint_idx" ON "AIUsageLog"("endpoint","createdAt");
ALTER TABLE "AIUsageLog" ENABLE ROW LEVEL SECURITY;
SELECT (SELECT count(*) FROM "AIUsageLog") AS ai_usage_logs,
       (SELECT count(*) FROM "TravelPlan") AS travel_plans;
