import { NextResponse } from "next/server";
import { reportIsActive } from "@/modules/map/gis";
import { getDb } from "@/services/database/client";

/** Community geo-reports for the map layer, with verification labels and
 *  expiry. Empty (not invented) until reports exist in the database. */
export async function GET() {
  const db = await getDb();
  if (!db) {
    return NextResponse.json({
      data: [],
      note: "Community reports need the database connection; none are shown rather than invented.",
    });
  }
  const reports = await db.communityReport.findMany({
    where: { latitude: { not: null }, longitude: { not: null }, status: { not: "REJECTED" } },
    orderBy: { createdAt: "desc" },
    take: 200,
    select: {
      id: true, type: true, status: true, title: true, locationLabel: true,
      latitude: true, longitude: true, observedAt: true, expiresAt: true, createdAt: true, updatedAt: true,
    },
  });
  const data = reports
    .filter((r: any) => reportIsActive(r))
    .map((r: any) => ({
      ...r,
      latitude: Number(r.latitude), longitude: Number(r.longitude),
      label: r.status === "VERIFIED" ? "Verified" : "Community reported — not yet verified",
    }));
  return NextResponse.json({ data, meta: { count: data.length } });
}
