import { describe, expect, it } from "vitest";
import { buildRuleBasedOutline, generateTripPlan } from "@/services/external/trip-plan";
import { listDestinations } from "@/modules/destinations/repository";

describe("trip planner", () => {
  it("builds a day-by-day rule-based outline", () => {
    const outline = buildRuleBasedOutline({ destinationSlug: "rara-lake", days: 3, travellers: 2, interests: "nature" });
    expect(outline[0]).toContain("Day 1");
    expect(outline.at(-1)).toContain("nature");
  });
  it("falls back honestly when Gemini is not configured", async () => {
    delete process.env.GEMINI_API_KEY;
    const result = await generateTripPlan({ destinationSlug: "pokhara", days: 2, travellers: 1 });
    expect(result.source).toBe("rule-based");
    expect(result.note).toContain("not configured");
  });
  it("repository labels sample data when no database is configured", async () => {
    delete process.env.DATABASE_URL;
    const result = await listDestinations("Rara");
    expect(result.source).toBe("phase-1-sample");
    expect(result.verified).toBe(false);
    expect(result.data[0].slug).toBe("rara-lake");
  });
});
