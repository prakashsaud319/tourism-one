import { NextResponse } from "next/server";
import { getDb } from "@/services/database/client";
import { getDestination } from "@/modules/destinations/data";
import { checkItinerary } from "@/modules/trip-planner/constraints";

/** Public read-only shared itinerary. Only when the owner enabled sharing. */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const db = await getDb();
  if (!db) return NextResponse.json({ error: "Shared itineraries are not available yet." }, { status: 503 });
  const plan = await db.travelPlan.findFirst({
    where: { shareToken: token, isPublic: true },
    include: { destination: { select: { slug: true, name: true, district: true, province: true } } },
  });
  if (!plan) return NextResponse.json({ error: "This shared itinerary does not exist or sharing is off." }, { status: 404 });
  const itinerary = (plan.itinerary ?? {}) as { days?: number; outline?: string[] };
  const sample = plan.destination?.slug ? getDestination(plan.destination.slug) : undefined;
  const warnings = sample
    ? checkItinerary({ destination: sample, days: itinerary.days ?? 1, travellers: plan.travellers })
    : [];
  return NextResponse.json({
    data: {
      title: plan.title,
      travellers: plan.travellers,
      interests: plan.interests,
      days: itinerary.days ?? null,
      outline: itinerary.outline ?? [],
      destination: plan.destination,
      aiProvider: plan.aiProvider,
      warnings,
      updatedAt: plan.updatedAt,
    },
    note: "Shared read-only itinerary. Verify transport, weather, permits and opening arrangements with current local sources.",
  });
}
