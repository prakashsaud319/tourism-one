import { NextResponse } from "next/server";
import { isValidCoordinate, mapOverpassElements, overpassQuery } from "@/modules/map/gis";

/**
 * Essential services from OpenStreetMap via the Overpass API (ODbL).
 * Real mapped records only — nothing is invented when OSM has no data.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const lat = Number(url.searchParams.get("lat"));
  const lng = Number(url.searchParams.get("lng"));
  const radiusKm = Math.min(Math.max(Number(url.searchParams.get("radiusKm") ?? 10) || 10, 1), 50);
  if (!isValidCoordinate(lat, lng)) {
    return NextResponse.json({ error: "Valid lat/lng are required." }, { status: 400 });
  }
  const endpoints = [
    process.env.OVERPASS_URL,
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
  ].filter(Boolean) as string[];
  let lastError: unknown = null;
  for (const endpoint of endpoints) {
   try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "TOURISM-ONE/1.0 (tourism-one-livid.vercel.app)",
        Accept: "application/json",
      },
      body: new URLSearchParams({ data: overpassQuery(lat, lng, radiusKm) }),
      signal: AbortSignal.timeout(25000),
    });
    if (!response.ok) throw new Error(`Overpass ${response.status}`);
    const payload = await response.json();
    const services = mapOverpassElements(payload.elements ?? []);
    return NextResponse.json({
      data: services,
      meta: {
        count: services.length, radiusKm, source: "OpenStreetMap contributors (ODbL) via Overpass API",
        note: services.length === 0
          ? "No essential services are mapped in OpenStreetMap within this radius. That means unmapped, not necessarily absent."
          : "Mapped locations only; contact details and opening status are not confirmed.",
      },
    });
   } catch (error) {
     lastError = error;
   }
  }
  void lastError;
  return NextResponse.json(
    { error: "OpenStreetMap service lookup unavailable right now.", data: [] },
    { status: 503 },
  );
}
