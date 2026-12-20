import { NextResponse } from "next/server";
import { getDestination } from "@/modules/destinations/data";
import { generateItinerary, type TravelPreferences } from "@/modules/ai/assistant-engine";
import { clientKey, rateLimit } from "@/modules/ai/rate-limit";
import { aiChatSchema } from "@/schemas/forms";

export async function POST(request: Request) {
  if (!rateLimit(`ai-itin:${clientKey(request)}`)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }
  const parsed = aiChatSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const selected = parsed.data.selectedSlugs
    .map((slug) => getDestination(slug))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));
  if (!selected.length) {
    return NextResponse.json({ error: "Select at least one real destination slug." }, { status: 400 });
  }
  const prefs = (parsed.data.preferences ?? { interests: [], accessibility: false, family: false, cheaper: false }) as TravelPreferences;
  return NextResponse.json({ data: generateItinerary(selected, prefs) });
}
