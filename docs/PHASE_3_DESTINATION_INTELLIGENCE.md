# TOURISM ONE — Phase 3: Tourism Destination Intelligence Engine

Built 2026-12-20 on top of Phase 1 + Phase 2. Nothing rebuilt.

## Data model additions

Migration `20261220040000_destination_intelligence`:

- `Destination`: `sourceType` (OFFICIAL_AUTHORITY / GOVERNMENT_DATASET /
  LOCAL_BUSINESS / COMMUNITY / FIELD_OBSERVATION / EXTERNAL_DATASET),
  `sourceUrl`, `alternativeNames[]`, `tourismTypes[]`, `ward`, `elevationM`,
  `significance`, `recommendedDuration`, `transportInfo`,
  `accommodationInfo`, `foodInfo`, `emergencyInfo`, `accessibilityInfo`,
  `confidenceLevel`, `workflowStatus` (DRAFT / PENDING_REVIEW /
  UNDER_REVIEW / VERIFIED / REJECTED / NEEDS_UPDATE / ARCHIVED),
  `verifiedById`, `reviewDueAt`. Unknown facts stay null and render as
  "not confirmed yet", never invented.
- `DestinationReview`: one review per user per destination (unique
  constraint), rating 1–5 check, moderation status PENDING/APPROVED/REJECTED.
  Resubmitting updates the review and returns it to moderation.
- `DestinationSubmission`: community/business suggestions with coordinates
  (range-checked), source note (required), status workflow; approval creates
  a PENDING destination — verification remains a separate authority decision.
- `SavedDestination.collection` for organizing saved places.
- `DestinationImage.caption`.
- RLS enabled on both new tables; tourism types backfilled for the 70 seeded
  destinations from their category.
- PostGIS geography(Point, 4326) with spatial queries already in place
  (nearby ST_DWithin); approved submissions get their point set on creation.

## Tourism types

The 12 types (Natural, Cultural, Religious, Adventure, Historical, Wildlife,
Ecotourism, Rural, Community-based, Recreational, Educational, Other) are a
multi-value field per destination, derived from category for the seeded
catalogue and settable on submissions/admin records.

## Discovery

`/discover`: debounced (300 ms) search across name, alternative names,
district, province, municipality, category, tourism type and activities;
filters for province, district (scoped to province), category, tourism type,
facility, visiting season; sorting relevance / alphabetical / recently
updated / most saved / most reviewed (counts from the database when
connected, absent rather than invented otherwise); 12-per-page pagination;
meaningful empty state. Backed by `GET /api/destinations` with the same
parameters, reading through the repository (database when DATABASE_URL is
set, labelled sample records otherwise, source named in `meta`).

## Detail pages

Overview with category + tourism-type badges, reliability label (Verified /
Community reported / Business supplied / Needs confirmation / Outdated),
gallery with credit/licence, experiences, facilities, accessibility
(confirmed-only), nearby services (linked businesses; honest empty state),
nearby destinations with straight-line distance (labelled as such), related
destinations, visitor reviews with rating summary, save / share / plan /
smart-map / report-incorrect actions, source + confidence panel.

## Workflows

- `/suggest-destination`: community/business submission form with tourism
  types, coordinates, mandatory source, duplicate flagging (same normalised
  name or <0.5 km), my-submissions list with statuses and reviewer notes.
  Tourists receive a clear 403.
- `/admin/submissions`: authority queue — approve (creates pending record +
  PostGIS point), under review, needs update, reject; every decision
  audit-logged and notified to the submitter.
- Reviews: `GET/POST /api/destinations/[slug]/reviews`; approved reviews
  public, writing needs sign-in, moderation before publishing.
- Saved collections via `/api/saved` (`collection` field).

## Reliability engine

Source type + confidence + last-updated + workflow status drive the public
reliability label. AI never declares verification; duplicate detection,
missing-field and data-quality signals assist reviewers, humans decide.

## Dataset

70 sourced destinations across all 7 provinces (45 Nepal-wide + 18 extra
Sudurpashchim + 7 original), licensed Wikimedia Commons photos with credit
and licence, coordinates and summaries from cited Wikipedia articles.
Records remain SAMPLE / NEEDS_CONFIRMATION pending field verification —
not marked verified. Famous spots without freely-licensed photos are listed
in the delivery report and await licensed media.

## Tests

66/66 unit tests (9 new): tourism-type mapping for all 70, search by
name/district/activity, combined filters, pagination without overlap,
most-saved/reviewed ordering from real counts, reliability labels incl.
outdated detection, nearby/related, duplicate detection, review/submission
validation incl. invalid coordinates and missing source.

## Honest limits

- Live database journeys (submission → approve, review → moderate, saved
  collections) need DATABASE_URL connected; APIs return honest 401/503
  until then. Verified signed-out behaviour and unit tests only.
- Image upload for submissions is URL-based; Supabase Storage upload with
  type/size validation exists for business evidence and is the pattern to
  extend to destination media in Phase 4.
- Accessibility, elevation, transport/accommodation/food/emergency fields
  exist but are unpopulated for seeded records — displayed as unconfirmed.

## Phase 4 recommendations (GIS and Smart Tourism Map)

1. Connect DATABASE_URL first; run the full verification checklist.
2. Destination media upload to Supabase Storage (reuse evidence bucket
   pattern: private staging, authority approval, then public gallery).
3. Map: province/district boundary layers (official shapefiles), route
   planning integration, offline map tiles for trail regions.
4. Field-verification programme for Sudurpashchim records with community
   members; promote SAMPLE → VERIFIED record by record with evidence.
5. Review moderation queue UI in the authority workspace.
