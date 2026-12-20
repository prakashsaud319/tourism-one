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
