# TOURISM ONE — Phase 4: GIS and Smart Tourism Map

Built 2026-12-20 on Phase 1–3. Nothing rebuilt.

## Map interface (`/smart-map`)

- Leaflet + OpenStreetMap, three basemaps (Streets OSM, Terrain
  OpenTopoMap, Satellite Esri) with attribution.
- Layers, independently toggleable: Destinations (category-coloured
  markers), Local businesses, Essential services (OpenStreetMap),
  Community reports. Legend included.
- Marker clustering with counts and click-to-zoom; popups link to Phase 3
  destination pages and Google Maps directions; clicking a marker opens a
  selected-place panel with straight-line distance from the user.
- Debounced-style search, category chips, province filter, fit-to-places,
  photo cards synced with filters.
- Nearby search: browser geolocation (permission-based, denial handled,
  location never stored or shared) or manual coordinates, radius
  5–500 km, nearest-first straight-line distances labelled as such.
- Road route panel: origin (destination or my location) → destination,
  route geometry drawn on the map.

## Routing (real provider)

`GET /api/map/route` uses OSRM over OpenStreetMap data
(`OSRM_BASE_URL` configurable for a self-hosted instance). Distance and
duration come only from the provider; no-route returns 404, provider
failure 503 — never an invented estimate. Every result carries the note
that current road condition/closures/safety are not confirmed.
Verified live: Mahendranagar → Dhangadhi ≈ 58.9 km by road.

## Essential services (real OSM data)

`GET /api/map/services?lat&lng&radiusKm` queries the Overpass API for
hospitals, clinics/health posts, pharmacies, police, tourist information,
bus stations and airports (ODbL, attributed). Unnamed OSM records are
labelled unnamed; an empty result says "unmapped, not necessarily absent".
Nothing is fabricated.

## Community geo-reports

Reports accept latitude/longitude and an expiry (`expiresInDays`).
`GET /api/map/reports` serves active geo-reports with verification labels
("Verified" vs "Community reported — not yet verified"); rejected and
expired reports are excluded. The map layer renders them amber with the
label in the popup. Submission still requires sign-in; authority review
uses the existing verification queue.

## PostGIS

Migration `20261220050000_gis_phase4`: `CommunityReport.expiresAt`, GiST
indexes on destination and report geography(Point, 4326) columns,
latitude/longitude range constraints, status/expiry index.
Spatial operations in use: `ST_DWithin` + `ST_Distance` (nearby),
`ST_Intersects` with `ST_MakeEnvelope` (viewport bounding-box loading via
`GET /api/map/viewport?bbox=minLng,minLat,maxLng,maxLat`), `ST_MakePoint`
(point sync on create/approve). WGS84 / SRID 4326 throughout; geography
type for metre-accurate distances.

## GIS analytics

`GET /api/map/analytics`: destinations by province and category, districts
covered, verified count — with the explicit caveat that counts describe
records held, not the whole country.

## Tests

72/72 unit tests (6 new): coordinate validation, bbox parsing/containment,
bounded Overpass query construction, OSM element mapping without invented
names, OSRM response mapping (provider distance/time, geometry order,
no-route null), category colours, report expiry/status activity.

## Honest limits

- PostGIS paths (nearby/viewport/reports) run when DATABASE_URL is
  connected; until then the same endpoints answer from the labelled sample
  set and say so. Live PostGIS execution NOT TESTED.
- Essential-services and routing depend on public OSM infrastructure
  (Overpass/OSRM demo servers) with fair-use limits; self-host or use a
  commercial provider before heavy production traffic.
- No administrative boundary polygons yet (needs official shapefiles);
  accessibility layer awaits confirmed accessibility data.
- Business markers without verified coordinates remain labelled as shown
  near their linked destination.

## Phase 5 readiness

Destination coordinates, nearby/route/services APIs and the reliability
labels are the grounding layer for the AI Travel Assistant: the planner
can cite real distances, real services and verification status instead of
generating them.
