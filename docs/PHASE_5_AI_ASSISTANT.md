# TOURISM ONE — Phase 5: AI Travel Assistant and Intelligent Trip Planner

Built 2026-12-20 on Phase 1–4. Nothing rebuilt.

## Assistant (`/assistant`)

Conversational interface with welcome message, example requests, follow-up
support ("make it cheaper", "add one more nature destination", "remove the
last destination", "add one more day"), recommendation cards with reasons
and reliability labels, day-by-day itinerary, sequenced trip map, budget
panel, save-trip (account) with honest sign-in messaging.

## Engine (`src/modules/ai/assistant-engine.ts`, pure + tested)

- **Preference parsing**: days, budget NPR, travellers, interests (nature,
  adventure, culture, religious, wildlife, photography, food, community,
  relaxation), province, named destination, start location, month,
  family/accessibility/cheaper flags; conversation context preserved.
- **Follow-up questions** only for missing essentials.
- **Recommendations**: transparent rule scoring over real catalogue records
  (interest-type match, requested place/region, family pace, cheaper
  categories, accessibility only when recorded — otherwise an explicit
  "NOT been confirmed" warning). Every card shows reasons, season,
  reliability, verification status, source, last updated.
- **Itinerary**: nearest-neighbour geographic ordering, arrival/explore/
  buffer-departure structure, Phase 3 constraint warnings (remote-short,
  monsoon, winter altitude, large party, sample record), straight-line
  feasibility distance labelled as such.
- **Budget**: totals only from user-entered (or future business/confirmed)
  prices, min/max, per-person and group, unknown categories listed and
  excluded — never estimated silently. NPR default.

## AI provider

Gemini is the configured provider (`GEMINI_API_KEY`, `GEMINI_MODEL`,
server-side only). Retrieval-grounded: the model receives only retrieved
records and may write a 2–3 sentence explanation; output is length-checked,
retrieved text is sanitised against prompt injection, and any failure
falls back to the rule-based explanation with the provider named in the UI.
The model never writes to the database and cannot approve facts.
**Live Gemini NOT TESTED** — no API key configured yet.

## APIs

- `POST /api/ai/chat` — parse → retrieve → recommend → itinerary → explain
- `POST /api/ai/recommendations`
- `POST /api/ai/itinerary/generate`
- `POST /api/ai/budget/calculate`
- Existing `/api/trip-plans` for save/list/share (ownership enforced)

All Zod-validated, message size capped, per-IP rate limited (30/min),
usage logged to `AIUsageLog` (endpoint/provider/char counts only — no
message content) when the database is connected. Migration
`20261220060000_ai_phase5`.

## Tests

81/81 unit tests (9 new): NL parsing, context follow-ups, missing-question
logic, recommendation grounding + reasons, accessibility honesty, itinerary
day count/geography, remote warnings, budget known/unknown separation,
prompt-injection sanitising, rate limiting.

## Honest limits

- No live Gemini until `GEMINI_API_KEY` is added to Vercel env.
- Save/share journeys need sign-in + DATABASE_URL to prove end-to-end.
- Budget has no held prices yet (entry fees, hotels, fares) — by design it
  refuses to invent them; business-provided prices arrive with Phase 6.
- Trip map shows sequence with dashed straight lines; road geometry comes
  from the Smart Map OSRM route panel.

## Phase 6 readiness

Business services with prices (Phase 6) plug into the budget calculator as
"business-provided" items and into recommendations as nearby services.
