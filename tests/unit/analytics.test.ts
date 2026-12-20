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
