# TOURISM ONE — Phase 2: Authentication, Authorization and User Management

## What exists

- **Identity provider:** Supabase Auth (email + password, email verification,
  password reset). Passwords are never stored in the application database.
- **Roles:** `TOURIST`, `LOCAL_BUSINESS`, `COMMUNITY_MEMBER`,
  `TOURISM_AUTHORITY`. Public registration exists for the first three at
  `/register/tourist`, `/register/business`, `/register/community`.
  Authority is **invitation-only** (`/invite/[token]`), created by a
  super administrator in `/admin/users`.
- **Role resolution:** authority is honoured only from Supabase
  `app_metadata.role`; `user_metadata.role` can only carry the three
  self-assignable roles (`src/modules/authentication/role-claims.ts`).
  A client can never grant itself authority.
- **Permissions:** central map in
  `src/modules/authentication/permissions.ts`, including the split between
  standard authority and `SUPER_ADMIN` (invitations, authority levels).
- **Account status:** `ACTIVE`, `PENDING_VERIFICATION` (business default),
  `PENDING_APPROVAL`, `SUSPENDED`, `REJECTED`, with a transition table.
  Suspended/rejected accounts are blocked in `requireAccount` and
  `requireAuthorityDb`; pending businesses never appear as verified
  (directory lists VERIFIED businesses only).
- **Screens:** sign-in, three registrations, forgot/reset password,
  email-verification status, pending, suspended, unauthorized, invitation
  acceptance, profile settings (`/profile`), admin user management
  (`/admin/users`).
- **Profile:** own-row only (`/api/profile` GET/PATCH, strict Zod schema —
  `role`/`accountStatus` fields are rejected), language, photo URL,
  notification preferences, password change via reset email, logout,
  permissions display.
- **Audit:** user-status changes, invitations and invitation acceptance are
  written to `AuditLog`; status changes notify the user in-app.

## Database

Migration `prisma/migrations/20261220030000_auth_phase2/migration.sql` adds
`User.accountStatus`, `User.authorityLevel`, profile fields
(country/municipality/province/affiliation/interests/notification prefs) and
the `AccountInvitation` table (token stored as SHA-256 hash only).
RLS: invitations have no public policies (server-only); `UserProfile` and
`User` have own-row read policies for authenticated users; role/status
writes happen only through the server connection.

## Environment variables

See `.env.example`. Required for live auth: `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_ANON_KEY`. Required for account data:
`DATABASE_URL`, `DIRECT_URL` (server-only; never `NEXT_PUBLIC_`).
`SUPABASE_SERVICE_ROLE_KEY` is server-only and never sent to the browser.
Set `NEXT_PUBLIC_DEMO_MODE="false"` to enforce sign-in on workspaces.

## Supabase configuration

1. Authentication → URL Configuration: Site URL = deployed origin;
   Redirect URLs include `<origin>/auth/callback` (already set for
   localhost and the Vercel preview).
2. Authentication → Providers → Email: enable confirmations.
3. Granting authority: invite from `/admin/users` (super admin), and set
   `app_metadata.role = "TOURISM_AUTHORITY"` for that user in
   Authentication → Users (or via the Admin API) so workspace middleware
   admits them. The invitation acceptance already grants the role in the
   application database and audit-logs it.
4. First super administrator: set `app_metadata.role` as above, then in SQL:
   `UPDATE "User" SET "authorityLevel"='SUPER_ADMIN' WHERE email='you@example.com';`

## Honest limits

- Invitation emails are **not** sent automatically (no transactional email
  provider configured); the accept link is shown once to share manually.
  Supabase sends verification and password-reset emails itself.
- Live end-to-end journeys (register → verify → sign in → role workspace,
  invitation acceptance, suspended-user blocking) require `DATABASE_URL`
  to be connected and are **NOT TESTED** until then. Unit tests cover
  permissions, status transitions, invitation hashing/expiry, registration
  validation and role-escalation resistance (57/57 passing).
- Rate limiting relies on Supabase Auth's built-in limits; add a WAF/edge
  limiter before public launch.
