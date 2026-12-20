import { NextResponse } from "next/server";
import { sampleBusinesses } from "@/modules/businesses/data";
import { getDestination } from "@/modules/destinations/data";
import { haversineKm } from "@/modules/destinations/intelligence";
import { isValidCoordinate } from "@/modules/map/gis";
import { getDb } from "@/services/database/client";

/** Nearby verified businesses. PostGIS ST_DWithin when connected. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const lat = Number(url.searchParams.get("lat"));
  const lng = Number(url.searchParams.get("lng"));
  const radiusKm = Math.min(Math.max(Number(url.searchParams.get("radiusKm") ?? 25) || 25, 1), 200);
  if (!isValidCoordinate(lat, lng)) {
    return NextResponse.json({ error: "Valid lat/lng are required." }, { status: 400 });
  }
  const db = await getDb();
  if (db) {
    try {
      const rows = await db.$queryRawUnsafe(
        `SELECT b."id", b."name", b."slug", b."district", b."province",
                b."latitude"::float AS latitude, b."longitude"::float AS longitude,
                ROUND((ST_Distance(b."location", ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography) / 1000)::numeric, 1)::float AS "distanceKm"
         FROM "Business" b
         WHERE b."location" IS NOT NULL AND b."verificationStatus" = 'VERIFIED'
           AND ST_DWithin(b."location", ST_SetSRID(ST_MakePoint($2, $1), 4326)::geography, $3)
         ORDER BY "distanceKm" ASC LIMIT 100`,
        lat, lng, radiusKm * 1000,
      );
      return NextResponse.json({ data: rows, meta: { source: "postgis", radiusKm } });
    } catch {
      // fall through to labelled sample computation
    }
  }
  const data = sampleBusinesses
    .map((b) => {
      const linked = b.destinationSlug ? getDestination(b.destinationSlug) : undefined;
      if (!linked) return null;
      return {
        id: b.id, name: b.name, slug: b.slug, category: b.category,
        district: b.district, province: b.province, verificationStatus: b.verificationStatus,
        distanceKm: haversineKm(lat, lng, linked.latitude, linked.longitude),
        coordinateSource: "shown near linked destination (sample)",
      };
    })
    .filter((b): b is NonNullable<typeof b> => Boolean(b) && b!.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
  return NextResponse.json({ data, meta: { source: "sample-haversine", radiusKm } });
}
