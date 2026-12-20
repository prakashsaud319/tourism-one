# Supabase + Database Setup

The code side is ready: browser/server Supabase clients, `/auth/callback`,
sign-in/sign-up forms, a middleware role-workspace guard, the Prisma schema,
the initial PostGIS migration and the seed. What remains is creating the
Supabase project and supplying its keys. Nothing below puts secrets in git.

## 1. Create the project (account owner, ~3 minutes)

1. Go to <https://supabase.com/dashboard> and sign in (GitHub or email).
2. **New project** → name `tourism-one`, generate a strong database password
   and save it in a password manager, region **Southeast Asia (Singapore)**
   (closest to Nepal), free plan.
3. Wait for provisioning to finish.

## 2. Collect the values

From the project dashboard:

- **Settings → API**: `Project URL` and `anon public` key.
  (`service_role` key stays server-only; never put it in `NEXT_PUBLIC_*`.)
- **Settings → Database → Connection string**:
  - Transaction pooler (port `6543`) → `DATABASE_URL`, append `?pgbouncer=true`.
  - Direct connection (port `5432`) → `DIRECT_URL`.

## 3. Environment

Copy `.env.example` to `.env.local` and fill in:

```bash
NEXT_PUBLIC_SUPABASE_URL="https://<project-ref>.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="<anon public key>"
SUPABASE_SERVICE_ROLE_KEY="<service role key>"
DATABASE_URL="postgresql://postgres.<project-ref>:<password>@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres:<password>@db.<project-ref>.supabase.co:5432/postgres"
NEXT_PUBLIC_DEMO_MODE="false"   # turns on the sign-in guard for role workspaces
```

On Vercel, add the same variables in Project Settings → Environment Variables.

## 4. Database schema + PostGIS + seed

Option A — Prisma (developer machine):

```bash
npm install
npx prisma generate
npx prisma migrate deploy
npm run db:seed
```

Option B — Supabase SQL editor: paste and run
`prisma/migrations/20261219000000_init_tourism_one/migration.sql`
(it creates the PostGIS extension, tables, indexes and foreign keys),
then run the seed from a machine with `DATABASE_URL` set.

## 5. Auth settings

In **Authentication → URL Configuration**, set the site URL to your deployed
origin (or `http://localhost:3000` for local work) and add
`<origin>/auth/callback` to redirect URLs.

## 6. Verify

- `GET /api/health` → `databaseConfigured: true`, Supabase `configured: true`.
- `GET /api/destinations` → `meta.source: "database"` with the seeded SAMPLE rows.
- Sign up at `/get-started`, confirm the email, sign in, and open `/tourist`
  with demo mode off — signed-out visits redirect to `/sign-in`.

## Still Phase 2 after connection

- Map Supabase users to the `User` table and enforce `User.role` per workspace.
- Row-level security policies before any public write access.
- Replace SAMPLE destinations with verified records and licensed media.
