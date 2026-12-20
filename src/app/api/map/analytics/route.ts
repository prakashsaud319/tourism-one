import { NextResponse } from "next/server";
import { destinations } from "@/modules/destinations/data";

/** GIS coverage analytics from held records, with coverage caveats. */
export async function GET() {
  const byProvince: Record<string, number> = {};
  const byCategory: Record<string, number> = {};
  for (const d of destinations) {
    byProvince[d.province] = (byProvince[d.province] ?? 0) + 1;
    byCategory[d.category] = (byCategory[d.category] ?? 0) + 1;
  }
  const districts = new Set(destinations.map((d) => d.district));
  return NextResponse.json({
    data: {
      totalDestinations: destinations.length,
      districtsCovered: districts.size,
      byProvince, byCategory,
      verifiedCount: destinations.filter((d) => d.verificationStatus === "VERIFIED").length,
    },
    note: "Counts describe records held in TOURISM ONE, not the whole country. Low counts mean incomplete coverage, not absence of tourism.",
  });
}
