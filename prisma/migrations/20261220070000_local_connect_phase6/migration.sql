-- Phase 6: Local Connect business ecosystem
DO $$ BEGIN CREATE TYPE "BusinessWorkflowStatus" AS ENUM ('DRAFT','PENDING_REVIEW','UNDER_REVIEW','APPROVED','REJECTED','SUSPENDED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
ALTER TYPE "EnquiryStatus" ADD VALUE IF NOT EXISTS 'VIEWED';
ALTER TYPE "EnquiryStatus" ADD VALUE IF NOT EXISTS 'RESOLVED';
ALTER TABLE "Business" ADD COLUMN IF NOT EXISTS "municipality" TEXT;
ALTER TABLE "Business" ADD COLUMN IF NOT EXISTS "ward" TEXT;
ALTER TABLE "Business" ADD COLUMN IF NOT EXISTS "ownerContactName" TEXT;
ALTER TABLE "Business" ADD COLUMN IF NOT EXISTS "operatingHours" TEXT;
ALTER TABLE "Business" ADD COLUMN IF NOT EXISTS "workflowStatus" "BusinessWorkflowStatus" NOT NULL DEFAULT 'PENDING_REVIEW';
CREATE INDEX IF NOT EXISTS "Business_location_gist" ON "Business" USING GIST ("location");
CREATE TABLE IF NOT EXISTS "BusinessReview" (
  "id" TEXT PRIMARY KEY,
  "businessId" TEXT NOT NULL REFERENCES "Business"("id") ON DELETE CASCADE,
  "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
  "rating" INTEGER NOT NULL CHECK ("rating" BETWEEN 1 AND 5),
  "body" TEXT NOT NULL,
  "status" "ReviewStatus" NOT NULL DEFAULT 'PENDING',
  "reported" BOOLEAN NOT NULL DEFAULT FALSE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE ("businessId","userId")
);
CREATE INDEX IF NOT EXISTS "BusinessReview_business_status_idx" ON "BusinessReview"("businessId","status","createdAt");
ALTER TABLE "BusinessReview" ENABLE ROW LEVEL SECURITY;
INSERT INTO "BusinessCategory" ("id","name","slug","createdAt","updatedAt") VALUES
  ('bcat-hotels', 'Hotels', 'hotels', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-resorts', 'Resorts', 'resorts', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-homestays', 'Homestays', 'homestays', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-guest-houses', 'Guest houses', 'guest-houses', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-hostels', 'Hostels', 'hostels', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-campsites', 'Campsites', 'campsites', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-eco-lodges', 'Eco-lodges', 'eco-lodges', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-restaurants', 'Restaurants', 'restaurants', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-cafes', 'Cafes', 'cafes', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-local-food-providers', 'Local food providers', 'local-food-providers', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-traditional-cuisine', 'Traditional cuisine', 'traditional-cuisine', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-bakeries', 'Bakeries', 'bakeries', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-travel-agencies', 'Travel agencies', 'travel-agencies', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-local-transport-providers', 'Local transport providers', 'local-transport-providers', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-vehicle-rental', 'Vehicle rental', 'vehicle-rental', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-tourist-transport', 'Tourist transport', 'tourist-transport', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-trekking-transport-services', 'Trekking transport services', 'trekking-transport-services', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-local-tour-guides', 'Local tour guides', 'local-tour-guides', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-trekking-guides', 'Trekking guides', 'trekking-guides', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-cultural-experiences', 'Cultural experiences', 'cultural-experiences', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-adventure-activity-providers', 'Adventure activity providers', 'adventure-activity-providers', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-community-tourism-operators', 'Community tourism operators', 'community-tourism-operators', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-equipment-rental', 'Equipment rental', 'equipment-rental', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-photography-services', 'Photography services', 'photography-services', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-tourism-information-services', 'Tourism information services', 'tourism-information-services', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-travel-assistance', 'Travel assistance', 'travel-assistance', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('bcat-local-handicraft-shops', 'Local handicraft shops', 'local-handicraft-shops', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;
SELECT (SELECT count(*) FROM "BusinessCategory") AS business_categories,
       (SELECT count(*) FROM "Business") AS businesses,
       (SELECT count(*) FROM "BusinessReview") AS business_reviews;
