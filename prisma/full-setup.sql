-- TOURISM ONE initial PostgreSQL + PostGIS migration
-- Generated to match prisma/schema.prisma. Requires a PostgreSQL role allowed to create extensions,
-- or pre-install PostGIS as an administrator before applying this migration.

CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TYPE "UserRole" AS ENUM ('TOURIST', 'LOCAL_BUSINESS', 'COMMUNITY_MEMBER', 'TOURISM_AUTHORITY');
CREATE TYPE "VerificationStatus" AS ENUM ('SAMPLE', 'PENDING', 'VERIFIED', 'NEEDS_REVIEW', 'REJECTED');
CREATE TYPE "ReportType" AS ENUM ('DESTINATION_INFO', 'ROAD_CONDITION', 'DESTINATION_CHANGE', 'CULTURAL_EVENT');
CREATE TYPE "ReportStatus" AS ENUM ('SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'NEEDS_EVIDENCE');

CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "authProviderId" TEXT,
    "email" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'TOURIST',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "UserProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "phone" TEXT,
    "avatarUrl" TEXT,
    "bio" TEXT,
    "language" TEXT NOT NULL DEFAULT 'en',
    "homeDistrict" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "UserProfile_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "DestinationCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "DestinationCategory_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Destination" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "municipality" TEXT,
    "latitude" DECIMAL(10,7) NOT NULL,
    "longitude" DECIMAL(10,7) NOT NULL,
    "location" geography(Point, 4326),
    "facilities" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "experiences" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "bestSeason" TEXT,
    "accessNote" TEXT,
    "source" TEXT NOT NULL,
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "lastVerifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Destination_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "DestinationImage" (
    "id" TEXT NOT NULL,
    "destinationId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "altText" TEXT NOT NULL,
    "credit" TEXT,
    "licence" TEXT,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "DestinationImage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "BusinessCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "BusinessCategory_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Business" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "destinationId" TEXT,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "website" TEXT,
    "address" TEXT,
    "district" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "latitude" DECIMAL(10,7),
    "longitude" DECIMAL(10,7),
    "location" geography(Point, 4326),
    "accessibility" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "languages" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Business_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "BusinessService" (
    "id" TEXT NOT NULL,
    "businessId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "priceAmount" DECIMAL(12,2),
    "currency" TEXT NOT NULL DEFAULT 'NPR',
    "capacity" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "BusinessService_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CommunityReport" (
    "id" TEXT NOT NULL,
    "reporterId" TEXT,
    "destinationId" TEXT,
    "type" "ReportType" NOT NULL,
    "status" "ReportStatus" NOT NULL DEFAULT 'SUBMITTED',
    "title" TEXT NOT NULL,
    "details" TEXT NOT NULL,
    "locationLabel" TEXT NOT NULL,
    "latitude" DECIMAL(10,7),
    "longitude" DECIMAL(10,7),
    "location" geography(Point, 4326),
    "observedAt" TIMESTAMP(3),
    "contactEmail" TEXT,
    "evidenceUrls" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CommunityReport_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "VerificationRecord" (
    "id" TEXT NOT NULL,
    "reviewerId" TEXT,
    "destinationId" TEXT,
    "businessId" TEXT,
    "reportId" TEXT,
    "previousStatus" "VerificationStatus",
    "newStatus" "VerificationStatus" NOT NULL,
    "notes" TEXT,
    "evidenceUrls" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "VerificationRecord_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SavedDestination" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "destinationId" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "SavedDestination_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TravelPlan" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "destinationId" TEXT,
    "title" TEXT NOT NULL,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "travellers" INTEGER NOT NULL DEFAULT 1,
    "interests" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "itinerary" JSONB,
    "aiProvider" TEXT,
    "aiModel" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "TravelPlan_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "href" TEXT,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "metadata" JSONB,
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_authProviderId_key" ON "User"("authProviderId");
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_role_isActive_idx" ON "User"("role", "isActive");
CREATE UNIQUE INDEX "UserProfile_userId_key" ON "UserProfile"("userId");
CREATE UNIQUE INDEX "DestinationCategory_name_key" ON "DestinationCategory"("name");
CREATE UNIQUE INDEX "DestinationCategory_slug_key" ON "DestinationCategory"("slug");
CREATE UNIQUE INDEX "Destination_slug_key" ON "Destination"("slug");
CREATE INDEX "Destination_province_district_idx" ON "Destination"("province", "district");
CREATE INDEX "Destination_verificationStatus_updatedAt_idx" ON "Destination"("verificationStatus", "updatedAt");
CREATE INDEX "Destination_categoryId_verificationStatus_idx" ON "Destination"("categoryId", "verificationStatus");
CREATE INDEX "Destination_location_gist_idx" ON "Destination" USING GIST ("location");
CREATE INDEX "DestinationImage_destinationId_sortOrder_idx" ON "DestinationImage"("destinationId", "sortOrder");
CREATE UNIQUE INDEX "BusinessCategory_name_key" ON "BusinessCategory"("name");
CREATE UNIQUE INDEX "BusinessCategory_slug_key" ON "BusinessCategory"("slug");
CREATE UNIQUE INDEX "Business_slug_key" ON "Business"("slug");
CREATE INDEX "Business_district_verificationStatus_idx" ON "Business"("district", "verificationStatus");
CREATE INDEX "Business_categoryId_verificationStatus_idx" ON "Business"("categoryId", "verificationStatus");
CREATE INDEX "Business_ownerId_idx" ON "Business"("ownerId");
CREATE INDEX "Business_location_gist_idx" ON "Business" USING GIST ("location");
CREATE INDEX "BusinessService_businessId_isActive_idx" ON "BusinessService"("businessId", "isActive");
CREATE INDEX "CommunityReport_status_createdAt_idx" ON "CommunityReport"("status", "createdAt");
CREATE INDEX "CommunityReport_type_status_idx" ON "CommunityReport"("type", "status");
CREATE INDEX "CommunityReport_destinationId_status_idx" ON "CommunityReport"("destinationId", "status");
CREATE INDEX "CommunityReport_location_gist_idx" ON "CommunityReport" USING GIST ("location");
CREATE INDEX "VerificationRecord_newStatus_createdAt_idx" ON "VerificationRecord"("newStatus", "createdAt");
CREATE INDEX "VerificationRecord_destinationId_idx" ON "VerificationRecord"("destinationId");
CREATE INDEX "VerificationRecord_businessId_idx" ON "VerificationRecord"("businessId");
CREATE INDEX "VerificationRecord_reportId_idx" ON "VerificationRecord"("reportId");
CREATE UNIQUE INDEX "SavedDestination_userId_destinationId_key" ON "SavedDestination"("userId", "destinationId");
CREATE INDEX "SavedDestination_userId_createdAt_idx" ON "SavedDestination"("userId", "createdAt");
CREATE INDEX "TravelPlan_userId_updatedAt_idx" ON "TravelPlan"("userId", "updatedAt");
CREATE INDEX "Notification_userId_readAt_createdAt_idx" ON "Notification"("userId", "readAt", "createdAt");
CREATE INDEX "AuditLog_entityType_entityId_createdAt_idx" ON "AuditLog"("entityType", "entityId", "createdAt");
CREATE INDEX "AuditLog_actorId_createdAt_idx" ON "AuditLog"("actorId", "createdAt");

ALTER TABLE "UserProfile" ADD CONSTRAINT "UserProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Destination" ADD CONSTRAINT "Destination_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "DestinationCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "DestinationImage" ADD CONSTRAINT "DestinationImage_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Business" ADD CONSTRAINT "Business_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Business" ADD CONSTRAINT "Business_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "BusinessCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Business" ADD CONSTRAINT "Business_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "BusinessService" ADD CONSTRAINT "BusinessService_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CommunityReport" ADD CONSTRAINT "CommunityReport_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "CommunityReport" ADD CONSTRAINT "CommunityReport_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "VerificationRecord" ADD CONSTRAINT "VerificationRecord_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "VerificationRecord" ADD CONSTRAINT "VerificationRecord_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "VerificationRecord" ADD CONSTRAINT "VerificationRecord_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "VerificationRecord" ADD CONSTRAINT "VerificationRecord_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "CommunityReport"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "SavedDestination" ADD CONSTRAINT "SavedDestination_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SavedDestination" ADD CONSTRAINT "SavedDestination_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TravelPlan" ADD CONSTRAINT "TravelPlan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TravelPlan" ADD CONSTRAINT "TravelPlan_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- TOURISM ONE seed: categories + SAMPLE destinations
INSERT INTO "DestinationCategory" ("id","name","slug","createdAt","updatedAt") VALUES ('cat-city-lake','City & Lake','city-lake',now(),now()) ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "DestinationCategory" ("id","name","slug","createdAt","updatedAt") VALUES ('cat-conservation-area','Conservation Area','conservation-area',now(),now()) ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "DestinationCategory" ("id","name","slug","createdAt","updatedAt") VALUES ('cat-heritage','Heritage','heritage',now(),now()) ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "DestinationCategory" ("id","name","slug","createdAt","updatedAt") VALUES ('cat-lake','Lake','lake',now(),now()) ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "DestinationCategory" ("id","name","slug","createdAt","updatedAt") VALUES ('cat-national-park','National Park','national-park',now(),now()) ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "DestinationCategory" ("id","name","slug","createdAt","updatedAt") VALUES ('cat-sacred-landscape','Sacred Landscape','sacred-landscape',now(),now()) ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "Destination" ("id","categoryId","name","slug","summary","description","district","province","latitude","longitude","location","facilities","experiences","bestSeason","accessNote","source","verificationStatus","createdAt","updatedAt") VALUES ('dest-khaptad-national-park','cat-national-park','Khaptad National Park','khaptad-national-park','High grasslands, forests and sacred sites in Nepal''s far west.','Khaptad is known for rolling high-altitude meadows, mixed forest, wetlands and religious sites associated with Khaptad Baba. It is a strong anchor destination for responsible nature and pilgrimage tourism in Sudurpashchim.','Bajhang / Bajura / Achham / Doti','Sudurpashchim',29.3833,81.1667,ST_SetSRID(ST_MakePoint(81.1667,29.3833),4326)::geography,ARRAY['Trail information','Park entry point','Local guides','Basic lodging nearby']::TEXT[],ARRAY['Grassland walks','Birdwatching','Pilgrimage visits','Village stays']::TEXT[],'Spring and autumn; confirm current weather and trail conditions before travel.','Road and trail access can change seasonally. Verify the latest route locally.','Phase 1 sample record seeded for development. Replace with an official or field-verified source before public launch.','SAMPLE',now(),now()) ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "Destination" ("id","categoryId","name","slug","summary","description","district","province","latitude","longitude","location","facilities","experiences","bestSeason","accessNote","source","verificationStatus","createdAt","updatedAt") VALUES ('dest-rara-lake','cat-lake','Rara Lake','rara-lake','Nepal''s largest lake, framed by pine forest and Himalayan ridges.','Rara Lake sits inside Rara National Park and is valued for its clear water, forest shoreline and mountain setting. Tourism planning here needs careful attention to waste, water and community benefit.','Mugu','Karnali',29.5167,82.0833,ST_SetSRID(ST_MakePoint(82.0833,29.5167),4326)::geography,ARRAY['Park information','Walking trails','Local lodging','Guide services']::TEXT[],ARRAY['Lakeshore walks','Nature photography','Village culture','Forest trails']::TEXT[],'Spring and autumn are commonly preferred; verify weather and transport before travel.','Access usually combines flights or long road travel with walking. Confirm current schedules.','Phase 1 sample record seeded for development. Replace with an official or field-verified source before public launch.','SAMPLE',now(),now()) ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "Destination" ("id","categoryId","name","slug","summary","description","district","province","latitude","longitude","location","facilities","experiences","bestSeason","accessNote","source","verificationStatus","createdAt","updatedAt") VALUES ('dest-badimalika','cat-sacred-landscape','Badimalika','badimalika','A revered highland temple landscape reached through remote mountain trails.','Badimalika is an important pilgrimage destination in Bajura, set in open highland terrain. A digital platform can help visitors prepare for altitude, weather, trail conditions and respectful conduct.','Bajura','Sudurpashchim',29.35,81.43,ST_SetSRID(ST_MakePoint(81.43,29.35),4326)::geography,ARRAY['Pilgrimage trail','Seasonal shelters','Local guides','Village services']::TEXT[],ARRAY['Pilgrimage','Highland trekking','Cultural learning','Sunrise viewpoints']::TEXT[],'Seasonal pilgrimage periods and fair-weather months; confirm locally before travel.','Remote trail conditions and weather require current local confirmation.','Phase 1 sample record seeded for development. Replace with an official or field-verified source before public launch.','SAMPLE',now(),now()) ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "Destination" ("id","categoryId","name","slug","summary","description","district","province","latitude","longitude","location","facilities","experiences","bestSeason","accessNote","source","verificationStatus","createdAt","updatedAt") VALUES ('dest-api-nampa-conservation-area','cat-conservation-area','Api Nampa Conservation Area','api-nampa-conservation-area','Remote Himalayan valleys, villages and biodiversity near Nepal''s western frontier.','Api Nampa protects a remote mountain landscape in Darchula, including settlements whose livelihoods and culture are closely tied to the terrain. It is well suited to community-led, low-impact tourism development.','Darchula','Sudurpashchim',29.9,80.9,ST_SetSRID(ST_MakePoint(80.9,29.9),4326)::geography,ARRAY['Community trails','Village stays','Local guides','Conservation information']::TEXT[],ARRAY['Village trekking','Mountain landscapes','Cultural exchange','Nature observation']::TEXT[],'Fair-weather trekking seasons; verify permits, weather and trail status.','Remote access requires careful route, permit and safety verification.','Phase 1 sample record seeded for development. Replace with an official or field-verified source before public launch.','SAMPLE',now(),now()) ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "Destination" ("id","categoryId","name","slug","summary","description","district","province","latitude","longitude","location","facilities","experiences","bestSeason","accessNote","source","verificationStatus","createdAt","updatedAt") VALUES ('dest-shuklaphanta-national-park','cat-national-park','Shuklaphanta National Park','shuklaphanta-national-park','Terai grasslands and wetlands near Mahendranagar, rich in wildlife habitat.','Shuklaphanta protects lowland grassland, forest and wetland habitats in Kanchanpur. Its proximity to Mahendranagar makes it important for linking conservation, local guides and nearby communities.','Kanchanpur','Sudurpashchim',28.8333,80.2333,ST_SetSRID(ST_MakePoint(80.2333,28.8333),4326)::geography,ARRAY['Park entry','Guide services','Nature trails','Nearby town services']::TEXT[],ARRAY['Wildlife observation','Grassland visits','Birdwatching','Community tours']::TEXT[],'Dry-season visits are commonly preferred; confirm park rules and conditions.','Use authorised entry points and follow current park guidance.','Phase 1 sample record seeded for development. Replace with an official or field-verified source before public launch.','SAMPLE',now(),now()) ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "Destination" ("id","categoryId","name","slug","summary","description","district","province","latitude","longitude","location","facilities","experiences","bestSeason","accessNote","source","verificationStatus","createdAt","updatedAt") VALUES ('dest-pokhara','cat-city-lake','Pokhara','pokhara','Lakeside city life beneath the Annapurna range and Machhapuchhre.','Pokhara combines Phewa Lake, mountain views, adventure activities and a large local tourism economy. It can demonstrate how TOURISM ONE connects visitors with verified services at city scale.','Kaski','Gandaki',28.2096,83.9856,ST_SetSRID(ST_MakePoint(83.9856,28.2096),4326)::geography,ARRAY['Hotels','Restaurants','Transport','Guides','Adventure operators']::TEXT[],ARRAY['Boating','Viewpoints','Cycling','Food and culture','Adventure sports']::TEXT[],'Year-round destination; mountain visibility varies with weather.','Connected by road and domestic flights; verify current schedules.','Phase 1 sample record seeded for development. Replace with an official or field-verified source before public launch.','SAMPLE',now(),now()) ON CONFLICT ("slug") DO NOTHING;
INSERT INTO "Destination" ("id","categoryId","name","slug","summary","description","district","province","latitude","longitude","location","facilities","experiences","bestSeason","accessNote","source","verificationStatus","createdAt","updatedAt") VALUES ('dest-lumbini','cat-heritage','Lumbini','lumbini','The birthplace of Siddhartha Gautama, the Buddha, and a major pilgrimage landscape.','Lumbini''s sacred garden, monasteries and archaeological remains make it one of Nepal''s most significant heritage destinations. Visitor information should prioritise accuracy, accessibility and respectful behaviour.','Rupandehi','Lumbini',27.4844,83.2756,ST_SetSRID(ST_MakePoint(83.2756,27.4844),4326)::geography,ARRAY['Visitor information','Monasteries','Guides','Accessible paths in parts of the site']::TEXT[],ARRAY['Sacred garden visit','Monastery visits','Heritage learning','Meditation']::TEXT[],'Cooler months are often more comfortable; verify opening arrangements.','Road and air connections serve the region; confirm current transport.','Phase 1 sample record seeded for development. Replace with an official or field-verified source before public launch.','SAMPLE',now(),now()) ON CONFLICT ("slug") DO NOTHING;
SELECT count(*) AS destinations FROM "Destination";
