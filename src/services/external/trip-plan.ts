import { getDestination } from "@/modules/destinations/data";

export interface TripPlanInput {
  destinationSlug: string;
  days: number;
  travellers: number;
  interests?: string;
}
export interface TripPlanResult {
  outline: string[];
  source: "gemini" | "rule-based";
  note: string;
}

/** Transparent rule-based outline used whenever Gemini is unavailable. */
export function buildRuleBasedOutline(input: TripPlanInput): string[] {
  const destination = getDestination(input.destinationSlug);
  if (!destination) return [];
  const outline = Array.from({ length: input.days }, (_, index) => {
    if (index === 0) return `Day 1: Arrive, confirm local transport and conditions, then orient around ${destination.name}.`;
    if (index === input.days - 1 && input.days > 1)
      return `Day ${input.days}: Leave buffer time for weather or road changes, settle local payments, and depart responsibly.`;
    const experience = destination.experiences[(index - 1) % destination.experiences.length];
    return `Day ${index + 1}: Focus on ${experience.toLowerCase()}, with a local guide or community-approved host where available.`;
  });
  if (input.interests) outline.push(`Interest note: prioritise "${input.interests}" when verified listings become available.`);
  return outline;
}

/**
 * Gemini adapter. Grounds the model only in the destination record we hold,
 * and falls back to the rule-based outline on any failure. Never invents
 * prices, availability or statistics.
 */
export async function generateTripPlan(input: TripPlanInput): Promise<TripPlanResult> {
  const destination = getDestination(input.destinationSlug);
  if (!destination) return { outline: [], source: "rule-based", note: "Unknown destination." };
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      outline: buildRuleBasedOutline(input),
      source: "rule-based",
      note: "Gemini is not configured yet, so this outline uses transparent rules and sample destination data.",
    };
  }
  const model = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
  const prompt = [
    `Create a ${input.days}-day trip outline for ${input.travellers} traveller(s) visiting ${destination.name}, ${destination.district}, ${destination.province} Province, Nepal.`,
    `Known facts only: ${destination.summary} Experiences: ${destination.experiences.join(", ")}. Facilities: ${destination.facilities.join(", ")}. Season note: ${destination.bestSeason} Access note: ${destination.accessNote}`,
    input.interests ? `Traveller interests: ${input.interests}.` : "",
    "Rules: one line per day, starting with 'Day N:'. Do not invent prices, opening hours, availability or statistics. Remind the traveller to verify transport, weather and permits locally.",
  ].join("\n");
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        signal: AbortSignal.timeout(20000),
      },
    );
    if (!response.ok) throw new Error(`Gemini responded ${response.status}`);
    const payload = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
    const outline = text.split("\n").map((line) => line.trim()).filter(Boolean);
    if (!outline.length) throw new Error("Gemini returned no outline text");
    return { outline, source: "gemini", note: "Generated with Gemini from the destination record. Verify transport, weather, permits and opening arrangements locally." };
  } catch {
    return {
      outline: buildRuleBasedOutline(input),
      source: "rule-based",
      note: "Gemini could not be reached, so this outline uses transparent rules instead. Nothing was fabricated.",
    };
  }
}
