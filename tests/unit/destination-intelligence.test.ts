import { describe, expect, it } from "vitest";
import { destinations } from "@/modules/destinations/data";
import {
  TOURISM_TYPES,
  findPossibleDuplicates,
  nearbyDestinations,
  queryDestinations,
  relatedDestinations,
  reliabilityLabel,
  tourismTypesFor,
} from "@/modules/destinations/intelligence";
import { destinationReviewSchema, destinationSubmissionSchema } from "@/schemas/forms";

describe("Phase 3 destination intelligence", () => {
  it("defines the 12 tourism types and maps every destination", () => {
    expect(TOURISM_TYPES).toHaveLength(12);
    for (const destination of destinations) {
      const types = tourismTypesFor(destination);
      expect(types.length).toBeGreaterThan(0);
      for (const type of types) expect(TOURISM_TYPES).toContain(type);
    }
  });

  it("searches by name, district and activity", () => {
    expect(queryDestinations(destinations, { q: "rara" }).data[0]?.slug).toBe("rara-lake");
    expect(queryDestinations(destinations, { q: "Kanchanpur" }).total).toBeGreaterThan(0);
    expect(queryDestinations(destinations, { q: "pilgrimage" }).total).toBeGreaterThan(0);
  });

  it("combines province, category and tourism-type filters", () => {
    const result = queryDestinations(destinations, {
      province: "Sudurpashchim",
      tourismType: "Religious tourism",
    });
    expect(result.total).toBeGreaterThan(0);
    for (const item of result.data) {
      expect(item.province).toBe("Sudurpashchim");
      expect(tourismTypesFor(item)).toContain("Religious tourism");
    }
  });

  it("paginates without overlap and sorts alphabetically", () => {
    const page1 = queryDestinations(destinations, { sort: "alphabetical", page: 1, pageSize: 12 });
    const page2 = queryDestinations(destinations, { sort: "alphabetical", page: 2, pageSize: 12 });
    expect(page1.total).toBe(70);
    expect(page1.pages).toBe(6);
    const slugs = new Set([...page1.data, ...page2.data].map((d) => d.slug));
    expect(slugs.size).toBe(24);
    expect(page1.data[0].name.localeCompare(page1.data[1].name)).toBeLessThan(0);
  });

  it("sorts most-saved and most-reviewed from real counts only", () => {
    const stats = { "rara-lake": { savedCount: 9, reviewCount: 3 }, pokhara: { savedCount: 2, reviewCount: 7 } };
    expect(queryDestinations(destinations, { sort: "most-saved" }, stats).data[0].slug).toBe("rara-lake");
    expect(queryDestinations(destinations, { sort: "most-reviewed" }, stats).data[0].slug).toBe("pokhara");
  });

  it("labels reliability honestly", () => {
    const sample = destinations[0];
    expect(reliabilityLabel(sample)).toBe("Needs confirmation");
    expect(reliabilityLabel({ ...sample, verificationStatus: "VERIFIED", lastUpdated: "2026-12-01" }, new Date("2026-12-20"))).toBe("Verified");
    expect(reliabilityLabel({ ...sample, verificationStatus: "VERIFIED", lastUpdated: "2024-01-01" }, new Date("2026-12-20"))).toBe("Outdated information");
    expect(reliabilityLabel({ ...sample, sourceType: "COMMUNITY" })).toBe("Community reported");
    expect(reliabilityLabel({ ...sample, sourceType: "LOCAL_BUSINESS" })).toBe("Business supplied");
  });

  it("finds nearby and related destinations with distances", () => {
    const khaptad = destinations.find((d) => d.slug === "khaptad-national-park")!;
    const nearby = nearbyDestinations(destinations, khaptad, 4);
    expect(nearby).toHaveLength(4);
    expect(nearby[0].distanceKm).toBeLessThanOrEqual(nearby[3].distanceKm);
    expect(relatedDestinations(destinations, khaptad, 4)).toHaveLength(4);
  });

  it("flags possible duplicates by name or coordinates", () => {
    const rara = destinations.find((d) => d.slug === "rara-lake")!;
    expect(findPossibleDuplicates(destinations, { name: "Rara Lake", latitude: 0, longitude: 0 })).toHaveLength(1);
    expect(findPossibleDuplicates(destinations, { name: "New place", latitude: rara.latitude, longitude: rara.longitude })).toHaveLength(1);
    expect(findPossibleDuplicates(destinations, { name: "Far away", latitude: 27.7, longitude: 85.3 })).toHaveLength(0);
  });

  it("validates reviews and submissions including coordinates", () => {
    expect(destinationReviewSchema.safeParse({ rating: 5, title: "", body: "Beautiful and well kept." }).success).toBe(true);
    expect(destinationReviewSchema.safeParse({ rating: 9, title: "", body: "Beautiful and well kept." }).success).toBe(false);
    const valid = {
      name: "Surma Sarovar", summary: "High-altitude sacred lake in Bajhang.",
      description: "A sacred lake visited during festivals, reached by trail from Chainpur side villages.",
      district: "Bajhang", province: "Sudurpashchim", municipality: "Surma",
      category: "Lake", tourismTypes: ["Religious tourism"], latitude: 29.6, longitude: 81.2,
      sourceNote: "Field visit and municipality notice, 2026.", imageUrl: "",
    };
    expect(destinationSubmissionSchema.safeParse(valid).success).toBe(true);
    expect(destinationSubmissionSchema.safeParse({ ...valid, latitude: 123 }).success).toBe(false);
    expect(destinationSubmissionSchema.safeParse({ ...valid, sourceNote: "trust me" }).success).toBe(false);
  });
});
