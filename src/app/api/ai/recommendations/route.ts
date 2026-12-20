import { NextResponse } from "next/server";
import { destinations } from "@/modules/destinations/data";
import { parsePreferences, recommendDestinations, type TravelPreferences } from "@/modules/ai/assistant-engine";
import { clientKey, rateLimit } from "@/modules/ai/rate-limit";
import { aiChatSchema } from "@/schemas/forms";

export async function POST(request: Request) {
  if (!rateLimit(`ai-rec:${clientKey(request)}`)) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }
  const parsed = aiChatSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const prefs = parsePreferences(parsed.data.message, destinations, parsed.data.preferences as TravelPreferences | undefined);
  return NextResponse.json({ data: recommendDestinations(destinations, prefs, 8), preferences: prefs });
}
