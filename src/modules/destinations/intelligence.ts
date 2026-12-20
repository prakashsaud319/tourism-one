import type { Destination } from "@/types/domain";

export const TOURISM_TYPES = [
  "Natural tourism",
  "Cultural tourism",
  "Religious tourism",
  "Adventure tourism",
  "Historical tourism",
  "Wildlife tourism",
  "Ecotourism",
  "Rural tourism",
  "Community-based tourism",
  "Recreational tourism",
  "Educational tourism",
  "Other destinations",
] as const;

const CATEGORY_TYPES: Record<string, string[]> = {
  "National Park": ["Natural tourism", "Wildlife tourism", "Ecotourism"],
  "Wildlife Reserve": ["Natural tourism", "Wildlife tourism", "Ecotourism"],
  "Conservation Area": ["Natural tourism", "Ecotourism"],
  Lake: ["Natural tourism", "Recreational tourism"],
  Mountain: ["Natural tourism", "Adventure tourism"],
  Heritage: ["Cultural tourism", "Historical tourism"],
  Temple: ["Religious tourism", "Cultural tourism"],
  "Sacred Landscape": ["Religious tourism", "Natural tourism"],
  Town: ["Rural tourism", "Community-based tourism", "Cultural tourism"],
  "City & Lake": ["Recreational tourism", "Cultural tourism"],
  River: ["Natural tourism", "Adventure tourism"],
};

export function tourismTypesFor(destination: Pick<Destination, "category" | "tourismTypes">): string[] {
  if (destination.tourismTypes?.length) return destination.tourismTypes;
  return CATEGORY_TYPES[destination.category] ?? ["Other destinations"];
}

export type ReliabilityLabel =
  | "Verified"
  | "Community reported"
  | "Business supplied"
  | "Needs confirmation"
  | "Outdated information";

export function reliabilityLabel(destination: Destination, now = new Date()): ReliabilityLabel {
  if (destination.verificationStatus === "VERIFIED") {
    const updated = new Date(destination.lastUpdated).getTime();
    if (!Number.isNaN(updated) && now.getTime() - updated > 365 * 24 * 60 * 60 * 1000) {
      return "Outdated information";
    }
    return "Verified";
  }
  if (destination.sourceType === "COMMUNITY") return "Community reported";
  if (destination.sourceType === "LOCAL_BUSINESS") return "Business supplied";
  return "Needs confirmation";
}

export function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(bLat - aLat);
  const dLng = rad(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(6371 * 2 * Math.asin(Math.sqrt(h)) * 10) / 10;
}

export function nearbyDestinations(
  all: Destination[],
  origin: Destination,
  limit = 4,
): Array<Destination & { distanceKm: number }> {
  return all
    .filter((d) => d.slug !== origin.slug)
    .map((d) => ({ ...d, distanceKm: haversineKm(origin.latitude, origin.longitude, d.latitude, d.longitude) }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

export function relatedDestinations(all: Destination[], origin: Destination, limit = 4): Destination[] {
  const originTypes = new Set(tourismTypesFor(origin));
  return all
    .filter((d) => d.slug !== origin.slug)
    .map((d) => ({
      d,
      score:
        (d.category === origin.category ? 3 : 0) +
        (d.province === origin.province ? 2 : 0) +
        tourismTypesFor(d).filter((t) => originTypes.has(t)).length,
    }))
    .sort((a, b) => b.score - a.score || a.d.name.localeCompare(b.d.name))
    .slice(0, limit)
    .map((x) => x.d);
}

export interface DestinationQuery {
  q?: string;
  province?: string;
  district?: string;
  category?: string;
  tourismType?: string;
  facility?: string;
  season?: string;
  sort?: "relevance" | "alphabetical" | "recent" | "most-saved" | "most-reviewed";
  page?: number;
  pageSize?: number;
}

export interface DestinationStats {
  savedCount?: number;
  reviewCount?: number;
  averageRating?: number | null;
}

export function queryDestinations(
  all: Destination[],
  query: DestinationQuery,
  stats: Record<string, DestinationStats> = {},
): { data: Array<Destination & DestinationStats>; total: number; page: number; pageSize: number; pages: number } {
  const q = (query.q ?? "").trim().toLowerCase();
  const filtered = all.filter((d) => {
    const haystack = [
      d.name, d.district, d.province, d.municipality ?? "", d.category,
      ...tourismTypesFor(d), ...d.experiences, ...(d.alternativeNames ?? []),
    ].join(" ").toLowerCase();
    return (
      (!q || haystack.includes(q)) &&
      (!query.province || query.province === "All" || d.province === query.province) &&
      (!query.district || query.district === "All" || d.district === query.district) &&
      (!query.category || query.category === "All" || d.category === query.category) &&
      (!query.tourismType || query.tourismType === "All" || tourismTypesFor(d).includes(query.tourismType)) &&
      (!query.facility || query.facility === "All" || d.facilities.some((f) => f.toLowerCase().includes(query.facility!.toLowerCase()))) &&
      (!query.season || query.season === "All" || d.bestSeason.toLowerCase().includes(query.season.toLowerCase()))
    );
  });
  const withStats = filtered.map((d) => ({ ...d, tourismTypes: tourismTypesFor(d), ...(stats[d.slug] ?? {}) }));
  const relevance = (d: Destination) => {
    if (!q) return d.featured ? 1 : 0;
    const name = d.name.toLowerCase();
    return (name === q ? 100 : name.startsWith(q) ? 50 : name.includes(q) ? 25 : 0) + (d.featured ? 1 : 0);
  };
  switch (query.sort ?? "relevance") {
    case "alphabetical":
      withStats.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "recent":
      withStats.sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated));
      break;
    case "most-saved":
      withStats.sort((a, b) => (b.savedCount ?? 0) - (a.savedCount ?? 0) || a.name.localeCompare(b.name));
      break;
    case "most-reviewed":
      withStats.sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0) || a.name.localeCompare(b.name));
      break;
    default:
      withStats.sort((a, b) => relevance(b) - relevance(a) || a.name.localeCompare(b.name));
  }
  const pageSize = Math.min(Math.max(query.pageSize ?? 12, 1), 60);
  const pages = Math.max(1, Math.ceil(withStats.length / pageSize));
  const page = Math.min(Math.max(query.page ?? 1, 1), pages);
  return {
    data: withStats.slice((page - 1) * pageSize, page * pageSize),
    total: withStats.length,
    page,
    pageSize,
    pages,
  };
}

/** Duplicate detection assist: same normalised name or very close coordinates. */
export function findPossibleDuplicates(
  all: Destination[],
  candidate: { name: string; latitude: number; longitude: number },
): Destination[] {
  const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9]/g, "");
  return all.filter(
    (d) =>
      norm(d.name) === norm(candidate.name) ||
      haversineKm(candidate.latitude, candidate.longitude, d.latitude, d.longitude) < 0.5,
  );
}
