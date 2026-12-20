# TOURISM ONE

**One Platform. Every Destination. Smarter Journeys.**

TOURISM ONE is a Nepal-first intelligent tourism coordination platform connecting tourists, local tourism businesses, communities and tourism authorities. This repository contains Phase 1 plus the Phase 2 slices: a working public website, four role workspaces, verification workflow, GIS nearby search, Local Connect directory with enquiries, notifications, Nepali (EN/NE) interface, offline destination pages, licensed-media gallery, map clustering/layers, business evidence upload, itinerary sharing with constraint checks, and a data-quality dashboard. See `docs/DELIVERY_REPORT.md` for the full slice list and honest verification status.

> Honesty rule: destination and business records are labelled `SAMPLE` until field-verified; no official tourism statistics are invented. Live database/Auth/Gemini behaviour activates when the corresponding credentials are configured (see `docs/SUPABASE_SETUP.md`).

## Technology

- TypeScript, React and Next.js App Router
- Tailwind CSS with shadcn-style reusable UI primitives
- Lucide React icons
- Leaflet + OpenStreetMap
- Recharts
- Zod validation
- Prisma ORM with PostgreSQL and PostGIS fields
- Supabase Auth and Gemini integration boundaries
- Vitest, React Testing Library and Playwright

## Local development

Requirements: Node.js 20+ and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>.

The public site and role previews run without external credentials. To connect the database:

1. Create a PostgreSQL database with the PostGIS extension available.
2. Put real `DATABASE_URL` and `DIRECT_URL` values in `.env.local`.
3. Run `npm run db:generate`.
4. Run `npm run db:migrate` for a development migration, or apply the SQL in `prisma/migrations/`.
5. Run `npm run db:seed` to insert categories and the labelled SAMPLE destinations.

Never commit `.env.local` or service-role/API keys.

## Quality checks

```bash
npm run typecheck
npm test
npm run build
npm run start
# in another terminal, after installing Playwright browsers:
npx playwright install chromium
npm run test:e2e
```

## Main routes

| Area | Routes |
| --- | --- |
| Public | `/`, `/discover`, `/destinations/[slug]`, `/smart-map`, `/ai-trip-planner`, `/local-connect`, `/about` |
| Account | `/sign-in`, `/get-started` |
| Tourist | `/tourist` and module subroutes |
| Business | `/business` and module subroutes |
| Community | `/community` and module subroutes |
| Authority | `/admin` and module subroutes |
| API | `/api/health`, `/api/destinations`, `/api/destinations/[slug]`, `/api/reports`, `/api/trip-plan` |

## Documentation

- `docs/ARCHITECTURE.md` — modules, boundaries and data flow
- `docs/DESIGN_SYSTEM.md` — tokens and component standards
- `docs/PHASE_1_REPORT.md` — completed work, verification and pending integrations
- `docs/PHASE_2_PLAN.md` — recommended implementation sequence

## Data and media warning

Sample destination descriptions are general interface content. Coordinates, facilities, access notes and images must be replaced or verified with official/field sources and licensed media before public launch. Do not present sample counts as tourism statistics.
