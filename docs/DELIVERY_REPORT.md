# TOURISM ONE — Delivery Report

**One Platform. Every Destination. Smarter Journeys.**
Nepal-first intelligent tourism coordination platform connecting tourists,
local businesses, communities and tourism authorities.

Updated: 20 December 2026 (Phase 1 + all Phase 2 slices below).
Live preview: https://tourism-one-livid.vercel.app (Vercel production, demo mode on, Supabase Auth configured, database not yet connected). Source: https://github.com/prakashsaud319/tourism-one (public, `main`, CI green), `tourism-one-phase-1.zip`, and `~/workspace/tourism-one`.
Stack: TypeScript end to end — Next.js App Router, React, Tailwind CSS,
shadcn-style UI, Lucide icons, Zod, Prisma, PostgreSQL + PostGIS (Supabase),
Leaflet/OpenStreetMap, Recharts, Gemini-ready AI adapter, Vitest,
Playwright tests, GitHub Actions CI.

Standing rules honoured throughout: clean editorial design (deep forest
green, warm off-white, charcoal, muted earth tones); **no invented official
tourism statistics**; sample records always labelled SAMPLE and never
presented as verified; no fake live functionality — unconnected features
say so honestly.

## Phase 1 — platform foundation (19 Dec)

- Public website: Home ("Discover More. Travel Smarter."), Discover with
  search/category filters/empty state, destination detail pages, Smart Map,
  AI Trip Planner, Local Connect, About/Contact/Support/Privacy/Terms,
  Sign In / Get Started, responsive navigation, loading/error/empty/404
  states, SEO basics (metadata, sitemap, robots, icon).
- 7 featured Nepal destinations — Khaptad National Park, Rara Lake,
  Badimalika, Api Nampa Conservation Area, Shuklaphanta National Park,
  Pokhara, Lumbini — each with category, district/province, summary, source,
  verification status, last-updated date, coordinates, facilities,
  experiences, season/access notes and image-source notes.
- Four role workspaces (Tourist, Local Business, Community, Tourism
  Authority) with the full module navigation from the specification;
  unfinished modules labelled Preview / Integration pending.
- Prisma PostgreSQL/PostGIS schema and initial migration.

## Phase 2 slices (20 Dec, in order)

1. **Destination repository + Gemini adapter + seed** — API reads via Prisma
   when `DATABASE_URL` is set, else labelled sample data, source always
   named. Trip planner uses Gemini when `GEMINI_API_KEY` is set (grounded
   only in the held destination record), transparent rule-based fallback
   otherwise, UI labels the source.
2. **Supabase Auth** — browser/server clients, `/auth/callback`, wired
   sign-in/sign-up forms, middleware workspace guard (labelled demo previews
   until demo mode is switched off).
3. **Supabase project created in your account** (`tourism-one`, Singapore,
   free plan, Healthy): migration + PostGIS applied, 7 SAMPLE destinations
   and 6 SAMPLE businesses seeded and verified, Row Level Security on all
   app tables with verified-only public read policies, auth URLs configured.
4. **Account roles + verification workflow** — sign-up role picker
   (Tourist / Local Business / Community Member; **Tourism Authority is
   never self-assigned**, honoured only from Supabase `app_metadata`),
   role-guarded workspaces, community reports persist, business listings
   start PENDING, authority queue approves/rejects/requests evidence with
   VerificationRecord + AuditLog written together.
5. **GIS nearby search + Local Connect directory** — PostGIS
   `ST_DWithin`/`ST_Distance` when connected, labelled haversine fallback
   (verified from Mahendranagar: Shuklaphanta 15.3 km, Khaptad 106.6,
   Api Nampa 125.4, Badimalika 128.8, Rara 194.7 within 200 km). Directory
   lists only VERIFIED businesses with a database, else 6 labelled SAMPLE
   listings; search + category/language/accessibility filters.
6. **Saved places + itinerary saving** — account sync when signed in with
   honest labels ("Saved to your account" vs "Saved on this device"),
   planner "Save this itinerary", tourist library with ownership checks.
7. **Notifications + audit log viewer** — verification decisions notify the
   reporter/business owner with the reviewer note; new submissions notify
   authorities; unread bell + mark-read in all workspaces; authority audit
   viewer with entity/action filters.
8. **Business profile + services** — owner create/edit listings (editing a
   VERIFIED listing returns it to NEEDS_REVIEW and notifies authorities),
   services CRUD with optional NPR price/capacity, pause/activate.
9. **Tourist–business enquiries** — enquiries only to VERIFIED businesses,
   directory enquiry form, tourist My Enquiries, business inbox reply/close,
   notifications both ways. `Enquiry` table applied in Supabase with RLS.
10. **Admin destination management** — status filter, create as PENDING with
    **required source**, edit with PostGIS point sync, archive instead of
    hard-delete, every action audit-logged.
11. **Analytics from real platform data** — authority counts only (status
    breakdowns, users by role, saves, itineraries, decisions in 30 days,
    most-saved destinations), business own-listing stats, labelled sample
    fallback. No visitor/revenue statistics anywhere.
12. **Nepali language support** — typed EN/NE dictionary with parity test,
    persistent locale (localStorage + cookie, `lang` attribute updates),
    header switcher; nav/hero/search/footer translated.
