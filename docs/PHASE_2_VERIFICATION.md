# TOURISM ONE — Phase 2 Verification (2026-12-20)

Checked live against https://tourism-one-livid.vercel.app, the Supabase
project REST API with the anon key, and the automated test suite.
Health endpoint at check time: Supabase Auth configured,
`databaseConfigured: false` (DATABASE_URL not yet connected), demo mode on.

| # | Item | Result | Evidence |
|---|------|--------|----------|
| 1 | Tourists can register and log in | PARTIAL | Registration + sign-in screens live (200), Supabase Auth configured, validation tested. End-to-end register → verify → login NOT TESTED (needs inbox access). |
| 2 | Business owners register and await verification | PARTIAL | Business registration live; initial status PENDING_VERIFICATION enforced in code + unit tests; directory lists VERIFIED only. Live approval flow NOT TESTED (needs DATABASE_URL + authority account). |
| 3 | Community members register and submit reports | PARTIAL | Registration live; POST /api/reports signed-out now returns 401 (fixed during verification, redeployed and re-checked). Authenticated submit NOT TESTED (needs DATABASE_URL). |
| 4 | Authority accounts require authorized invitations | PASS (guards) | No public authority registration; invite creation super-admin only; accept API signed-out 401; token hash-only, 7-day expiry, email match enforced; role-escalation unit tests pass. Full invite→accept NOT TESTED (needs DATABASE_URL + super admin). |
| 5 | Email verification works | NOT TESTED | Supabase confirmation flow wired (verify-email page, resend). Requires clicking a link in a real inbox. |
| 6 | Password recovery works | NOT TESTED | Forgot/reset screens live; Supabase reset email wired. Requires inbox link. |
| 7 | Each role sees its correct dashboard | PARTIAL | Four workspaces exist; middleware role guard implemented. Demo mode is ON, so workspaces are labelled previews; per-role signed-in check NOT TESTED. |
| 8 | Users cannot access unauthorized routes | PARTIAL | APIs signed-out: /api/profile, /api/admin/users, /api/admin/invitations, /api/reports/mine, /api/saved, POST /api/reports, POST /api/invitations/accept all 401. Workspace pages open in demo-preview mode by design until NEXT_PUBLIC_DEMO_MODE=false. |
| 9 | RLS prevents unauthorized access | PASS | Anon-key REST reads denied (42501 permission denied) on User, UserProfile, AccountInvitation, Destination, Business, CommunityReport, AuditLog. |
| 10 | All authentication tests pass | PASS | 57/57 unit tests, including 12 Phase 2 auth tests. |

## To reach 10/10

1. Connect DATABASE_URL/DIRECT_URL (Supabase Settings → Database → reset
   password; paste into Vercel env + .env.local; never share in chat).
2. Register one test account per role with an inbox you control; click the
   verification links; sign in; confirm each dashboard.
3. Create the first super administrator (docs/PHASE_2_AUTH.md), invite an
   authority account, accept it, approve the pending business.
4. Submit a community report signed in; approve it in the verification queue.
5. Test forgot-password end to end.
6. Set NEXT_PUBLIC_DEMO_MODE=false and re-check unauthorized workspace
   redirects signed-out and cross-role.
