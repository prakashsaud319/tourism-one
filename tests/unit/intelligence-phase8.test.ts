import { describe, expect, it } from "vitest";
import {
  answerInsight,
  intelligenceOverview,
  isOutdated,
  median,
  overviewToCsv,
  verificationPerformance,
} from "@/modules/analytics/intelligence";

describe("Phase 8 authority intelligence", () => {
  it("computes KPIs from held records with honest labels", () => {
    const overview = intelligenceOverview();
    expect(overview.kpis.totalDestinations).toBe(70);
    expect(overview.kpis.verifiedDestinations).toBe(0);
    expect(overview.kpis.sampleDestinations).toBe(70);
    expect(overview.kpis.provincesCovered).toBe(7);
    expect(overview.source).toContain("not official tourism statistics");
    expect(overview.coverageGaps.label).toContain("do not prove");
    const sum = overview.destinationsByProvince.reduce((s, r) => s + r.count, 0);
    expect(sum).toBe(70);
  });

  it("filters by province", () => {
    const overview = intelligenceOverview("Sudurpashchim");
    expect(overview.kpis.totalDestinations).toBe(27);
    expect(overview.destinationsByProvince).toEqual([{ label: "Sudurpashchim", count: 27 }]);
  });

  it("answers insights from computed data only", () => {
    const overview = intelligenceOverview();
    expect(answerInsight("Which district has the most destinations?", overview)).toContain("recorded destinations");
    expect(answerInsight("accessibility gaps?", overview)).toContain("Unknown does not mean inaccessible");
    expect(answerInsight("business revenue?", overview)).toContain("No revenue");
  });

  it("exports CSV with source and limitations, no private data", () => {
    const csv = overviewToCsv(intelligenceOverview());
    expect(csv).toContain("not official tourism statistics");
    expect(csv).toContain("No private contact information");
    expect(csv).not.toContain("@");
  });

  it("calculates freshness and verification performance transparently", () => {
    const now = new Date("2026-12-20");
    expect(isOutdated("2026-12-19", 7, now)).toBe(false);
    expect(isOutdated("2026-11-01", 7, now)).toBe(true);
    expect(isOutdated(null, 7, now)).toBe(true);
    expect(median([1, 3, 2])).toBe(2);
    const perf = verificationPerformance(
      [
        { createdAt: "2026-12-18T00:00:00Z", decidedAt: "2026-12-19T00:00:00Z" },
        { createdAt: "2026-12-18T00:00:00Z", decidedAt: "2026-12-20T00:00:00Z" },
        { createdAt: "2026-12-19T00:00:00Z", decidedAt: null },
      ],
      ["2026-12-15T00:00:00Z"],
      now,
    );
    expect(perf.completedReviews).toBe(2);
    expect(perf.medianReviewHours).toBe(36);
    expect(perf.pendingCount).toBe(1);
  });
});
