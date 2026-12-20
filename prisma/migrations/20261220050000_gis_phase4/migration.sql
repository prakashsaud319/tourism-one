-- Phase 4: GIS and Smart Tourism Map
ALTER TABLE "CommunityReport" ADD COLUMN IF NOT EXISTS "expiresAt" TIMESTAMP(3);
-- GiST spatial indexes (WGS84 geography, SRID 4326)
CREATE INDEX IF NOT EXISTS "Destination_location_gist" ON "Destination" USING GIST ("location");
CREATE INDEX IF NOT EXISTS "CommunityReport_location_gist" ON "CommunityReport" USING GIST ("location");
CREATE INDEX IF NOT EXISTS "Destination_lat_lng_idx" ON "Destination" ("latitude","longitude");
CREATE INDEX IF NOT EXISTS "CommunityReport_status_expiry_idx" ON "CommunityReport" ("status","expiresAt");
-- Coordinate range validation
DO $$ BEGIN
  ALTER TABLE "Destination" ADD CONSTRAINT "Destination_lat_range" CHECK ("latitude" BETWEEN -90 AND 90);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "Destination" ADD CONSTRAINT "Destination_lng_range" CHECK ("longitude" BETWEEN -180 AND 180);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "CommunityReport" ADD CONSTRAINT "CommunityReport_lat_range" CHECK ("latitude" IS NULL OR "latitude" BETWEEN -90 AND 90);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "CommunityReport" ADD CONSTRAINT "CommunityReport_lng_range" CHECK ("longitude" IS NULL OR "longitude" BETWEEN -180 AND 180);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
SELECT (SELECT count(*) FROM "Destination" WHERE "location" IS NOT NULL) AS destinations_with_point,
       (SELECT count(*) FROM pg_indexes WHERE indexname IN ('Destination_location_gist','CommunityReport_location_gist')) AS gist_indexes,
       (SELECT count(*) FROM "CommunityReport") AS reports;
