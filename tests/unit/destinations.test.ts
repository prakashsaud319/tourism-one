import { describe, expect, it } from "vitest";
import { destinations, searchDestinations } from "@/modules/destinations/data";
import { communityReportSchema, tripPlanSchema } from "@/schemas/forms";
import { canAccessRole, roleConfigs } from "@/modules/authentication/roles";

describe("destination discovery", () => {
  it("contains the seven Phase 1 Nepal destinations", () => {
    expect(destinations).toHaveLength(7);
    expect(destinations.every((item) => item.verificationStatus === "SAMPLE")).toBe(true);
  });
  it("searches by district and experience", () => {
    expect(searchDestinations("Kanchanpur").map((item) => item.slug)).toContain("shuklaphanta-national-park");
    expect(searchDestinations("pilgrimage").length).toBeGreaterThan(0);
  });
  it("filters by category and returns an empty state result", () => {
    expect(searchDestinations("", "Lake")).toHaveLength(1);
    expect(searchDestinations("no-such-place")).toEqual([]);
  });
});

describe("validation and roles", () => {
  it("rejects a community report without verifiable detail", () => {
    expect(communityReportSchema.safeParse({ reportType: "road-condition", title: "Road", location: "Darchula", details: "bad" }).success).toBe(false);
  });
  it("accepts a valid trip outline request", () => {
    expect(tripPlanSchema.safeParse({ destinationSlug: "rara-lake", days: "3", travellers: "2", interests: "nature" }).success).toBe(true);
  });
  it("defines four role workspaces", () => {
    expect(Object.keys(roleConfigs)).toEqual(["tourist", "business", "community", "admin"]);
    expect(canAccessRole(null, "TOURIST", true)).toBe(true);
    expect(canAccessRole(null, "TOURIST", false)).toBe(false);
  });
});
