# TOURISM ONE — Phase 8: Authority Intelligence Dashboard

Built 2026-12-20 on Phase 1–7. Existing admin analytics, data-quality
scoring and map analytics reused; this phase adds the intelligence layer.

## Dashboard (`/admin/intelligence`)

KPI cards (destinations, verified, sample, districts, provinces,
businesses), province filter, bar charts (province, top districts,
category, business category), reliability panel with per-type freshness
rules, coverage-gap panel, accessibility/sustainability panel, and an
"Ask the data" insight box. Every number names scope + source; sample
records are labelled SAMPLE, never official statistics.

## Engine (`src/modules/analytics/intelligence.ts`)

Pure, tested computations over held records: KPIs, geographic grouping,
reliability counts, platform coverage gaps (labelled "missing records do
not prove facilities do not exist"), accessibility unknown-vs-recorded,
nature/conservation record counts, freshness rules per data type
(road 7d, business contact 180d, facilities 365d, historical 1095d),
verification performance (average/median review hours, pending age,
definition stated), grounded insight answers, CSV export builder.

## APIs

- `GET /api/analytics/overview?province=&question=` — overview + database
  counts when connected + grounded insight answer.
- `GET /api/analytics/export?format=csv|json&province=` — export with
  title, generated date, scope, source, limitations; no private contacts
  or reviewer notes.
- `POST /api/admin/data-import/validate` — authority-only controlled
  import preview: source + licence required, coordinate validation,
  duplicate detection; nothing imports without separate approval.
- Existing authority analytics (`/api/admin/analytics`) remains the
  restricted operational view.

## Tests

93/93 unit tests (5 new): KPI correctness against the 70-record catalogue,
province filtering, insight grounding, CSV safety, freshness and
verification-performance maths.

## Honest limits

- Analytics describe held SAMPLE records until verified data replaces them;
  trend charts need historical records and are not invented.
- PDF/XLSX export not built (CSV + JSON are); no economic-impact,
  revenue or visitor statistics exist or are claimed.
- Import execution step is intentionally approval-gated and not automated.
