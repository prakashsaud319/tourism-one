import { describe, expect, it } from "vitest";
import {
  ACCESSIBILITY_ATTRIBUTES,
  completenessIndicator,
  inclusiveNote,
  profileForSlug,
  sustainabilityOverview,
} from "@/modules/accessibility/profile";
import { getDestination } from "@/modules/destinations/data";

describe("Phase 9 accessibility and sustainability", () => {
  it("keeps unknown distinct from unavailable", () => {
    const profile = profileForSlug("khaptad-national-park")!;
    expect(profile.attributes).toHaveLength(ACCESSIBILITY_ATTRIBUTES.length);
    expect(profile.attributes.every((a) => a.state === "unknown")).toBe(true);
    expect(profile.knownCount).toBe(0);
    expect(profile.summary).toContain("not labelled accessible or inaccessible");
    expect(profileForSlug("does-not-exist")).toBeNull();
  });

  it("publishes completeness methodology, not a rating", () => {
    const indicator = completenessIndicator(7, 14);
    expect(indicator.percentKnown).toBe(50);
    expect(indicator.methodology).toContain("Not a certification");
  });

  it("never claims sustainability certification or carbon figures", () => {
    const overview = sustainabilityOverview();
    expect(overview.scoringPolicy).toContain("No composite");
    expect(overview.sensitiveLocationPolicy).toContain("never published");
    expect(overview.protectedAndConservationRecords.length).toBeGreaterThan(0);
    expect(overview.responsibleTravelGuidance.length).toBeGreaterThan(5);
  });

  it("gives honest inclusive notes", () => {
    const destination = getDestination("khaptad-national-park")!;
    const note = inclusiveNote({ ...destination, accessibilityInfo: undefined }, ["step-free access"]);
    expect(note).toContain("unknown");
    expect(note).toContain("no accessible claim");
    expect(inclusiveNote(destination, [])).toBe("");
  });
});
