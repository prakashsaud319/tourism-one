import { NextResponse } from "next/server";
import { z } from "zod";
import { nearbyDestinations } from "@/modules/destinations/repository";

const querySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radiusKm: z.coerce.number().min(1).max(500).default(100),
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const parsed = querySchema.safeParse({
    lat: url.searchParams.get("lat"),
    lng: url.searchParams.get("lng"),
    radiusKm: url.searchParams.get("radiusKm") ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Provide lat (-90..90), lng (-180..180) and optional radiusKm (1..500)." }, { status: 400 });
  }
  const { lat, lng, radiusKm } = parsed.data;
  const result = await nearbyDestinations(lat, lng, radiusKm);
  return NextResponse.json({
    data: result.data,
    source: result.source,
    origin: { lat, lng },
    radiusKm,
    note: result.source === "postgis"
      ? "Distances computed with PostGIS ST_Distance on the geography column."
      : "Distances computed over labelled SAMPLE destinations; connect the database for PostGIS queries.",
  });
}
