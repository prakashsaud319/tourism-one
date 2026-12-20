import { NextResponse } from "next/server";
import { destinations, getDestination } from "@/modules/destinations/data";
import {
  generateItinerary, missingQuestions, parsePreferences, recommendDestinations,
  sanitizeRetrievedText, type TravelPreferences,
} from "@/modules/ai/assistant-engine";
import { clientKey, rateLimit } from "@/modules/ai/rate-limit";
import { aiChatSchema } from "@/schemas/forms";
import { getDb } from "@/services/database/client";
import { sampleBusinesses } from "@/modules/businesses/data";

/**
 * Retrieval-grounded assistant: parse preferences, retrieve real destination
 * records, score transparently, build the itinerary from those records.
 * Gemini (when configured) may only write a short explanation over the
 * retrieved facts; output is length-checked and never writes to the database.
 */
export async function POST(request: Request) {
  if (!rateLimit(`ai-chat:${clientKey(request)}`)) {
    return NextResponse.json({ error: "Too many requests. Please wait a minute." }, { status: 429 });
  }
  const parsed = aiChatSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid message." }, { status: 400 });
  }
  const { message, preferences, selectedSlugs } = parsed.data;
  const prefs: TravelPreferences = parsePreferences(message, destinations, preferences as TravelPreferences | undefined);

  // Follow-up edits
  let selected = selectedSlugs
    .map((slug) => getDestination(slug))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));
  const lower = message.toLowerCase();
  if (/remove (the )?last/.test(lower) && selected.length) selected = selected.slice(0, -1);

  const recommendations = recommendDestinations(destinations, prefs, 5);
  if (!selected.length) {
    selected = recommendations
      .slice(0, Math.max(1, Math.min(prefs.days ?? 3, 4)))
      .map((r) => getDestination(r.slug)!)
      .filter(Boolean);
  } else if (/add (one more|another)/.test(lower)) {
    const extra = recommendations.find((r) => !selected.some((d) => d.slug === r.slug));
    if (extra) selected = [...selected, getDestination(extra.slug)!];
  }

  const itinerary = prefs.days ? generateItinerary(selected, prefs) : null;
  const questions = missingQuestions(prefs);

  let explanation = "";
  let provider = "rule-based";
  let providerError: string | null = null;
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && recommendations.length) {
    try {
      const models = process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL] : ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash", "gemini-2.0-flash-lite", "gemini-1.5-flash"];
      const facts = recommendations
        .map((r) => `${r.name} (${r.district}, ${r.province}): ${sanitizeRetrievedText(r.summary)} Status: ${r.verificationStatus}. Reasons: ${r.reasons.join("; ")}`)
        .join("\n");
      for (const model of models) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify({
            contents: [{ parts: [{ text:
              `You are the TOURISM ONE travel assistant. The traveller said: "${sanitizeRetrievedText(message)}".\n` +
              `Retrieved destination records (the ONLY facts you may use):\n${facts}\n` +
              "Write 2-3 friendly sentences recommending from these records only. " +
              "Do not invent prices, opening hours, availability, road conditions or statistics. " +
              "Mention that records need confirmation where status is not VERIFIED.",
            }] }],
          }),
          signal: AbortSignal.timeout(20000),
        },
      );
      if (!response.ok) providerError = `gemini-http-${response.status}`;
      if (response.ok) {
        const payload = await response.json();
        const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof text === "string" && text.length > 0 && text.length < 1500) {
          explanation = text.trim();
          provider = `gemini (${model})`;
        }
      }
      if (explanation) break;
      }
    } catch {
      providerError = "gemini-request-failed";
    }
  }
  if (!explanation) {
    explanation = recommendations.length
      ? `Based on real catalogue records, start with ${recommendations[0].name} in ${recommendations[0].district}, ${recommendations[0].province}. ${recommendations[0].reasons.join(". ")}. Record status: ${recommendations[0].verificationStatus} — confirm details locally before travelling.`
      : "I could not match that to destinations in the catalogue yet. Tell me a region, your days and interests, and I will search the real records.";
  }

  const db = await getDb();
  if (db) {
    await db.aIUsageLog.create({
      data: { endpoint: "/api/ai/chat", provider, inputChars: message.length, outputChars: explanation.length },
    }).catch(() => null);
  }

  return NextResponse.json({
    data: {
      reply: explanation,
      provider,
      providerError,
      preferences: prefs,
      questions,
      recommendations,
      itinerary,
      selectedSlugs: selected.map((d) => d.slug),
      businesses: /homestay|hotel|restaurant|guide|accommodation|stay|food|transport|agency/.test(lower)
        ? sampleBusinesses
            .filter((b) =>
              (!prefs.province || b.province === prefs.province) &&
              (!prefs.destinationSlug || b.destinationSlug === prefs.destinationSlug ||
                recommendations.some((r) => r.slug === b.destinationSlug)))
            .map((b) => ({
              name: b.name, slug: b.slug, category: b.category, district: b.district,
              province: b.province, verificationStatus: b.verificationStatus,
              profilePath: `/local-connect/${b.slug}`,
              note: "Sample listing; availability and prices are not held and are never invented.",
            }))
        : [],
      reliabilityNote: "Recommendations come from held destination records with their verification status shown. Prices, availability, opening hours and road conditions are not held and are never invented.",
    },
  });
}
