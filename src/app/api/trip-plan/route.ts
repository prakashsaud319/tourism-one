import { NextResponse } from "next/server";
import { tripPlanSchema } from "@/schemas/forms";
import { generateTripPlan } from "@/services/external/trip-plan";
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = tripPlanSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed.", issues: parsed.error.issues }, { status: 400 });
  const result = await generateTripPlan(parsed.data);
  if (!result.outline.length) return NextResponse.json({ error: "Unknown destination." }, { status: 404 });
  return NextResponse.json({ data: result });
}
