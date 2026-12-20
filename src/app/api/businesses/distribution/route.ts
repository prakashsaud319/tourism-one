import { NextResponse } from "next/server";
import { sampleBusinesses } from "@/modules/businesses/data";
import { getDb } from "@/services/database/client";

/** Business distribution analytics with coverage caveats. */
export async function GET() {
  const db = await getDb();
  if (db) {
    try {
      const [byCategory, byProvince, byStatus] = await Promise.all([
        db.business.groupBy({ by: ["categoryId"], _count: { _all: true } }),
        db.business.groupBy({ by: ["province"], _count: { _all: true } }),
        db.business.groupBy({ by: ["verificationStatus"], _count: { _all: true } }),
      ]);
      return NextResponse.json({
        data: { byCategory, byProvince, byStatus },
        source: "database",
        note: "Counts describe listings held in TOURISM ONE, not economic impact.",
      });
    } catch {
      // fall through
    }
  }
  const byCategory: Record<string, number> = {};
  const byProvince: Record<string, number> = {};
  for (const b of sampleBusinesses) {
    byCategory[b.category] = (byCategory[b.category] ?? 0) + 1;
    byProvince[b.province] = (byProvince[b.province] ?? 0) + 1;
  }
  return NextResponse.json({
    data: { byCategory, byProvince, total: sampleBusinesses.length },
    source: "sample",
    note: "SAMPLE listings only — not actual business distribution or economic impact.",
  });
}
