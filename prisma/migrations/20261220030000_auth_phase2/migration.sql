-- Phase 2: authentication, authorization and user management
DO $$ BEGIN CREATE TYPE "AccountStatus" AS ENUM ('ACTIVE','PENDING_VERIFICATION','PENDING_APPROVAL','SUSPENDED','REJECTED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "AuthorityLevel" AS ENUM ('STANDARD','SUPER_ADMIN'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE "InvitationStatus" AS ENUM ('PENDING','ACCEPTED','EXPIRED','REVOKED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "accountStatus" "AccountStatus" NOT NULL DEFAULT 'ACTIVE';
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "authorityLevel" "AuthorityLevel" NOT NULL DEFAULT 'STANDARD';
ALTER TABLE "UserProfile" ADD COLUMN IF NOT EXISTS "country" TEXT;
ALTER TABLE "UserProfile" ADD COLUMN IF NOT EXISTS "municipality" TEXT;
ALTER TABLE "UserProfile" ADD COLUMN IF NOT EXISTS "province" TEXT;
ALTER TABLE "UserProfile" ADD COLUMN IF NOT EXISTS "communityAffiliation" TEXT;
ALTER TABLE "UserProfile" ADD COLUMN IF NOT EXISTS "travelInterests" TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE "UserProfile" ADD COLUMN IF NOT EXISTS "notifyEmail" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "UserProfile" ADD COLUMN IF NOT EXISTS "notifyInApp" BOOLEAN NOT NULL DEFAULT true;
CREATE TABLE IF NOT EXISTS "AccountInvitation" (
  "id" TEXT PRIMARY KEY,
  "email" TEXT NOT NULL,
  "role" "UserRole" NOT NULL DEFAULT 'TOURISM_AUTHORITY',
  "tokenHash" TEXT NOT NULL UNIQUE,
  "status" "InvitationStatus" NOT NULL DEFAULT 'PENDING',
  "invitedById" TEXT,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "acceptedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "AccountInvitation_email_status_idx" ON "AccountInvitation"("email","status");
ALTER TABLE "AccountInvitation" ENABLE ROW LEVEL SECURITY;
-- No public policies: invitations are only touched by the server (service connection).
-- Own-row profile access for authenticated users; role/status changes are server-only.
DROP POLICY IF EXISTS "own profile read" ON "UserProfile";
CREATE POLICY "own profile read" ON "UserProfile" FOR SELECT TO authenticated
  USING ("userId" IN (SELECT "id" FROM "User" WHERE "authProviderId" = auth.uid()::text));
DROP POLICY IF EXISTS "own profile update" ON "UserProfile";
CREATE POLICY "own profile update" ON "UserProfile" FOR UPDATE TO authenticated
  USING ("userId" IN (SELECT "id" FROM "User" WHERE "authProviderId" = auth.uid()::text))
  WITH CHECK ("userId" IN (SELECT "id" FROM "User" WHERE "authProviderId" = auth.uid()::text));
DROP POLICY IF EXISTS "own user read" ON "User";
CREATE POLICY "own user read" ON "User" FOR SELECT TO authenticated
  USING ("authProviderId" = auth.uid()::text);
SELECT (SELECT count(*) FROM "User") AS users,
       (SELECT count(*) FROM information_schema.columns WHERE table_name='User' AND column_name='accountStatus') AS account_status_col,
       (SELECT count(*) FROM "AccountInvitation") AS invitations;
