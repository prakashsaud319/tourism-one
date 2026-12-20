# TOURISM ONE — Phase 10: Integration, Security, Production Readiness

Completed 2026-12-20 (integration/security pass; production launch gates below).

## Integration verification

All phases 1–9 verified together live: public pages, Smart Map, AI
assistant, Local Connect, community events/corrections, authority
intelligence, accessibility/sustainability, auth guards (401 signed-out),
honest 503s where providers/DB are not connected. 97/97 unit tests,
typecheck clean, production build passes, CI green on GitHub, Vercel
auto-deploy from `main`.

## Security audit (this pass)

- Security headers added: nosniff, frame DENY, referrer policy,
  permissions policy (geolocation self only), HSTS.
- Secrets scan: only `.env.example` tracked; `.env.local` gitignored;
  no service-role key in source; anon key is public-safe by design.
- Auth guard matrix: 28 POST routes audited; all write routes require
  account/authority except two public compute endpoints (trip-plan,
  budget) which are Zod-validated and now rate-limited (30/min/IP).
- Authority never self-assigned; role/status not client-editable;
  RLS deny-by-default verified earlier (anon 42501).
- `/api/health` phase label corrected to 10.
- npm audit NOT TESTED (registry policy blocked in sandbox) — run
  `npm audit` locally before launch.

## Production launch gates (owner actions, in order)

1. Reset Supabase DB password; paste DATABASE_URL/DIRECT_URL into
   `.env.local` and Vercel env (never in chat).
2. Add GEMINI_API_KEY to Vercel for live AI (rule-based until then).
3. Register one account per role; verify email; approve business;
   accept authority invitation; grant SUPER_ADMIN.
4. Set NEXT_PUBLIC_DEMO_MODE=false only after step 3 passes.
5. Replace SAMPLE records with field-verified data; licensed photos for
   the 7 original hotlinked images.
6. Transactional email provider for invitations/notifications.
7. Custom domain + legal review (privacy/terms) + backups + WAF.
8. Self-hosted Overpass/OSRM if essential-services/routing scale up.
9. Assistive-technology WCAG audit; load/performance testing.

## Known limitations carried forward

Overpass essential services provider-blocked (honest 503), live Gemini
untested, end-to-end account journeys untested until DATABASE_URL,
Playwright screenshots untested in sandbox, accessibility attribute data
starts at zero assessed.