13. **Dashboard Nepali translation** — all four role titles, audiences and
    33 section labels/descriptions in Nepali, coverage-tested.
14. **Forms and buttons in Nepali** — 95 dictionary keys across auth,
    reports, business profile/services, destination manager, verification
    queue, notifications, enquiries, directory, planner and save buttons.
    Server messages and record content stay in source language until
    verified translations exist.
15. **Offline-friendly destination pages** — service worker precaches Home,
    Discover, Smart Map, Local Connect and all 7 destination pages;
    "Save for offline" with Online/Offline indicator; network-first pages,
    cache-first assets, **API/auth never cached**; `/offline` fallback;
    installable PWA manifest.
16. **Destination gallery + licensed media** — gallery with thumbnails and
    Credit/Licence caption per image; admin media manager (add / make
    primary / remove, audit-logged); **credit and licence are required** —
    no uncredited image can enter. The 7 sample hero images are seeded in
    Supabase `DestinationImage` (verified count 7) labelled
    "Sample image — replace with licensed media before launch".
17. **Map clustering and layers** — zoom-aware marker clustering (tested
    pure module, cluster click zooms in), Streets/Terrain/Satellite
    basemaps with attribution, destination/business layer toggles, category
    chips. Sample businesses are shown near their linked destination and
    labelled as such, never as a precise address.
18. **Business onboarding evidence upload** — private Supabase
    `business-evidence` bucket verified live (not public, 10 MB,
    JPEG/PNG/WebP/PDF, 4 owner/authority storage policies),
    `BusinessEvidence` table with RLS, uploader in the business dashboard
    (registration, PAN/VAT, owner ID, property photo, licence), ownership
    and path checks server-side, evidence counts in the verification queue.
19. **Itinerary sharing + constraint checks** — planner warnings update live
    (too short for remote destinations, monsoon access June–August, winter
    altitude December–February, large party 12+, SAMPLE-record and access
    reminders) with a start-month picker. Saved itineraries get an
    unguessable share-token link; `/shared/<token>` is a public read-only
    page with the same "Before you go" warnings and no account details;
    stopping sharing kills the link. Columns verified in Supabase.
20. **Data-quality dashboard depth** — per-record completeness scoring
    (destinations 11 checks, businesses 9), stale-record (180 days) and
    possible-duplicate detection, severity-ranked issues with fix guidance,
    lowest-scoring records with exactly what is missing. Current sample
    set: destinations 82% complete, businesses 29%; top issues are
    unlicensed images, unverified destinations and businesses without
    evidence.

## Verification status

Verified repeatedly after every slice: TypeScript typecheck clean,
**44/44 unit tests** at the latest slice, production build passes, key
pages/APIs live-checked locally (including honest 401/503 states signed
out), nearby distances, sample analytics/quality numbers, Nepali switcher,
service worker/manifest/offline page serving, gallery API, map features API.
Supabase-side verified via your signed-in browser: project Healthy, seeds
(7 destinations, 6 businesses, 7 gallery images), RLS on app tables,
Enquiry + BusinessEvidence tables, private evidence bucket + 4 policies,
share-token columns.

**NOT TESTED, honestly:**

- Live end-to-end flows that need the database connection from the app:
  sign-up → report → approve → notification, enquiry round-trip, evidence
  upload round-trip, share-link round-trip, live PostGIS queries from the
  app. All wait on `DATABASE_URL` (below).
- Live Gemini generation (no API key configured yet).
- Real-device airplane-mode offline test (needs the deployed HTTPS site).
- Playwright screenshots (Chromium download blocked in the sandbox; tests
  exist in `tests/e2e/phase1.spec.ts`).
- `prisma generate` in the sandbox (engine downloads reset; a normal
  `npm install` on your machine generates the real client).

## The one step that needs you (2 minutes)

The Supabase database password was auto-generated and is **not stored
anywhere**. Reset it in **Supabase → Settings → Database**, then paste
`DATABASE_URL` and `DIRECT_URL` into `~/workspace/tourism-one/.env.local`
yourself (guide: `docs/SUPABASE_SETUP.md`). Never paste secrets in chat.
After that I can verify `/api/health`, live PostGIS reads and the full
sign-up → report → approve flow, then set `NEXT_PUBLIC_DEMO_MODE="false"`
when you are ready to enforce sign-in, and grant your account the
TOURISM_AUTHORITY role via Supabase `app_metadata`.

## Run it locally

```bash
npm install
cp .env.example .env.local   # fill Supabase values per docs/SUPABASE_SETUP.md
npm run dev                  # http://localhost:3000
npm run typecheck && npm test && npm run build
```

## Still open before public launch

- Custom domain when ready (live on tourism-one-livid.vercel.app since 20 Dec).
- Replace SAMPLE destinations/businesses with field-verified records and
  licensed media (the data-quality dashboard tracks exactly this).
- Legal review: privacy/terms, media licensing, tourism regulations.
- Accessibility, performance and security review; backup/restore and
  incident-response ownership.

Docs inside the repo: `README.md`, `docs/ARCHITECTURE.md`,
`docs/DESIGN_SYSTEM.md`, `docs/PHASE_1_REPORT.md`, `docs/PHASE_2_PLAN.md`,
`docs/SUPABASE_SETUP.md`.
