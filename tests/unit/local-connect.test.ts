import { describe, expect, it } from "vitest";
import { BUSINESS_CATEGORY_NAMES, BUSINESS_TAXONOMY } from "@/modules/businesses/taxonomy";
import { sampleBusinesses } from "@/modules/businesses/data";
import { destinations } from "@/modules/destinations/data";

describe("Phase 6 Local Connect", () => {
  it("defines the full category taxonomy in five groups", () => {
    expect(Object.keys(BUSINESS_TAXONOMY)).toEqual([
      "Accommodation", "Food and dining", "Travel and transport",
      "Tourism experiences", "Tourism support",
    ]);
    expect(BUSINESS_CATEGORY_NAMES).toHaveLength(27);
    expect(new Set(BUSINESS_CATEGORY_NAMES).size).toBe(27);
    expect(BUSINESS_CATEGORY_NAMES).toContain("Homestays");
    expect(BUSINESS_CATEGORY_NAMES).toContain("Local handicraft shops");
  });

  it("keeps sample businesses honestly labelled with real links", () => {
    for (const business of sampleBusinesses) {
      expect(business.verificationStatus).toBe("SAMPLE");
      expect(business.slug).toBeTruthy();
      if (business.destinationSlug) {
        expect(destinations.some((d) => d.slug === business.destinationSlug)).toBe(true);
      }
      // No invented contact details on samples
      expect(business.phone).toBeNull();
      expect(business.email).toBeNull();
    }
  });
});
