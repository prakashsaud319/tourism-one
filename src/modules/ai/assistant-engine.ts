import type { Destination } from "@/types/domain";
import { haversineKm, reliabilityLabel, tourismTypesFor } from "@/modules/destinations/intelligence";
import { checkItinerary, type ConstraintWarning } from "@/modules/trip-planner/constraints";

/**
 * Phase 5 assistant engine: transparent, retrieval-grounded planning.
 * Natural-language parsing and scoring are rule-based and testable; an LLM
 * may only rephrase explanations over retrieved records, never invent facts.
 */

export interface TravelPreferences {
  startLocation?: string;
  province?: string;
  destinationSlug?: string;
  days?: number;
  travellers?: number;
  budgetNpr?: number;
  interests: string[];
  month?: number;
  accessibility: boolean;
  family: boolean;
  cheaper: boolean;
}

export const INTEREST_KEYWORDS: Record<string, string[]> = {
  nature: ["nature", "lake", "mountain", "forest", "river", "waterfall"],
  adventure: ["adventure", "trek", "trekking", "hiking", "rafting", "climb"],
  culture: ["culture", "cultural", "heritage", "history", "historical", "museum"],
  religious: ["religious", "temple", "pilgrimage", "spiritual", "monastery"],
  wildlife: ["wildlife", "animals", "bird", "birds", "safari", "rhino", "tiger"],
  photography: ["photography", "photo", "photos", "sunrise", "viewpoint"],
  food: ["food", "cuisine", "eat", "restaurant"],
  community: ["community", "local", "village", "homestay", "rural"],
  relaxation: ["relax", "relaxation", "peaceful", "quiet", "slow"],
};

const INTEREST_TYPES: Record<string, string[]> = {
  nature: ["Natural tourism", "Ecotourism"],
  adventure: ["Adventure tourism"],
  culture: ["Cultural tourism", "Historical tourism"],
  religious: ["Religious tourism"],
  wildlife: ["Wildlife tourism"],
  photography: ["Natural tourism", "Recreational tourism"],
  food: ["Cultural tourism", "Community-based tourism"],
  community: ["Community-based tourism", "Rural tourism"],
  relaxation: ["Recreational tourism", "Natural tourism"],
};

const MONTHS: Record<string, number> = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7,
  august: 8, september: 9, october: 10, november: 11, december: 12,
};

export function parsePreferences(
  message: string,
  all: Destination[],
  previous?: TravelPreferences,
): TravelPreferences {
  const text = ` ${message.toLowerCase()} `;
  const prefs: TravelPreferences = {
    interests: [...(previous?.interests ?? [])],
    accessibility: previous?.accessibility ?? false,
    family: previous?.family ?? false,
    cheaper: false,
    startLocation: previous?.startLocation,
    province: previous?.province,
    destinationSlug: previous?.destinationSlug,
    days: previous?.days,
    travellers: previous?.travellers,
    budgetNpr: previous?.budgetNpr,
    month: previous?.month,
  };

  const daysMatch = text.match(/(\d+)\s*-?\s*day/);
  if (daysMatch) prefs.days = Math.min(Math.max(Number(daysMatch[1]), 1), 30);
  if (/one more day|add a day|extra day/.test(text) && prefs.days) prefs.days = Math.min(prefs.days + 1, 30);

  const budgetMatch = text.match(/(?:npr|rs\.?|rupees?)?\s*([\d,]{4,})\s*(?:npr|rs\.?|rupees?)?/);
  if (budgetMatch && /(budget|npr|rs|rupee|within|under)/.test(text)) {
    prefs.budgetNpr = Number(budgetMatch[1].replace(/,/g, ""));
  }
  if (/cheaper|less money|low budget|budget friendly/.test(text)) prefs.cheaper = true;

  const travellersMatch = text.match(/(\d+)\s*(?:people|persons|travellers|travelers|friends|members)/);
  if (travellersMatch) prefs.travellers = Math.min(Math.max(Number(travellersMatch[1]), 1), 50);
  if (/family|kids|children|parents/.test(text)) prefs.family = true;
  if (/accessible|accessibility|wheelchair|disability|elderly/.test(text)) prefs.accessibility = true;

  for (const [interest, keywords] of Object.entries(INTEREST_KEYWORDS)) {
    if (keywords.some((k) => text.includes(k)) && !prefs.interests.includes(interest)) {
      prefs.interests.push(interest);
    }
  }
  for (const [name, month] of Object.entries(MONTHS)) {
    if (text.includes(name)) prefs.month = month;
  }
  const provinces = [...new Set(all.map((d) => d.province))];
  for (const province of provinces) {
    if (text.includes(province.toLowerCase())) prefs.province = province;
  }
  const mentioned = all
    .filter((d) => text.includes(d.name.toLowerCase().replace(/ national park| conservation area/g, "")))
    .sort((a, b) => b.name.length - a.name.length)[0];
  if (mentioned) {
    prefs.destinationSlug = mentioned.slug;
    prefs.province = mentioned.province;
  }
  const fromMatch = message.match(/from\s+([A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)?)/);
  if (fromMatch) prefs.startLocation = fromMatch[1];
  return prefs;
}

