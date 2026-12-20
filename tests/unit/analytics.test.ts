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
