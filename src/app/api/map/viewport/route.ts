import { NextResponse } from "next/server";
import { destinations } from "@/modules/destinations/data";
import { sampleBusinesses } from "@/modules/businesses/data";
import { inBBox, parseBBox } from "@/modules/map/gis";
import { getDb } from "@/services/database/client";

/** Bounding-box loading: only features inside the current map viewport.
 *  PostGIS ST_Intersects when the database is connected. */
export async function GET(request: Request) {
  const box = parseBBox(new URL(request.url).searchParams.get("bbox"));
  if (!box) {
    return NextResponse.json({ error: "bbox=minLng,minLat,maxLng,maxLat is required." }, { status: 400 });
  }
  const db = await getDb();
  if (db) {
    try {
      const rows = await db.$queryRawUnsafe(
        `SELECT d."id", d."name", d."slug", d."district", d."province",
                d."latitude"::float AS latitude, d."longitude"::float AS longitude,
                d."verificationStatus"::text AS "verificationStatus"
         FROM "Destination" d
         WHERE d."location" IS NOT NULL
           AND ST_Intersects(d."location", ST_MakeEnvelope($1, $2, $3, $4, 4326)::geography)
         ORDER BY d."name" ASC LIMIT 500`,
        box.minLng, box.minLat, box.maxLng, box.maxLat,
      );
      return NextResponse.json({ data: rows, meta: { count: (rows as unknown[]).length, source: "postgis" } });
    } catch {
      // fall through to labelled sample computation
    }
  }
  const data = destinations
    .filter((d) => inBBox(d, box))
    .map((d) => ({
      id: d.id, name: d.name, slug: d.slug, district: d.district, province: d.province,
      latitude: d.latitude, longitude: d.longitude, verificationStatus: d.verificationStatus,
    }));
  return NextResponse.json({
    data,
    meta: { count: data.length, source: "phase-1-sample", businessesInView: sampleBusinesses.length },
  });
}
