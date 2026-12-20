import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthorityDb } from "@/modules/authentication/authority";
import { destinations } from "@/modules/destinations/data";
import { isValidCoordinate } from "@/modules/map/gis";

const importSchema = z.object({
  sourceName: z.string().trim().min(3).max(160),
  licence: z.string().trim().min(3).max(160),
  records: z.array(z.object({
    name: z.string().trim().min(2).max(160),
    district: z.string().trim().min(2).max(120),
    province: z.string().trim().min(2).max(120),
    latitude: z.number(),
    longitude: z.number(),
  })).min(1).max(500),
});

/** Controlled import step 1: validate + duplicate preview. Nothing is
 *  imported here; execution requires a separate authorized approval and
 *  never overwrites verified records blindly. */
export async function POST(request: Request) {
  const auth = await requireAuthorityDb();
  if (auth.error) return auth.error;
  const parsed = importSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid import payload.", issues: parsed.error.issues }, { status: 400 });
  }
  const existingNames = new Set(destinations.map((d) => d.name.toLowerCase()));
  const results = parsed.data.records.map((record) => ({
    name: record.name,
    validCoordinates: isValidCoordinate(record.latitude, record.longitude),
    possibleDuplicate: existingNames.has(record.name.toLowerCase()),
  }));
  return NextResponse.json({
    data: {
      sourceName: parsed.data.sourceName,
      licence: parsed.data.licence,
      total: results.length,
      invalidCoordinates: results.filter((r) => !r.validCoordinates).length,
      possibleDuplicates: results.filter((r) => r.possibleDuplicate).length,
      results,
      nextStep: "Preview only. Authorized approval is required before any import executes.",
    },
  });
}
