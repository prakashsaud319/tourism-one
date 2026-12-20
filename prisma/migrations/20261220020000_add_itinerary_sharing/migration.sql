ALTER TABLE "TravelPlan" ADD COLUMN "shareToken" TEXT;
ALTER TABLE "TravelPlan" ADD COLUMN "isPublic" BOOLEAN NOT NULL DEFAULT false;
CREATE UNIQUE INDEX "TravelPlan_shareToken_key" ON "TravelPlan"("shareToken");
