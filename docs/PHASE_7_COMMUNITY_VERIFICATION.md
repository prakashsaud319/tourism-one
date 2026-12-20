# TOURISM ONE — Phase 7: Community Reporting and Verification

Built 2026-12-20 on Phase 1–6. Existing reports, destination suggestions,
verification queue, notifications and map report layer reused and extended.

## Reporting taxonomy

27 report categories in 5 groups (Road and transport, Destination
information, Environmental concerns, Tourism facilities, Local events and
culture). Reports store `category`; coordinates and expiry already stored
from Phase 4; sign-in required; suspended accounts blocked.

## New modules

- **Community events** (`/events`): submit festivals/programmes with dates,
  organizer, mandatory source; invalid date ranges rejected in schema and
  DB check; only APPROVED upcoming/ongoing events public; past events never
  shown as upcoming.
- **Incorrect-information corrections** (`/report-incorrect?slug=...`,
  linked from every destination page): target record + field + correction +
  evidence; original record unchanged until an authorized reviewer approves;
  authorities notified.
- **Contributor activity** (`GET /api/community/contributions`): totals by
  type/status from real records; recognition levels based on approved
  contributions only.
- **Verification history + AI suggestions**
  (`GET /api/admin/verification-history`, authority only): decision history
  plus per-report AI review suggestions.

## AI-assisted review (suggestions only)

`src/modules/community/review-assist.ts`: category suggestion from text,
missing-information detection (coordinates, evidence, detail, category),
duplicate detection (title similarity + proximity), contradiction warnings
(coordinates far from linked destination, expired validity), priority
(high for blockages/closures/environmental damage). Every output carries:
"AI suggestion only — not proof of accuracy. A human reviewer makes the
final decision." AI cannot approve, publish or reject anything.

## Verification integrity

- Users cannot verify their own submissions (authority-only queue).
- Community suggestions create PENDING records, never verified ones.
- Every decision writes VerificationRecord/AuditLog and notifies the
  submitter in-app (email/push not configured — not claimed).
- Rejected/expired reports excluded from the public map layer; unverified
  reports labelled "Community reported — not yet verified".

## Migration

`20261220080000_community_phase7`: report category column, CommunityEvent
and InformationCorrection tables with date/coordinate checks, indexes, RLS.

## Tests

88/88 unit tests (5 new): taxonomy, category suggestion, duplicate/
missing/contradiction/priority assist, event states, expiry, event and
correction validation, contributor levels.

## Honest limits

- Full submit → review → approve journeys need DATABASE_URL + accounts.
- Evidence is note/URL based; image upload reuses the private evidence
  bucket pattern but has no dedicated report-photo UI yet.
- Reviewer assignment and submission comments are not built; the queue,
  history and notifications cover the core workflow.
