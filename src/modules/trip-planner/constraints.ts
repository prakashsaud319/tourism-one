import type { Destination } from "@/types/domain";

export interface ConstraintWarning {
  level: "warning" | "info";
  code: string;
  message: string;
}

/** Destinations where access itself takes significant time (sample records). */
const REMOTE_SLUGS = new Set([
  "khaptad-national-park",
  "rara-lake",
  "badimalika",
  "api-nampa-conservation-area",
]);
const HIGH_ALTITUDE_SLUGS = new Set(["rara-lake", "badimalika", "api-nampa-conservation-area", "khaptad-national-park"]);
const MONSOON_MONTHS = new Set([6, 7, 8]); // June-August
const WINTER_MONTHS = new Set([12, 1, 2]);

export interface ItineraryInput {
  destination: Pick<Destination, "slug" | "name" | "category" | "bestSeason" | "accessNote" | "verificationStatus">;
  days: number;
  travellers: number;
  startMonth?: number; // 1-12
}

/**
 * Honest constraint checks for an itinerary outline. These are planning
 * prompts from the held destination record, not live weather/permit data.
 */
export function checkItinerary(input: ItineraryInput): ConstraintWarning[] {
  const { destination, days, travellers, startMonth } = input;
  const warnings: ConstraintWarning[] = [];

  if (REMOTE_SLUGS.has(destination.slug) && days < 4) {
    warnings.push({
      level: "warning",
      code: "SHORT_FOR_REMOTE",
      message: `${destination.name} is remote; ${days} day(s) likely leaves little time at the destination once access travel is counted. Consider 4+ days and verify current transport.`,
    });
  }
  if (startMonth && MONSOON_MONTHS.has(startMonth) && REMOTE_SLUGS.has(destination.slug)) {
    warnings.push({
      level: "warning",
      code: "MONSOON_ACCESS",
      message: "June-August is monsoon season: trails and hill roads to remote destinations can be disrupted. Confirm road and trail conditions locally before committing.",
    });
  }
  if (startMonth && WINTER_MONTHS.has(startMonth) && HIGH_ALTITUDE_SLUGS.has(destination.slug)) {
    warnings.push({
      level: "warning",
      code: "WINTER_ALTITUDE",
      message: "December-February can bring severe cold and snow at altitude. Plan warm layers, shorter walking days and a weather buffer.",
    });
  }
  if (travellers > 12) {
    warnings.push({
      level: "info",
      code: "LARGE_PARTY",
      message: `A party of ${travellers} may need advance permits, guides and lodging coordination, especially in protected areas. Arrange through verified local operators.`,
    });
  }
  if (destination.verificationStatus !== "VERIFIED") {
    warnings.push({
      level: "info",
      code: "SAMPLE_RECORD",
      message: `Destination record is ${destination.verificationStatus}, not field-verified. Best season on record: ${destination.bestSeason}`,
    });
  }
  warnings.push({
    level: "info",
    code: "ACCESS_REMINDER",
    message: destination.accessNote,
  });
  return warnings;
}
