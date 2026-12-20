import { describe, expect, it } from "vitest";
import { canOpenWorkspace, homeWorkspaceFor, resolveRole } from "@/modules/authentication/role-claims";
import { verificationDecisionSchema } from "@/schemas/forms";

describe("role claims", () => {
  it("honours self-assigned business and community roles", () => {
    expect(resolveRole(null, { role: "LOCAL_BUSINESS" })).toBe("LOCAL_BUSINESS");
    expect(resolveRole(null, { role: "COMMUNITY_MEMBER" })).toBe("COMMUNITY_MEMBER");
  });
  it("never honours self-assigned authority", () => {
    expect(resolveRole(null, { role: "TOURISM_AUTHORITY" })).toBe("TOURIST");
  });
  it("honours authority only from app_metadata", () => {
    expect(resolveRole({ role: "TOURISM_AUTHORITY" }, { role: "TOURIST" })).toBe("TOURISM_AUTHORITY");
  });
  it("guards workspaces by role", () => {
    expect(canOpenWorkspace("TOURIST", "admin")).toBe(false);
    expect(canOpenWorkspace("LOCAL_BUSINESS", "business")).toBe(true);
    expect(canOpenWorkspace("TOURISM_AUTHORITY", "community")).toBe(true);
    expect(homeWorkspaceFor("COMMUNITY_MEMBER")).toBe("/community");
  });
  it("validates verification decisions", () => {
    expect(verificationDecisionSchema.safeParse({ targetType: "report", targetId: "x", decision: "APPROVE" }).success).toBe(true);
    expect(verificationDecisionSchema.safeParse({ targetType: "user", targetId: "x", decision: "APPROVE" }).success).toBe(false);
  });
});
