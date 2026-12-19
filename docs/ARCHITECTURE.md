# TOURISM ONE Architecture

## Product boundary

TOURISM ONE is one modular monolith in Phase 1. A single Next.js application keeps deployment and development simple while module boundaries allow services to be extracted later when scale or team structure justifies it.

```text
Public website ─┐
Tourist app ────┤
Business portal ┼─ Shared UI + role configuration
Community ──────┤         │
Authority ──────┘         ▼
                    API routes / services
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
         PostgreSQL     Supabase      Gemini
          + PostGIS       Auth       (Phase 2)
```

## Source layout

```text
src/
  app/                 Routes: public, account, four workspaces, API
  components/
    ui/                Shadcn-style primitives
    layout/            Header, footer, page hero
    destinations/      Cards, discovery, save behaviour
    dashboards/        Shared workspace shell and module content
    forms/             Auth and trip-planner forms
    map/               Leaflet client boundary
  modules/
    authentication/    Role definitions and access rule
    destinations/      Phase 1 sample repository and search logic
    businesses/        Reserved business domain boundary
    community/         Reserved community domain boundary
    tourism/           Reserved cross-domain tourism logic
  services/
    database/          Prisma client factory
    external/          Supabase/Gemini status and adapter boundaries
    api/               Reserved typed API client boundary
  schemas/             Zod input contracts
  config/              Central application configuration
  types/               Shared domain types
prisma/                PostgreSQL/PostGIS schema and migrations
tests/                 Unit, component and Playwright tests
```

## Rules

1. Presentation components do not own business rules.
2. External providers sit behind `src/services/external`.
3. Database access goes through Prisma; credentials come only from environment variables.
4. Every publishable tourism record carries source, verification status and update metadata.
5. Sample data stays visibly labelled and is never counted as verified operational data.
6. Role routes are previews while `NEXT_PUBLIC_DEMO_MODE=true`; production must enforce Supabase session + database role checks server-side.

## API behaviour in Phase 1

- `GET /api/health` reports configuration status without exposing secrets.
- `GET /api/destinations` validates search parameters and returns labelled sample data.
- `GET /api/destinations/[slug]` returns one labelled sample record or 404.
- `POST /api/reports` validates with Zod. Without a database it returns `503 DATABASE_NOT_CONFIGURED`; it never fabricates a saved report.

## Spatial design

Destination, business and community-report tables store decimal latitude/longitude for simple reads plus PostGIS `geography(Point, 4326)` fields for distance, radius and regional queries. The initial migration enables PostGIS and adds GiST indexes for those geography columns.
