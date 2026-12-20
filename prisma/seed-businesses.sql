-- TOURISM ONE seed: SAMPLE business listings for the Local Connect directory.
-- Clearly labelled SAMPLE; replace with verified businesses before launch.
INSERT INTO "User" ("id","email","role","createdAt","updatedAt")
VALUES ('system-sample-owner','sample-owner@tourism-one.invalid','LOCAL_BUSINESS',now(),now())
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "BusinessCategory" ("id","name","slug","createdAt","updatedAt") VALUES
('bcat-homestay','Homestay','homestay',now(),now()),
('bcat-guide-service','Guide Service','guide-service',now(),now()),
('bcat-lodge','Lodge','lodge',now(),now()),
('bcat-cultural-experience','Cultural Experience','cultural-experience',now(),now()),
('bcat-community-trek','Community Trek','community-trek',now(),now())
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "Business" ("id","ownerId","categoryId","destinationId","name","slug","description","district","province","accessibility","languages","verificationStatus","createdAt","updatedAt") VALUES
('biz-sample-khaptad-homestay','system-sample-owner','bcat-homestay','dest-khaptad-national-park','Sample Khaptad Trail Homestay','sample-khaptad-trail-homestay','Demonstration homestay profile showing how a family-run stay near the Khaptad trailhead will appear after verification.','Bajhang','Sudurpashchim',ARRAY['Ground-floor rooms']::TEXT[],ARRAY['Nepali','Doteli']::TEXT[],'SAMPLE',now(),now()),
('biz-sample-shuklaphanta-guides','system-sample-owner','bcat-guide-service','dest-shuklaphanta-national-park','Sample Shuklaphanta Nature Guides','sample-shuklaphanta-nature-guides','Demonstration guide collective profile for grassland and birdwatching walks from the Mahendranagar side of the park.','Kanchanpur','Sudurpashchim',ARRAY['Vehicle-based viewing']::TEXT[],ARRAY['Nepali','Tharu','English']::TEXT[],'SAMPLE',now(),now()),
('biz-sample-rara-lodge','system-sample-owner','bcat-lodge','dest-rara-lake','Sample Rara Lakeside Lodge','sample-rara-lakeside-lodge','Demonstration lodge profile showing capacity, languages and accessibility fields for a small lakeside property.','Mugu','Karnali',ARRAY[]::TEXT[],ARRAY['Nepali']::TEXT[],'SAMPLE',now(),now()),
('biz-sample-pokhara-heritage-walks','system-sample-owner','bcat-cultural-experience','dest-pokhara','Sample Pokhara Heritage Walks','sample-pokhara-heritage-walks','Demonstration cultural-host profile for old-town walks, food stories and community-run experiences in Pokhara.','Kaski','Gandaki',ARRAY['Step-free route option','Wheelchair accessible']::TEXT[],ARRAY['Nepali','English']::TEXT[],'SAMPLE',now(),now()),
('biz-sample-lumbini-guides','system-sample-owner','bcat-guide-service','dest-lumbini','Sample Lumbini Pilgrim Guides','sample-lumbini-pilgrim-guides','Demonstration guide profile for sacred-garden and monastery visits with accessibility-aware pacing.','Rupandehi','Lumbini',ARRAY['Wheelchair accessible','Step-free route option']::TEXT[],ARRAY['Nepali','Hindi','English']::TEXT[],'SAMPLE',now(),now()),
('biz-sample-api-nampa-porters','system-sample-owner','bcat-community-trek','dest-api-nampa-conservation-area','Sample Api Nampa Community Treks','sample-api-nampa-community-treks','Demonstration community-trek profile showing how village groups in Darchula will list routes and local crew.','Darchula','Sudurpashchim',ARRAY[]::TEXT[],ARRAY['Nepali','Doteli']::TEXT[],'SAMPLE',now(),now())
ON CONFLICT ("slug") DO NOTHING;

SELECT count(*) AS sample_businesses FROM "Business" WHERE "verificationStatus" = 'SAMPLE';