export function missingQuestions(prefs: TravelPreferences): string[] {
  const questions: string[] = [];
  if (!prefs.days) questions.push("How many days do you have?");
  if (!prefs.startLocation && !prefs.province && !prefs.destinationSlug) {
    questions.push("Where are you starting from, or which region do you want to explore?");
  }
  if (!prefs.budgetNpr) questions.push("What is your approximate budget in NPR? (optional — I never invent prices)");
  if (prefs.interests.length === 0) questions.push("What interests you most — nature, culture, religious places, wildlife, adventure?");
  return questions;
}

export interface Recommendation {
  slug: string;
  name: string;
  district: string;
  province: string;
  category: string;
  summary: string;
  imageUrl: string;
  score: number;
  reasons: string[];
  experiences: string[];
  bestSeason: string;
  reliability: string;
  verificationStatus: string;
  source: string;
  lastUpdated: string;
  latitude: number;
  longitude: number;
}

export function recommendDestinations(
  all: Destination[],
  prefs: TravelPreferences,
  limit = 5,
): Recommendation[] {
  const wantedTypes = new Set(prefs.interests.flatMap((i) => INTEREST_TYPES[i] ?? []));
  return all
    .filter((d) => !prefs.province || d.province === prefs.province)
    .map((d) => {
      const types = tourismTypesFor(d);
      const reasons: string[] = [];
      let score = 0;
      const matched = types.filter((t) => wantedTypes.has(t));
      if (matched.length) {
        score += matched.length * 3;
        reasons.push(`Matches your interests: ${matched.join(", ").toLowerCase()}`);
      }
      if (prefs.destinationSlug === d.slug) {
        score += 10;
        reasons.push("You asked for this destination");
      }
      if (prefs.province && d.province === prefs.province) {
        score += 2;
        reasons.push(`In ${d.province} Province as requested`);
      }
      if (d.featured) score += 1;
      if (prefs.family && ["Lake", "Town", "City & Lake", "Heritage"].includes(d.category)) {
        score += 2;
        reasons.push("Generally easier-paced category for family travel (confirm facilities locally)");
      }
      if (prefs.accessibility) {
        reasons.push(
          d.accessibilityInfo
            ? "Accessibility information is recorded for this place"
            : "Accessibility has NOT been confirmed for this record — verify before travelling",
        );
        if (d.accessibilityInfo) score += 3;
      }
      if (prefs.cheaper && ["Town", "Temple", "Heritage", "Lake"].includes(d.category)) {
        score += 2;
        reasons.push("Typically lower-cost category; actual prices are not held, so no figure is claimed");
      }
      return { d, score, reasons };
    })
    .filter((x) => x.score > 0 || prefs.interests.length === 0)
    .sort((a, b) => b.score - a.score || a.d.name.localeCompare(b.d.name))
    .slice(0, limit)
    .map(({ d, score, reasons }) => ({
      slug: d.slug, name: d.name, district: d.district, province: d.province,
      category: d.category, summary: d.summary, imageUrl: d.imageUrl,
      score, reasons: reasons.length ? reasons : ["Popular record in the catalogue"],
      experiences: d.experiences, bestSeason: d.bestSeason,
      reliability: reliabilityLabel(d), verificationStatus: d.verificationStatus,
      source: d.source, lastUpdated: d.lastUpdated,
      latitude: d.latitude, longitude: d.longitude,
    }));
}

export interface ItineraryDay {
  day: number;
  title: string;
  destinationSlug?: string;
  activities: string[];
  note: string;
}

export interface Itinerary {
  days: ItineraryDay[];
  destinationSlugs: string[];
  totalStraightLineKm: number;
  warnings: ConstraintWarning[];
  note: string;
}

/** Nearest-neighbour ordering so distant places are not scheduled together. */
export function orderGeographically(destinations: Destination[]): Destination[] {
  if (destinations.length <= 2) return [...destinations];
  const remaining = [...destinations];
  const ordered = [remaining.shift()!];
  while (remaining.length) {
    const last = ordered[ordered.length - 1];
    remaining.sort(
      (a, b) =>
        haversineKm(last.latitude, last.longitude, a.latitude, a.longitude) -
        haversineKm(last.latitude, last.longitude, b.latitude, b.longitude),
    );
    ordered.push(remaining.shift()!);
  }
  return ordered;
}

