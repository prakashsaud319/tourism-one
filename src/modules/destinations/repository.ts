import { destinations, getDestination, searchDestinations } from "./data";
import type { Destination } from "@/types/domain";

export interface DestinationResult {
  data: Destination[];
  source: "database" | "phase-1-sample";
  verified: boolean;
}

/**
 * Destination repository: the single read path for destination records.
 * When DATABASE_URL is configured it reads through Prisma; otherwise it
 * serves the clearly labelled Phase 1 sample records. Callers always learn
 * which source answered, so sample data is never presented as verified.
 */
export async function listDestinations(query = "", category = "All"): Promise<DestinationResult> {
  if (process.env.DATABASE_URL) {
    try {
      const { getPrisma } = await import("@/services/database/prisma");
      const prisma = getPrisma() as unknown as {
        destination: { findMany: (args: unknown) => Promise<Array<Record<string, unknown>>> };
      } | null;
      if (prisma) {
        const rows = await prisma.destination.findMany({
          where: {
            ...(category !== "All" ? { category: { name: category } } : {}),
            ...(query
              ? {
                  OR: [
                    { name: { contains: query, mode: "insensitive" } },
                    { district: { contains: query, mode: "insensitive" } },
                    { province: { contains: query, mode: "insensitive" } },
                  ],
                }
              : {}),
          },
          include: { category: true, images: { orderBy: { sortOrder: "asc" }, take: 1 } },
          orderBy: { name: "asc" },
        });
        return { data: rows.map(mapRow), source: "database", verified: rows.every((r) => r.verificationStatus === "VERIFIED") };
      }
    } catch {
      // Fall through to sample data; the source label keeps this honest.
    }
  }
  return { data: searchDestinations(query, category), source: "phase-1-sample", verified: false };
}

export async function findDestination(slug: string): Promise<{ data: Destination | null; source: "database" | "phase-1-sample" }> {
  if (process.env.DATABASE_URL) {
    try {
      const { getPrisma } = await import("@/services/database/prisma");
      const prisma = getPrisma() as unknown as {
        destination: { findUnique: (args: unknown) => Promise<Record<string, unknown> | null> };
      } | null;
      if (prisma) {
        const row = await prisma.destination.findUnique({
          where: { slug },
          include: { category: true, images: { orderBy: { sortOrder: "asc" }, take: 1 } },
        });
        return { data: row ? mapRow(row) : null, source: "database" };
      }
    } catch {
      // fall through
    }
  }
  return { data: getDestination(slug) ?? null, source: "phase-1-sample" };
}

function mapRow(row: Record<string, unknown>): Destination {
  const category = row.category as { name?: string } | undefined;
  const images = row.images as Array<{ url?: string; credit?: string }> | undefined;
  const sample = destinations.find((d) => d.slug === row.slug);
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    district: String(row.district),
    province: String(row.province),
    category: category?.name ?? "Destination",
    summary: String(row.summary),
    description: String(row.description),
    imageUrl: images?.[0]?.url ?? sample?.imageUrl ?? "",
    imageSource: images?.[0]?.credit ?? sample?.imageSource ?? "",
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    facilities: (row.facilities as string[]) ?? [],
    experiences: (row.experiences as string[]) ?? [],
    bestSeason: String(row.bestSeason ?? ""),
    accessNote: String(row.accessNote ?? ""),
    source: String(row.source),
    verificationStatus: (row.verificationStatus as Destination["verificationStatus"]) ?? "PENDING",
    lastUpdated: row.updatedAt instanceof Date ? row.updatedAt.toISOString().slice(0, 10) : String(row.updatedAt ?? ""),
    featured: sample?.featured ?? false,
    municipality: (row.municipality as string) ?? undefined,
    alternativeNames: (row.alternativeNames as string[]) ?? [],
    tourismTypes: (row.tourismTypes as string[]) ?? [],
    sourceType: (row.sourceType as string) ?? undefined,
    sourceUrl: (row.sourceUrl as string) ?? undefined,
    elevationM: (row.elevationM as number) ?? null,
    significance: (row.significance as string) ?? undefined,
    recommendedDuration: (row.recommendedDuration as string) ?? undefined,
    transportInfo: (row.transportInfo as string) ?? undefined,
    accommodationInfo: (row.accommodationInfo as string) ?? undefined,
    foodInfo: (row.foodInfo as string) ?? undefined,
    emergencyInfo: (row.emergencyInfo as string) ?? undefined,
    accessibilityInfo: (row.accessibilityInfo as string) ?? undefined,
    confidenceLevel: (row.confidenceLevel as string) ?? undefined,
    workflowStatus: (row.workflowStatus as string) ?? undefined,
  };
}

import { nearbyFromList } from "./geo";

/**
 * Nearby destinations within a radius. Uses PostGIS ST_DWithin against the
 * geography column when the database is configured; otherwise computes
 * haversine distances over the labelled sample set.
 */
export async function nearbyDestinations(latitude: number, longitude: number, radiusKm: number) {
  if (process.env.DATABASE_URL) {
    try {
      const { getDb } = await import("@/services/database/client");
      const db = await getDb();
      if (db) {
        const rows = await db.$queryRawUnsafe(
          `SELECT d."id", d."name", d."slug", d."district", d."province",
                  d."latitude"::float AS latitude, d."longitude"::float AS longitude,
                  d."verificationStatus"::text AS "verificationStatus",
                  ROUND((ST_Distance(d."location", ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography) / 1000)::numeric, 1)::float AS "distanceKm"
           FROM "Destination" d
           WHERE d."location" IS NOT NULL
             AND ST_DWithin(d."location", ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography, $3)
           ORDER BY "distanceKm" ASC`,
          latitude, longitude, radiusKm * 1000,
        );
        return { data: rows, source: "postgis" as const };
      }
    } catch {
      // fall through to labelled sample computation
    }
  }
  return { data: nearbyFromList(destinations, { latitude, longitude }, radiusKm), source: "sample-haversine" as const };
}
