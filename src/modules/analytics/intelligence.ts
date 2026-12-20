import { destinations } from "@/modules/destinations/data";
import { sampleBusinesses } from "@/modules/businesses/data";

/**
 * Phase 8 authority intelligence. Every number is a count of held records.
 * Coverage gaps are PLATFORM DATA GAPS — a missing record never proves a
 * real-world facility does not exist.
 */

function countBy<T>(items: T[], key: (item: T) => string): Array<{ label: string; count: number }> {
  const map = new Map<string, number>();
  for (const item of items) map.set(key(item), (map.get(key(item)) ?? 0) + 1);
  return [...map.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export const FRESHNESS_RULES = [
  { dataType: "Road / trail conditions", reviewWithinDays: 7 },
  { dataType: "Business contact details", reviewWithinDays: 180 },
  { dataType: "Destination facilities", reviewWithinDays: 365 },
  { dataType: "Historical / cultural descriptions", reviewWithinDays: 1095 },
];

export function isOutdated(updatedAt: string | Date | null, reviewWithinDays: number, now = new Date()): boolean {
  if (!updatedAt) return true;
  return now.getTime() - new Date(updatedAt).getTime() > reviewWithinDays * 24 * 60 * 60 * 1000;
}

export function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function verificationPerformance(
  records: Array<{ createdAt: string | Date; decidedAt?: string | Date | null }>,
  pendingSince: Array<string | Date>,
  now = new Date(),
) {
  const durationsHours = records
    .filter((r) => r.decidedAt)
    .map((r) => (new Date(r.decidedAt!).getTime() - new Date(r.createdAt).getTime()) / 3_600_000)
    .filter((h) => h >= 0);
  const pendingAgesDays = pendingSince.map(
    (d) => Math.round(((now.getTime() - new Date(d).getTime()) / 86_400_000) * 10) / 10,
  );
  return {
    completedReviews: durationsHours.length,
    averageReviewHours: durationsHours.length
      ? Math.round((durationsHours.reduce((s, v) => s + v, 0) / durationsHours.length) * 10) / 10
      : null,
    medianReviewHours: median(durationsHours),
    pendingCount: pendingSince.length,
    oldestPendingDays: pendingAgesDays.length ? Math.max(...pendingAgesDays) : null,
    definition: "Duration from submission creation to recorded decision; incomplete records excluded.",
  };
}

export function intelligenceOverview(province?: string) {
  const scoped = province
    ? destinations.filter((d) => d.province === province)
    : destinations;
  const businesses = province
    ? sampleBusinesses.filter((b) => b.province === province)
    : sampleBusinesses;

  const withAccessibility = scoped.filter((d) => d.accessibilityInfo);
  const withImage = scoped.filter((d) => d.imageUrl);
  const withSource = scoped.filter((d) => d.source);
  const linkedSlugs = new Set(businesses.map((b) => b.destinationSlug).filter(Boolean));
  const noLinkedBusiness = scoped.filter((d) => !linkedSlugs.has(d.slug));
  const environmental = scoped.filter((d) =>
    /national park|conservation|wildlife|wetland|lake|river/i.test(`${d.category} ${d.name}`),
  );

  return {
    generatedAt: new Date().toISOString(),
    scope: province ?? "All Nepal (held records)",
    source: "SAMPLE catalogue records held in TOURISM ONE — not official tourism statistics",
    kpis: {
      totalDestinations: scoped.length,
      verifiedDestinations: scoped.filter((d) => d.verificationStatus === "VERIFIED").length,
      sampleDestinations: scoped.filter((d) => d.verificationStatus === "SAMPLE").length,
      districtsCovered: new Set(scoped.map((d) => d.district)).size,
      provincesCovered: new Set(scoped.map((d) => d.province)).size,
      totalBusinesses: businesses.length,
      verifiedBusinesses: businesses.filter((b) => b.verificationStatus === "VERIFIED").length,
    },
    destinationsByProvince: countBy(scoped, (d) => d.province),
    destinationsByDistrict: countBy(scoped, (d) => d.district).slice(0, 15),
    destinationsByCategory: countBy(scoped, (d) => d.category),
    businessesByCategory: countBy(businesses, (b) => b.category),
    businessesByProvince: countBy(businesses, (b) => b.province),
    reliability: {
      withSourceReference: withSource.length,
      missingSourceReference: scoped.length - withSource.length,
      withLicensedImage: withImage.length,
      missingImage: scoped.length - withImage.length,
      freshnessRules: FRESHNESS_RULES,
      note: "Sample records await field verification; none are presented as officially verified.",
    },
    coverageGaps: {
      destinationsWithNoLinkedBusinessRecord: noLinkedBusiness.length,
      examples: noLinkedBusiness.slice(0, 8).map((d) => d.name),
      label: "Platform data gaps — missing records do not prove facilities do not exist.",
    },
    accessibility: {
      withRecordedInfo: withAccessibility.length,
      unknownOrUnrecorded: scoped.length - withAccessibility.length,
      businessesWithAccessibilityFeatures: businesses.filter((b) => b.accessibility.length).length,
      note: "Unknown is shown separately; no destination is labelled accessible without supporting information.",
    },
    sustainability: {
      natureConservationRecords: environmental.length,
      note: "Counts describe held records; no destination is labelled sustainable without evidence.",
    },
  };
}

export type IntelligenceOverview = ReturnType<typeof intelligenceOverview>;

/** Grounded insight answers: computed from the overview, never invented. */
export function answerInsight(question: string, overview: IntelligenceOverview): string {
  const q = question.toLowerCase();
  const top = overview.destinationsByDistrict[0];
  if (/district|highest|most destinations/.test(q)) {
    return `${top.label} has the most recorded destinations (${top.count}) in the held catalogue (${overview.scope}). Source: ${overview.source}.`;
  }
  if (/accessib/.test(q)) {
    return `${overview.accessibility.unknownOrUnrecorded} of ${overview.kpis.totalDestinations} destinations have no recorded accessibility information; ${overview.accessibility.withRecordedInfo} have some recorded. Unknown does not mean inaccessible.`;
  }
  if (/coverage|gap|limited|service/.test(q)) {
    return `${overview.coverageGaps.destinationsWithNoLinkedBusinessRecord} destinations have no linked business record (platform data gap, e.g. ${overview.coverageGaps.examples.slice(0, 3).join(", ")}). This does not prove services do not exist there.`;
  }
  if (/incomplete|missing|quality|source/.test(q)) {
    return `${overview.reliability.missingSourceReference} records miss a source reference and ${overview.reliability.missingImage} miss an image, of ${overview.kpis.totalDestinations} held destinations.`;
  }
  if (/business/.test(q)) {
    const topCategory = overview.businessesByCategory[0];
    return `${overview.kpis.totalBusinesses} business records are held (${overview.kpis.verifiedBusinesses} verified)${topCategory ? `; largest category ${topCategory.label} (${topCategory.count})` : ""}. No revenue or economic-impact claim is made.`;
  }
  if (/province/.test(q)) {
    return overview.destinationsByProvince.map((p) => `${p.label}: ${p.count}`).join("; ") +
      `. Scope: ${overview.scope}.`;
  }
  return `Held records: ${overview.kpis.totalDestinations} destinations across ${overview.kpis.districtsCovered} districts and ${overview.kpis.provincesCovered} provinces; ${overview.kpis.totalBusinesses} businesses. Ask about districts, provinces, accessibility, coverage gaps, data quality or businesses. Missing data is disclosed, never filled in.`;
}

export function overviewToCsv(overview: IntelligenceOverview): string {
  const lines: string[] = [
    "TOURISM ONE authority intelligence export",
    `Generated,${overview.generatedAt}`,
    `Scope,${overview.scope}`,
    `Source,"${overview.source}"`,
    "",
    "Metric,Value",
    ...Object.entries(overview.kpis).map(([k, v]) => `${k},${v}`),
    "",
    "Destinations by province,Count",
    ...overview.destinationsByProvince.map((r) => `"${r.label}",${r.count}`),
    "",
    "Destinations by district (top 15),Count",
    ...overview.destinationsByDistrict.map((r) => `"${r.label}",${r.count}`),
    "",
    "Destinations by category,Count",
    ...overview.destinationsByCategory.map((r) => `"${r.label}",${r.count}`),
    "",
    `Coverage gap note,"${overview.coverageGaps.label}"`,
    "No private contact information or reviewer notes are included.",
  ];
  return lines.join("\n");
}
