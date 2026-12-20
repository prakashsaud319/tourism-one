import { destinations, getDestination } from "@/modules/destinations/data";
import type { Destination } from "@/types/domain";
import { sampleBusinesses } from "@/modules/businesses/data";

/**
 * Phase 9 accessibility & sustainability intelligence.
 * Three states only: available-evidenced, not-available-evidenced, unknown.
 * Unknown is never treated as either available or unavailable, and no
 * destination is labelled "fully accessible" or "sustainable" on partial data.
 */

export const ACCESSIBILITY_ATTRIBUTES = [
  "Step-free entrance",
  "Ramp",
  "Pathway surface and condition",
  "Stair-free access",
  "Accessible toilet",
  "Accessible parking",
  "Doorway and pathway width",
  "Seating and resting facilities",
  "Signage readability",
  "Tactile guidance",
  "Audio and visual information support",
  "Accessible accommodation",
  "Public transport accessibility",
  "Assistance services",
] as const;

export type AttributeState = "available" | "not-available" | "unknown";
export type EvidenceLabel =
  | "Authority Verified" | "Source Supported" | "Business Provided"
  | "Community Reported" | "Needs Confirmation" | "Outdated Information";

export interface AttributeRecord {
  attribute: string;
  state: AttributeState;
  label: EvidenceLabel;
  source: string | null;
  lastUpdated: string | null;
  notes: string;
}

export function accessibilityProfile(destination: Destination): {
  slug: string;
  name: string;
  attributes: AttributeRecord[];
  knownCount: number;
  unknownCount: number;
  summary: string;
} {
  const attributes: AttributeRecord[] = ACCESSIBILITY_ATTRIBUTES.map((attribute) => ({
    attribute,
    state: "unknown" as AttributeState,
    label: "Needs Confirmation" as EvidenceLabel,
    source: null,
    lastUpdated: null,
    notes: destination.accessibilityInfo
      ? `General note held: ${destination.accessibilityInfo} Attribute-level assessment still required.`
      : "Not yet assessed. Unknown does not mean unavailable.",
  }));
  return {
    slug: destination.slug,
    name: destination.name,
    attributes,
    knownCount: 0,
    unknownCount: attributes.length,
    summary:
      `No attribute-level accessibility assessment is held for ${destination.name} yet. ` +
      "It is not labelled accessible or inaccessible. Community assessments enter human verification.",
  };
}

export function profileForSlug(slug: string) {
  const destination = getDestination(slug);
  return destination ? accessibilityProfile(destination) : null;
}

/** Transparent data-completeness indicator — not a rating or certification. */
export function completenessIndicator(known: number, total: number) {
  return {
    known,
    total,
    percentKnown: total ? Math.round((known / total) * 100) : 0,
    methodology:
      "Percent of attributes with evidenced state (available or not-available). " +
      "Missing information lowers completeness, never a quality score. Not a certification.",
  };
}

export const RESPONSIBLE_TRAVEL_GUIDANCE = [
  "Carry waste back or use documented disposal facilities; never litter trails or rivers.",
  "Respect local culture, traditions and photography consent.",
  "Stay on marked trails and respect restricted or sensitive areas.",
  "Observe wildlife from a distance; never feed or disturb animals.",
  "Prefer locally owned accommodation, food, guides and crafts where available.",
  "Use public or shared transport where it genuinely serves your route.",
  "Ask before assuming accessibility — check attribute-level information and confirm locally.",
];

export function sustainabilityOverview() {
  const nature = destinations.filter((d) =>
    /national park|conservation|wildlife|wetland/i.test(`${d.category} ${d.name}`),
  );
  const communityBusinesses = sampleBusinesses.filter((b) =>
    /community|homestay|guide|cultural/i.test(`${b.category} ${b.name}`),
  );
  return {
    generatedAt: new Date().toISOString(),
    source: "Held SAMPLE records — no sustainability certification or carbon figure is claimed",
    protectedAndConservationRecords: nature.map((d) => ({ slug: d.slug, name: d.name, district: d.district })),
    communityLinkedBusinessRecords: communityBusinesses.map((b) => ({
      slug: b.slug, name: b.name, category: b.category, verificationStatus: b.verificationStatus,
    })),
    accessibilityCoverage: {
      destinationsTotal: destinations.length,
      withGeneralAccessibilityNote: destinations.filter((d) => d.accessibilityInfo).length,
      attributeLevelAssessed: 0,
      note: "Attribute-level assessments are collected through community submission + human verification.",
    },
    responsibleTravelGuidance: RESPONSIBLE_TRAVEL_GUIDANCE,
    sensitiveLocationPolicy:
      "Precise locations of endangered species or vulnerable habitats are never published.",
    scoringPolicy:
      "Only transparent completeness indicators are shown. No composite sustainability or accessibility rating, certification, carbon saving or visitor limit is invented.",
  };
}

/** Inclusive recommendation honesty check for the AI planner. */
export function inclusiveNote(destination: Destination, needs: string[]): string {
  if (!needs.length) return "";
  if (destination.accessibilityInfo) {
    return `Accessibility note held (${destination.accessibilityInfo}); attribute-level confirmation still advised for: ${needs.join(", ")}.`;
  }
  return `Accessibility for ${needs.join(", ")} is unknown at ${destination.name} — not assessed, so no accessible claim is made. Confirm locally before travelling.`;
}
