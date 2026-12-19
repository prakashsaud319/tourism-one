# Recommended Phase 2 Plan

## Sprint 1 — Identity and database

1. Provision PostgreSQL + PostGIS (Supabase or equivalent).
2. Apply Prisma migrations and seed categories plus reviewed destination records.
3. Connect Supabase Auth, session middleware and server-side role enforcement.
4. Replace sample destination reads with repository functions backed by Prisma.
5. Add row-level authorization tests for all four roles.

## Sprint 2 — Verification workflow

1. Business onboarding and evidence upload.
2. Community report persistence, photo evidence and moderation states.
3. Authority verification queue with approve/reject/request-evidence actions.
4. Audit log writes for every verification decision.
5. Notifications for reporters and business owners.

## Sprint 3 — GIS and local connect

1. PostGIS radius/nearby queries for businesses and facilities.
2. Map clustering, category layers and road-condition overlays.
3. Verified business directory with enquiry workflow.
4. Accessibility and language filters.
5. Licensed destination media library with credits and expiry tracking.

## Sprint 4 — AI planning and intelligence

1. Gemini adapter with grounded destination/business context only.
2. Itinerary saving, sharing and constraint checks.
3. Authority analytics from verified platform events.
4. Data-quality dashboard: stale records, missing sources, unresolved reports.
5. Nepali language support and offline-friendly destination pages.

## Launch gates

- Replace sample records and images with verified/licensed content.
- Legal review of privacy, terms, content licensing and tourism regulations.
- Accessibility audit, performance budget and security review.
- Backup/restore test and incident-response ownership.
