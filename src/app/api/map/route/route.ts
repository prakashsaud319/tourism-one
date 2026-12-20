import { NextResponse } from "next/server";
import { isValidCoordinate, mapOsrmResponse } from "@/modules/map/gis";

/**
 * Real road routing via the public OSRM demo server (OpenStreetMap data).
 * Distance/time come only from the provider; failures return an honest
 * unavailable state, never an invented estimate.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const fromLat = Number(url.searchParams.get("fromLat"));
  const fromLng = Number(url.searchParams.get("fromLng"));
  const toLat = Number(url.searchParams.get("toLat"));
  const toLng = Number(url.searchParams.get("toLng"));
  if (!isValidCoordinate(fromLat, fromLng) || !isValidCoordinate(toLat, toLng)) {
    return NextResponse.json({ error: "Valid fromLat/fromLng/toLat/toLng are required." }, { status: 400 });
  }
  const base = process.env.OSRM_BASE_URL ?? "https://router.project-osrm.org";
  try {
    const response = await fetch(
      `${base}/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`,
      { signal: AbortSignal.timeout(20000), headers: { "User-Agent": "TOURISM-ONE/1.0 (tourism-one-livid.vercel.app)" } },
    );
    if (!response.ok) throw new Error(`OSRM ${response.status}`);
    const payload = await response.json();
    const route = mapOsrmResponse(payload);
    if (!route) {
      return NextResponse.json(
        { error: "No road route found between these points.", provider: "OSRM (OpenStreetMap routing)" },
        { status: 404 },
      );
    }
    return NextResponse.json({ data: route });
  } catch {
    return NextResponse.json(
      { error: "Routing provider unavailable right now. No estimate has been invented.", provider: "OSRM (OpenStreetMap routing)" },
      { status: 503 },
    );
  }
}
