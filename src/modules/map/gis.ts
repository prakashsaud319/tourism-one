/** Phase 4 GIS helpers: validation, viewport, routing and service mapping. */

export interface LatLng {
  lat: number;
  lng: number;
}

export function isValidCoordinate(lat: number, lng: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

export interface BBox {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export function parseBBox(raw: string | null): BBox | null {
  if (!raw) return null;
  const parts = raw.split(",").map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) return null;
  const [minLng, minLat, maxLng, maxLat] = parts;
  if (!isValidCoordinate(minLat, minLng) || !isValidCoordinate(maxLat, maxLng)) return null;
  if (minLat > maxLat || minLng > maxLng) return null;
  return { minLat, maxLat, minLng, maxLng };
}

export function inBBox(point: { latitude: number; longitude: number }, box: BBox): boolean {
  return (
    point.latitude >= box.minLat && point.latitude <= box.maxLat &&
    point.longitude >= box.minLng && point.longitude <= box.maxLng
  );
}

export const ESSENTIAL_SERVICE_TYPES = [
  { key: "hospital", label: "Hospital", osm: 'node["amenity"="hospital"]' },
  { key: "clinic", label: "Clinic / health post", osm: 'node["amenity"~"clinic|doctors"]' },
  { key: "pharmacy", label: "Pharmacy", osm: 'node["amenity"="pharmacy"]' },
  { key: "police", label: "Police", osm: 'node["amenity"="police"]' },
  { key: "tourist-info", label: "Tourist information", osm: 'node["tourism"="information"]' },
  { key: "bus-station", label: "Bus station", osm: 'node["amenity"="bus_station"]' },
  { key: "airport", label: "Airport", osm: 'node["aeroway"="aerodrome"]' },
] as const;

export function overpassQuery(lat: number, lng: number, radiusKm: number): string {
  const radiusM = Math.round(Math.min(Math.max(radiusKm, 1), 50) * 1000);
  const clauses = ESSENTIAL_SERVICE_TYPES.map(
    (t) => `${t.osm}(around:${radiusM},${lat},${lng});`,
  ).join("");
  return `[out:json][timeout:25];(${clauses});out body 200;`;
}

export interface EssentialService {
  id: string;
  name: string;
  type: string;
  latitude: number;
  longitude: number;
  source: "OpenStreetMap";
}

export function mapOverpassElements(elements: Array<Record<string, any>>): EssentialService[] {
  const labelFor = (tags: Record<string, string>) => {
    if (tags.amenity === "hospital") return "Hospital";
    if (tags.amenity === "clinic" || tags.amenity === "doctors") return "Clinic / health post";
    if (tags.amenity === "pharmacy") return "Pharmacy";
    if (tags.amenity === "police") return "Police";
    if (tags.tourism === "information") return "Tourist information";
    if (tags.amenity === "bus_station") return "Bus station";
    if (tags.aeroway === "aerodrome") return "Airport";
    return "Essential service";
  };
  return elements
    .filter((el) => typeof el.lat === "number" && typeof el.lon === "number")
    .map((el) => ({
      id: `osm-${el.type}-${el.id}`,
      name: el.tags?.name ?? el.tags?.["name:en"] ?? `${labelFor(el.tags ?? {})} (unnamed in OpenStreetMap)`,
      type: labelFor(el.tags ?? {}),
      latitude: el.lat,
      longitude: el.lon,
      source: "OpenStreetMap" as const,
    }));
}

export interface RouteResult {
  provider: "OSRM (OpenStreetMap routing)";
  distanceKm: number;
  durationMinutes: number;
  geometry: Array<[number, number]>; // [lat, lng] for Leaflet
  note: string;
}

export function mapOsrmResponse(payload: any): RouteResult | null {
  const route = payload?.routes?.[0];
  if (!route || typeof route.distance !== "number" || typeof route.duration !== "number") return null;
  const coords: Array<[number, number]> = (route.geometry?.coordinates ?? []).map(
    ([lng, lat]: [number, number]) => [lat, lng] as [number, number],
  );
  return {
    provider: "OSRM (OpenStreetMap routing)",
    distanceKm: Math.round((route.distance / 1000) * 10) / 10,
    durationMinutes: Math.round(route.duration / 60),
    geometry: coords,
    note: "Road route estimate from OpenStreetMap data. It does not confirm current road condition, closures or safety.",
  };
}

export const CATEGORY_COLORS: Record<string, string> = {
  "National Park": "#1d5c3a",
  "Wildlife Reserve": "#2e7d4f",
  "Conservation Area": "#3f8f5f",
  Lake: "#2b6cb0",
  River: "#3182ce",
  Mountain: "#6b4f2a",
  Heritage: "#9c4221",
  Temple: "#b7791f",
  "Sacred Landscape": "#975a16",
  Town: "#4a5568",
  "City & Lake": "#2c5282",
};

export function categoryColor(category: string): string {
  return CATEGORY_COLORS[category] ?? "#123524";
}

export function reportIsActive(
  report: { status: string; expiresAt?: string | Date | null },
  now = new Date(),
): boolean {
  if (report.status === "REJECTED") return false;
  if (report.expiresAt && new Date(report.expiresAt).getTime() < now.getTime()) return false;
  return true;
}
