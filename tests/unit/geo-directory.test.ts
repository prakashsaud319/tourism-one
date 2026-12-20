import { describe, expect, it } from "vitest";
import { haversineKm, nearbyFromList } from "@/modules/destinations/geo";
import { destinations } from "@/modules/destinations/data";
import { filterBusinesses } from "@/modules/businesses/repository";
import { sampleBusinesses } from "@/modules/businesses/data";

describe("geo nearby", () => {
  it("computes a sane Mahendranagar to Shuklaphanta distance", () => {
    const km = haversineKm({ latitude: 28.963, longitude: 80.18 }, { latitude: 28.8333, longitude: 80.2333 });
    expect(km).toBeGreaterThan(10);
    expect(km).toBeLessThan(25);
  });
  it("returns nearest first within radius only", () => {
    const results = nearbyFromList(destinations, { latitude: 28.963, longitude: 80.18 }, 200);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].slug).toBe("shuklaphanta-national-park");
    expect(results.every((r) => r.distanceKm <= 200)).toBe(true);
    const sorted = [...results].sort((a, b) => a.distanceKm - b.distanceKm);
    expect(results.map((r) => r.slug)).toEqual(sorted.map((r) => r.slug));
  });
});

describe("business directory filters", () => {
  it("filters by language and accessibility", () => {
    expect(filterBusinesses(sampleBusinesses, { language: "Doteli" }).length).toBe(2);
    expect(filterBusinesses(sampleBusinesses, { accessibility: "Wheelchair accessible" }).length).toBe(2);
    expect(filterBusinesses(sampleBusinesses, { category: "Guide Service" }).length).toBe(2);
    expect(filterBusinesses(sampleBusinesses, { query: "khaptad" }).length).toBe(1);
  });
  it("keeps every sample listing labelled SAMPLE", () => {
    expect(sampleBusinesses.every((b) => b.verificationStatus === "SAMPLE")).toBe(true);
  });
});
