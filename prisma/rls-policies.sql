-- TOURISM ONE Row Level Security policies.
-- RLS is enabled on every application table (deny-by-default for the public
-- API). The server connects directly to PostgreSQL and is unaffected.
-- Only verified public tourism content is readable with the anon key.
DROP POLICY IF EXISTS "Public can read verified destinations" ON "Destination";
CREATE POLICY "Public can read verified destinations" ON "Destination"
  FOR SELECT TO anon, authenticated
  USING ("verificationStatus" = 'VERIFIED');

DROP POLICY IF EXISTS "Public can read destination categories" ON "DestinationCategory";
CREATE POLICY "Public can read destination categories" ON "DestinationCategory"
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public can read verified businesses" ON "Business";
CREATE POLICY "Public can read verified businesses" ON "Business"
  FOR SELECT TO anon, authenticated
  USING ("verificationStatus" = 'VERIFIED');

DROP POLICY IF EXISTS "Public can read business categories" ON "BusinessCategory";
CREATE POLICY "Public can read business categories" ON "BusinessCategory"
  FOR SELECT TO anon, authenticated
  USING (true);

SELECT schemaname, tablename, policyname FROM pg_policies WHERE schemaname = 'public' ORDER BY tablename, policyname;
