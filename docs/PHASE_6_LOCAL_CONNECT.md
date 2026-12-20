# TOURISM ONE — Phase 6: Local Connect Business Ecosystem

Built 2026-12-20 on Phase 1–5. Nothing rebuilt; existing directory,
business manager, services, evidence upload, enquiries and verification
queue are reused and extended.

## Categories

27 categories in 5 groups (Accommodation, Food and dining, Travel and
transport, Tourism experiences, Tourism support) seeded into
`BusinessCategory`; authorities manage categories via
`GET/POST /api/admin/business-categories` (audit-logged), not hardcoded UI.

## Business records

Migration `20261220070000_local_connect_phase6`: municipality, ward,
owner contact name, operating hours, workflow status
(DRAFT → PENDING_REVIEW → UNDER_REVIEW → APPROVED / REJECTED / SUSPENDED),
enquiry statuses extended (NEW → VIEWED → REPLIED → RESOLVED / CLOSED),
`BusinessReview` table with one-review-per-user and moderation, GiST index
on business location. Registration still enters PENDING verification;
editing a verified listing returns it to review; owners cannot approve
their own listing (authority queue) or review their own business (403).

## Discovery and profiles

- `/local-connect` directory: search, category/language/accessibility
  filters, verification badges, enquiry form, links to profiles.
  `GET /api/businesses` now paginates (`page`, `pageSize`, meta) and lists
  only VERIFIED businesses from the database; samples labelled SAMPLE.
- `/local-connect/[slug]` public profile: status honesty panel, languages,
  accessibility (labelled business-provided), contact only when held,
  linked + nearby destinations with distances, reviews, enquiry (explicitly
  not a booking), Smart Map link.
- `GET /api/businesses/profile/[slug]`: verified-only from database,
  unverified listings 404 with status, samples labelled.
- `GET /api/businesses/nearby`: PostGIS ST_DWithin when connected,
  labelled sample haversine otherwise.
- `GET /api/businesses/distribution`: category/province/status analytics
  with "not economic impact" caveat.

## Reviews

`GET/POST /api/businesses/[id]/reviews`: signed-in, one per user per
business (resubmit updates + re-moderates), owner self-review blocked,
approved-only public, no verified-transaction claim (no booking system).

## AI integration

The Phase 5 assistant retrieves business records when a request mentions
homestays, hotels, restaurants, guides, accommodation, food or transport,
filtered by province/destination, each with profile link, verification
status and the note that availability/prices are not held.

## Tests

83/83 unit tests (2 new taxonomy/honesty tests plus existing coverage of
enquiries, verification, ownership paths and AI grounding).

## Honest limits

- Live registration → verification → discovery → enquiry → review journeys
  need DATABASE_URL + signed-in accounts to prove end-to-end.
- Only 6 SAMPLE businesses exist; no fake records were created to fill the
  directory. Real onboarding is the growth path.
- Business media gallery upload reuses the evidence-storage pattern;
  public gallery management UI is basic.
- No booking/payment/availability — enquiries only, stated everywhere.
