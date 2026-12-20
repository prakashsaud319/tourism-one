import { describe, expect, it } from "vitest";
import { countOf, toStatusCounts, totalOf, verifiedShare } from "@/modules/analytics/summary";

describe("analytics summary", () => {
  const counts = toStatusCounts(
    [{ verificationStatus: "SAMPLE", _count: 7 }, { verificationStatus: "VERIFIED", _count: 3 }],
    "verificationStatus",
  );
  it("shapes groupBy rows sorted by count", () => {
    expect(counts[0]).toEqual({ status: "SAMPLE", count: 7 });
    expect(totalOf(counts)).toBe(10);
    expect(countOf(counts, "PENDING")).toBe(0);
  });
  it("computes verified share honestly", () => {
    expect(verifiedShare(counts)).toBe(30);
    expect(verifiedShare([])).toBe(0);
  });
});

import { destinationImageSchema } from "@/schemas/forms";
describe("licensed media", () => {
  it("requires credit and licence for every image", () => {
    const base = { url: "https://example.com/khaptad.jpg", altText: "Khaptad grasslands at sunrise" };
    expect(destinationImageSchema.safeParse({ ...base, credit: "Prakash Saud", licence: "CC BY 4.0" }).success).toBe(true);
    expect(destinationImageSchema.safeParse({ ...base, credit: "", licence: "CC BY 4.0" }).success).toBe(false);
    expect(destinationImageSchema.safeParse({ ...base, credit: "Prakash Saud", licence: "" }).success).toBe(false);
    expect(destinationImageSchema.safeParse({ ...base, url: "not-a-url", credit: "X Y", licence: "CC BY" }).success).toBe(false);
  });
});

import { clusterPoints } from "@/modules/map/cluster";
describe("map clustering", () => {
  const points = [
    { id: "khaptad", latitude: 29.3833, longitude: 81.1667 },
    { id: "badimalika", latitude: 29.35, longitude: 81.43 },
    { id: "pokhara", latitude: 28.2096, longitude: 83.9856 },
  ];
  it("clusters nearby points at low zoom and separates them at high zoom", () => {
    const low = clusterPoints(points, 7);
    expect(low.some((c) => c.isCluster && c.points.length === 2)).toBe(true);
    expect(low).toHaveLength(2);
    const high = clusterPoints(points, 12);
    expect(high).toHaveLength(3);
    expect(high.every((c) => !c.isCluster)).toBe(true);
  });
  it("keeps every point exactly once", () => {
    const ids = clusterPoints(points, 7).flatMap((c) => c.points.map((p) => p.id)).sort();
    expect(ids).toEqual(["badimalika", "khaptad", "pokhara"]);
  });
});

import { evidenceSchema } from "@/schemas/forms";
describe("business evidence", () => {
  const base = {
    documentType: "BUSINESS_REGISTRATION",
    fileName: "registration.pdf",
    storagePath: "user-1/biz-1/registration.pdf",
    mimeType: "application/pdf",
    sizeBytes: 2048,
  };
  it("accepts valid evidence metadata", () => {
    expect(evidenceSchema.safeParse(base).success).toBe(true);
  });
  it("rejects oversized files, wrong types and unknown document types", () => {
    expect(evidenceSchema.safeParse({ ...base, sizeBytes: 11 * 1024 * 1024 }).success).toBe(false);
    expect(evidenceSchema.safeParse({ ...base, mimeType: "application/zip" }).success).toBe(false);
    expect(evidenceSchema.safeParse({ ...base, documentType: "PASSPORT" }).success).toBe(false);
  });
});

import { checkItinerary } from "@/modules/trip-planner/constraints";
import { getDestination } from "@/modules/destinations/data";
describe("itinerary constraint checks", () => {
  it("warns on short remote trips and monsoon access", () => {
    const khaptad = getDestination("khaptad-national-park")!;
    const codes = checkItinerary({ destination: khaptad, days: 2, travellers: 2, startMonth: 7 }).map((w) => w.code);
    expect(codes).toContain("SHORT_FOR_REMOTE");
    expect(codes).toContain("MONSOON_ACCESS");
    expect(codes).toContain("SAMPLE_RECORD");
  });
  it("does not warn on a comfortable Pokhara trip", () => {
    const pokhara = getDestination("pokhara")!;
    const warnings = checkItinerary({ destination: pokhara, days: 3, travellers: 2, startMonth: 10 });
    expect(warnings.every((w) => w.level === "info")).toBe(true);
  });
  it("flags large parties and winter altitude", () => {
    const rara = getDestination("rara-lake")!;
    const codes = checkItinerary({ destination: rara, days: 6, travellers: 20, startMonth: 1 }).map((w) => w.code);
    expect(codes).toContain("LARGE_PARTY");
    expect(codes).toContain("WINTER_ALTITUDE");
    expect(codes).not.toContain("SHORT_FOR_REMOTE");
  });
});

import {
  averageScore, buildIssues, findPossibleDuplicates, isStale, scoreBusiness, scoreDestination,
} from "@/modules/analytics/quality";
describe("data quality scoring", () => {
  it("scores a complete verified destination at 100 and a bare sample low", () => {
    const full = scoreDestination({
      name: "Full", summary: "s", description: "x".repeat(100), facilities: ["a"],
      experiences: ["b"], bestSeason: "Spring", accessNote: "Road", source: "Field survey",
      verificationStatus: "VERIFIED", imageCount: 2, licensedImageCount: 2, updatedAt: new Date(),
    });
    expect(full.score).toBe(100);
    expect(full.missing).toEqual([]);
    const bare = scoreDestination({
      name: "Bare", verificationStatus: "SAMPLE", imageCount: 1, licensedImageCount: 0, updatedAt: null,
    });
    expect(bare.score).toBeLessThan(30);
    expect(bare.missing).toContain("licensed image");
    expect(bare.missing).toContain("verification");
  });
  it("scores businesses on evidence, services and coordinates", () => {
    const score = scoreBusiness({
      name: "Biz", description: "x".repeat(50), phone: "98", languages: ["Nepali"],
      accessibility: [], verificationStatus: "PENDING", serviceCount: 0,
      evidenceCount: 0, hasCoordinates: false, updatedAt: new Date(),
    });
    expect(score.missing).toEqual(expect.arrayContaining(["services", "verification evidence", "map coordinates"]));
    expect(averageScore([score, score])).toBe(score.score);
  });
  it("detects stale records, duplicates and builds only non-zero issues", () => {
    expect(isStale(new Date(Date.now() - 200 * 86400000))).toBe(true);
    expect(isStale(new Date())).toBe(false);
    expect(findPossibleDuplicates([
      { name: "Rara Lodge", district: "Mugu" },
      { name: "rara lodge", district: "Mugu" },
      { name: "Other", district: "Kaski" },
    ])).toHaveLength(1);
    const issues = buildIssues({
      destinationsWithoutLicensedImage: 7, destinationsStale: 0, destinationsUnverified: 7,
      businessesWithoutServices: 0, businessesWithoutEvidence: 3, businessesWithoutCoordinates: 0,
      businessesWithoutContact: 0, possibleDuplicates: 0, reportsNeedingEvidence: 0,
    });
    expect(issues.map((i) => i.code)).toEqual(["NO_LICENSED_IMAGE", "UNVERIFIED_DESTINATIONS", "BUSINESS_NO_EVIDENCE"]);
  });
});
