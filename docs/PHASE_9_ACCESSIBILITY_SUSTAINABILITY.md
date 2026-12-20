# TOURISM ONE — Phase 9: Sustainability, Accessibility, Inclusive Tourism

Built 2026-12-20 on Phase 1–8.

## Accessibility intelligence

- 14 attributes (step-free entrance, ramp, pathway, stair-free, accessible
  toilet/parking, widths, seating, signage, tactile, audio/visual,
  accommodation, transport, assistance).
- Three states only: available-evidenced, not-available-evidenced,
  unknown. Unknown is never treated as either.
- Evidence labels: Authority Verified, Source Supported, Business
  Provided, Community Reported, Needs Confirmation, Outdated.
- `/accessibility` page: profile lookup (accessible table with caption),
  assessment submission, responsible-travel guidance.
- `GET /api/accessibility/profile/[slug]`: approved assessments override
  unknown; completeness indicator with published methodology.
- `POST /api/accessibility/assessments`: signed-in, evidenced state only,
  human verification queue, authorities notified. DB check constraint
  allows only available/not-available.
- AI planner already boosts destinations with held accessibility notes and
  states unknown honestly; `inclusiveNote` formalises the wording.
- No destination is labelled fully accessible on partial data.

## Sustainability intelligence

- `GET /api/sustainability`: protected/conservation records held,
  community-linked business records, accessibility coverage, responsible
  travel guidance, sensitive-location policy, scoring policy.
- No composite sustainability/accessibility rating, certification, carbon
  figure, visitor limit or economic-benefit claim is invented.
- Precise endangered-species/habitat locations are never published.
- Environmental reports use the Phase 7 taxonomy + verification workflow.

## Digital accessibility

Visible `:focus-visible` outline, `prefers-reduced-motion` support,
semantic tables with captions, aria labels on controls, status/alert
roles on form feedback. Full WCAG 2.2 AA audit with assistive technology
remains NOT TESTED.

## Migration

`20261220090000_accessibility_phase9`: AccessibilityAssessment table,
indexes, RLS, state check constraint.

## Tests

97/97 unit tests (4 new): unknown-vs-unavailable, completeness
methodology, no-certification policy, inclusive-note honesty.

## Honest limits

- Attribute-level data starts at zero assessed — the system collects it
  through verified community assessments rather than inventing it.
- Accessible routing is not calculated by OSRM; the map never presents a
  normal walking route as wheelchair accessible.
- Carbon estimation is not implemented (no documented factor set chosen).