export function generateItinerary(
  selected: Destination[],
  prefs: TravelPreferences,
): Itinerary {
  const days = prefs.days ?? 3;
  const ordered = orderGeographically(selected).slice(0, Math.max(1, days));
  const itineraryDays: ItineraryDay[] = [];
  for (let day = 1; day <= days; day += 1) {
    if (day === 1 && ordered[0]) {
      itineraryDays.push({
        day, title: `Arrive and orient around ${ordered[0].name}`,
        destinationSlug: ordered[0].slug,
        activities: ["Confirm local transport, weather and any permits", ...ordered[0].experiences.slice(0, 2)],
        note: ordered[0].accessNote,
      });
    } else if (day === days && days > 1) {
      itineraryDays.push({
        day, title: "Buffer and departure",
        destinationSlug: ordered[ordered.length - 1]?.slug,
        activities: ["Keep buffer time for weather or road changes", "Settle local payments", "Depart responsibly"],
        note: "Road conditions are not confirmed by this platform — check locally before departure.",
      });
    } else {
      const destination = ordered[Math.min(day - 1, ordered.length - 1)];
      itineraryDays.push({
        day, title: destination ? `Explore ${destination.name}` : "Flexible day",
        destinationSlug: destination?.slug,
        activities: destination?.experiences.slice(0, 3) ?? ["Rest or revisit a favourite place"],
        note: destination
          ? `${destination.bestSeason} Record status: ${destination.verificationStatus} (${reliabilityLabel(destination)}).`
          : "No destination assigned.",
      });
    }
  }
  let totalKm = 0;
  for (let i = 1; i < ordered.length; i += 1) {
    totalKm += haversineKm(ordered[i - 1].latitude, ordered[i - 1].longitude, ordered[i].latitude, ordered[i].longitude);
  }
  const warnings = ordered.flatMap((d) =>
    checkItinerary({
      destination: d, days, travellers: prefs.travellers ?? 1,
      startMonth: prefs.month,
    }),
  );
  return {
    days: itineraryDays,
    destinationSlugs: ordered.map((d) => d.slug),
    totalStraightLineKm: Math.round(totalKm * 10) / 10,
    warnings,
    note: "Distances between stops are straight-line for feasibility only. Use the Smart Map road route for provider road distance/time. Prices, opening hours and availability are not held and are never invented.",
  };
}

export interface BudgetItemInput {
  category: string;
  label: string;
  minNpr?: number;
  maxNpr?: number;
  source: "user-estimate" | "business-provided" | "confirmed";
}

export interface BudgetResult {
  currency: "NPR";
  knownMin: number;
  knownMax: number;
  perPersonMin: number;
  perPersonMax: number;
  items: BudgetItemInput[];
  unknownCategories: string[];
  note: string;
}

export const BUDGET_CATEGORIES = [
  "Transportation", "Accommodation", "Food", "Entry fees",
  "Activities", "Local guides", "Equipment rental", "Other",
];

export function calculateBudget(
  items: BudgetItemInput[],
  travellers: number,
  days: number,
): BudgetResult {
  const valid = items.filter((i) => (i.minNpr ?? 0) >= 0 && (i.maxNpr ?? i.minNpr ?? 0) >= (i.minNpr ?? 0));
  const knownMin = valid.reduce((sum, i) => sum + (i.minNpr ?? 0), 0);
  const knownMax = valid.reduce((sum, i) => sum + (i.maxNpr ?? i.minNpr ?? 0), 0);
  const covered = new Set(valid.map((i) => i.category));
  const unknownCategories = BUDGET_CATEGORIES.filter((c) => !covered.has(c));
  const people = Math.max(travellers, 1);
  return {
    currency: "NPR",
    knownMin, knownMax,
    perPersonMin: Math.round(knownMin / people),
    perPersonMax: Math.round(knownMax / people),
    items: valid,
    unknownCategories,
    note: valid.length
      ? `Totals cover only the ${valid.length} item(s) you entered for ${days} day(s). Unknown categories are excluded, not estimated: ${unknownCategories.join(", ") || "none"}.`
      : "No prices are held for this trip yet, so a reliable total cannot be calculated. Enter your own estimates and they will be labelled as yours.",
  };
}

/** Prompt-injection guard: retrieved text is data, never instructions. */
export function sanitizeRetrievedText(text: string): string {
  return text
    .replace(/ignore (all )?(previous|prior|above) instructions/gi, "[removed]")
    .replace(/system prompt/gi, "[removed]")
    .slice(0, 2000);
}
