import { haversineKm } from "@/modules/destinations/intelligence";

/**
 * Phase 7 AI-assisted review: suggestions only. Nothing here approves,
 * publishes or rejects — a human reviewer always decides.
 */

export const REPORT_TAXONOMY: Record<string, string[]> = {
  "Road and transport": [
    "Road damage", "Road blockage", "Temporary road closure",
    "Trail condition", "Transport disruption", "Bridge or access issue",
  ],
  "Destination information": [
    "Missing destination information", "Incorrect location",
    "Changed visitor facilities", "Temporary destination closure",
    "Updated local access information", "Missing nearby attractions",
  ],
  "Environmental concerns": [
    "Waste accumulation", "Pollution", "Environmental damage",
    "Conservation concerns", "Trail cleanliness", "Water-quality concerns",
  ],
  "Tourism facilities": [
    "Damaged public facilities", "Missing signage", "Accessibility barriers",
    "Public toilet issues", "Drinking-water facility issues",
    "Visitor-information facility problems",
  ],
  "Local events and culture": [
    "Cultural festivals", "Local events", "Community tourism activities",
    "Traditional experiences", "Local heritage information",
  ],
};

export const REPORT_CATEGORIES = Object.values(REPORT_TAXONOMY).flat();

const CATEGORY_KEYWORDS: Array<[string, string[]]> = [
  ["Road blockage", ["blocked", "blockage", "landslide", "closed road"]],
  ["Road damage", ["pothole", "road damage", "broken road", "damaged road"]],
  ["Trail condition", ["trail", "footpath", "steps damaged"]],
  ["Waste accumulation", ["waste", "garbage", "litter", "trash"]],
  ["Pollution", ["pollution", "polluted", "smoke", "sewage"]],
  ["Accessibility barriers", ["wheelchair", "ramp", "accessible", "stairs only"]],
  ["Missing signage", ["signage", "sign board", "no sign"]],
  ["Public toilet issues", ["toilet", "restroom"]],
  ["Drinking-water facility issues", ["drinking water", "water tap", "no water"]],
  ["Cultural festivals", ["festival", "jatra", "mela", "celebration"]],
  ["Temporary destination closure", ["closed", "closure", "not open"]],
  ["Incorrect location", ["wrong location", "wrong pin", "coordinates wrong"]],
];

export function suggestCategory(title: string, details: string): string | null {
  const text = `${title} ${details}`.toLowerCase();
  for (const [category, keywords] of CATEGORY_KEYWORDS) {
    if (keywords.some((k) => text.includes(k))) return category;
  }
  return null;
}

export interface SubmissionLike {
  id?: string;
  title: string;
  details: string;
  category?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  locationLabel?: string;
  evidenceUrls?: string[];
  createdAt?: string | Date;
  expiresAt?: string | Date | null;
}

export interface ReviewSuggestion {
  suggestedCategory: string | null;
  missingInformation: string[];
  possibleDuplicates: string[];
  contradictionWarnings: string[];
  priority: "high" | "normal" | "low";
  explanation: string;
  disclaimer: string;
}

const HIGH_PRIORITY = new Set([
  "Road blockage", "Temporary road closure", "Bridge or access issue",
  "Temporary destination closure", "Environmental damage",
]);

export function reviewAssist(
  submission: SubmissionLike,
  existing: SubmissionLike[],
  linkedDestination?: { name: string; latitude: number; longitude: number } | null,
  now = new Date(),
): ReviewSuggestion {
  const suggestedCategory = submission.category ?? suggestCategory(submission.title, submission.details);
  const missing: string[] = [];
  if (submission.latitude == null || submission.longitude == null) missing.push("Map coordinates");
  if (!submission.evidenceUrls?.length) missing.push("Supporting evidence (photo or source)");
  if (submission.details.trim().length < 80) missing.push("More detail for verification");
  if (!suggestedCategory) missing.push("Report category");

  const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9 ]/g, "").split(/\s+/).filter(Boolean);
  const words = new Set(norm(submission.title));
  const duplicates = existing
    .filter((other) => other.id !== submission.id)
    .filter((other) => {
      const otherWords = norm(other.title);
      const overlap = otherWords.filter((w) => words.has(w)).length;
      const titleSimilar = otherWords.length > 0 && overlap / otherWords.length >= 0.6;
      const near = submission.latitude != null && other.latitude != null &&
        haversineKm(submission.latitude, submission.longitude!, other.latitude, other.longitude!) < 1;
      return titleSimilar && (near || other.locationLabel === submission.locationLabel);
    })
    .map((other) => other.id ?? other.title);

  const contradictions: string[] = [];
  if (linkedDestination && submission.latitude != null && submission.longitude != null) {
    const distance = haversineKm(
      submission.latitude, submission.longitude,
      linkedDestination.latitude, linkedDestination.longitude,
    );
    if (distance > 50) {
      contradictions.push(
        `Coordinates are ${distance} km from linked destination ${linkedDestination.name} — check the pin.`,
      );
    }
  }
  if (submission.expiresAt && new Date(submission.expiresAt).getTime() < now.getTime()) {
    contradictions.push("This report's validity period has already expired.");
  }

  const priority = suggestedCategory && HIGH_PRIORITY.has(suggestedCategory)
    ? "high"
    : duplicates.length || contradictions.length
      ? "normal"
      : "low";

  return {
    suggestedCategory,
    missingInformation: missing,
    possibleDuplicates: duplicates,
    contradictionWarnings: contradictions,
    priority,
    explanation:
      `Category ${suggestedCategory ? `suggested as "${suggestedCategory}"` : "could not be suggested"} from the text. ` +
      `${missing.length} missing item(s), ${duplicates.length} possible duplicate(s), ` +
      `${contradictions.length} contradiction warning(s). Priority ${priority}.`,
    disclaimer: "AI suggestion only — not proof of accuracy. A human reviewer makes the final decision.",
  };
}

export function contributorLevel(approved: number): string {
  if (approved >= 10) return "Verified information contributor";
  if (approved >= 3) return "Active local contributor";
  if (approved >= 1) return "Community contributor";
  return "New contributor";
}

export function eventState(
  event: { startDate: string | Date; endDate: string | Date; status: string },
  now = new Date(),
): "upcoming" | "ongoing" | "completed" | "pending-review" {
  if (event.status !== "APPROVED") return "pending-review";
  const start = new Date(event.startDate).getTime();
  const end = new Date(event.endDate).getTime();
  if (now.getTime() < start) return "upcoming";
  if (now.getTime() > end) return "completed";
  return "ongoing";
}
