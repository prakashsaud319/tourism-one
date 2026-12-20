import { describe, expect, it } from "vitest";
import {
  REPORT_CATEGORIES,
  REPORT_TAXONOMY,
  contributorLevel,
  eventState,
  reviewAssist,
  suggestCategory,
} from "@/modules/community/review-assist";
import { communityEventSchema, informationCorrectionSchema } from "@/schemas/forms";

describe("Phase 7 community verification", () => {
  it("defines report taxonomy in five groups", () => {
    expect(Object.keys(REPORT_TAXONOMY)).toHaveLength(5);
    expect(REPORT_CATEGORIES.length).toBeGreaterThanOrEqual(25);
    expect(REPORT_CATEGORIES).toContain("Road blockage");
    expect(REPORT_CATEGORIES).toContain("Accessibility barriers");
  });

  it("suggests categories from text without deciding", () => {
    expect(suggestCategory("Road blocked by landslide", "vehicles cannot pass")).toBe("Road blockage");
    expect(suggestCategory("Garbage near lake", "waste everywhere")).toBe("Waste accumulation");
    expect(suggestCategory("Hello", "something")).toBeNull();
  });

  it("flags missing info, duplicates, contradictions and priority", () => {
    const submission = {
      id: "a", title: "Road blocked near bridge", details: "Landslide blocked the road.",
      latitude: 28.96, longitude: 80.18, locationLabel: "Mahendranagar",
    };
    const suggestion = reviewAssist(submission, [
      { id: "b", title: "Road blocked near bridge today", details: "x", latitude: 28.961, longitude: 80.181, locationLabel: "Mahendranagar" },
    ], { name: "Rara Lake", latitude: 29.53, longitude: 82.08 });
    expect(suggestion.suggestedCategory).toBe("Road blockage");
    expect(suggestion.priority).toBe("high");
    expect(suggestion.possibleDuplicates).toContain("b");
    expect(suggestion.missingInformation).toContain("Supporting evidence (photo or source)");
    expect(suggestion.contradictionWarnings[0]).toContain("km from linked destination");
    expect(suggestion.disclaimer).toContain("human reviewer");
  });

  it("expires reports and states events honestly", () => {
    const now = new Date("2026-12-20");
    expect(eventState({ startDate: "2026-12-25", endDate: "2026-12-26", status: "APPROVED" }, now)).toBe("upcoming");
    expect(eventState({ startDate: "2026-12-01", endDate: "2026-12-02", status: "APPROVED" }, now)).toBe("completed");
    expect(eventState({ startDate: "2026-12-25", endDate: "2026-12-26", status: "PENDING_REVIEW" }, now)).toBe("pending-review");
    const expired = reviewAssist(
      { title: "Old report", details: "x".repeat(90), expiresAt: "2026-12-01" }, [], null, now,
    );
    expect(expired.contradictionWarnings[0]).toContain("expired");
  });

  it("validates events and corrections", () => {
    const event = {
      name: "Gaura Festival", description: "Community celebration with traditional songs and dances.",
      locationLabel: "Mahendranagar", district: "Kanchanpur", province: "Sudurpashchim",
      startDate: "2027-08-01T00:00:00.000Z", endDate: "2027-08-03T00:00:00.000Z",
      organizer: "", sourceNote: "Municipality notice 2027.",
    };
    expect(communityEventSchema.safeParse(event).success).toBe(true);
    expect(communityEventSchema.safeParse({ ...event, endDate: "2027-07-01T00:00:00.000Z" }).success).toBe(false);
    expect(informationCorrectionSchema.safeParse({
      targetType: "destination", targetSlug: "khaptad-national-park", field: "coordinates",
      currentValue: "", correction: "Pin is on the wrong ridge; correct point is near the headquarters.",
      evidenceNote: "",
    }).success).toBe(true);
    expect(contributorLevel(0)).toBe("New contributor");
    expect(contributorLevel(10)).toBe("Verified information contributor");
  });
});
