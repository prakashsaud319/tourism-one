import { describe, expect, it } from "vitest";
import {
  can,
  canTransitionStatus,
  initialStatusForRole,
  permissionsFor,
  statusAllowsAccess,
  statusAllowsVerifiedListing,
} from "@/modules/authentication/permissions";
import {
  createInvitationToken,
  hashInvitationToken,
  isInvitationUsable,
} from "@/modules/authentication/invitations";
import {
  businessRegistrationSchema,
  communityRegistrationSchema,
  profileUpdateSchema,
  touristRegistrationSchema,
} from "@/schemas/forms";
import { resolveRole } from "@/modules/authentication/role-claims";

describe("role permissions", () => {
  it("tourists cannot verify reports or manage destinations", () => {
    expect(can("TOURIST", "saved:manage-own")).toBe(true);
    expect(can("TOURIST", "verification:review")).toBe(false);
    expect(can("TOURIST", "destinations:manage")).toBe(false);
  });
  it("businesses manage only their own listings, never verification", () => {
    expect(can("LOCAL_BUSINESS", "business:manage-own")).toBe(true);
    expect(can("LOCAL_BUSINESS", "business-verification:manage")).toBe(false);
    expect(can("LOCAL_BUSINESS", "users:manage-status")).toBe(false);
  });
  it("community members submit but cannot approve", () => {
    expect(can("COMMUNITY_MEMBER", "reports:submit")).toBe(true);
    expect(can("COMMUNITY_MEMBER", "verification:review")).toBe(false);
  });
  it("authority permissions separate from super admin", () => {
    expect(can("TOURISM_AUTHORITY", "verification:review")).toBe(true);
    expect(can("TOURISM_AUTHORITY", "authority:invite")).toBe(false);
    expect(can("TOURISM_AUTHORITY", "authority:invite", "SUPER_ADMIN")).toBe(true);
    expect(permissionsFor("TOURIST", "SUPER_ADMIN")).not.toContain("authority:invite");
  });
  it("authority role is never self-assigned from user metadata", () => {
    expect(resolveRole({}, { role: "TOURISM_AUTHORITY" })).toBe("TOURIST");
    expect(resolveRole({ role: "TOURISM_AUTHORITY" }, { role: "TOURIST" })).toBe("TOURISM_AUTHORITY");
    expect(resolveRole({}, { role: "LOCAL_BUSINESS" })).toBe("LOCAL_BUSINESS");
  });
});

describe("account status", () => {
  it("business registration starts pending verification", () => {
    expect(initialStatusForRole("LOCAL_BUSINESS")).toBe("PENDING_VERIFICATION");
    expect(initialStatusForRole("TOURIST")).toBe("ACTIVE");
    expect(initialStatusForRole("COMMUNITY_MEMBER")).toBe("ACTIVE");
  });
  it("suspended and rejected accounts are blocked", () => {
    expect(statusAllowsAccess("SUSPENDED")).toBe(false);
    expect(statusAllowsAccess("REJECTED")).toBe(false);
    expect(statusAllowsAccess("PENDING_VERIFICATION")).toBe(true);
    expect(statusAllowsVerifiedListing("PENDING_VERIFICATION")).toBe(false);
    expect(statusAllowsVerifiedListing("ACTIVE")).toBe(true);
  });
  it("status transitions follow the lifecycle", () => {
    expect(canTransitionStatus("PENDING_VERIFICATION", "ACTIVE")).toBe(true);
    expect(canTransitionStatus("PENDING_APPROVAL", "ACTIVE")).toBe(true);
    expect(canTransitionStatus("ACTIVE", "SUSPENDED")).toBe(true);
    expect(canTransitionStatus("SUSPENDED", "ACTIVE")).toBe(true);
    expect(canTransitionStatus("REJECTED", "ACTIVE")).toBe(false);
  });
});

describe("authority invitations", () => {
  it("stores only a hash and expires", () => {
    const { token, tokenHash } = createInvitationToken();
    expect(tokenHash).toBe(hashInvitationToken(token));
    expect(tokenHash).not.toContain(token);
    expect(isInvitationUsable({ status: "PENDING", expiresAt: new Date(Date.now() + 1000) })).toBe(true);
    expect(isInvitationUsable({ status: "PENDING", expiresAt: new Date(Date.now() - 1000) })).toBe(false);
    expect(isInvitationUsable({ status: "ACCEPTED", expiresAt: new Date(Date.now() + 1000) })).toBe(false);
  });
});

describe("registration validation", () => {
  const base = { fullName: "Test User", email: "test@example.com", password: "StrongPass1", confirmPassword: "StrongPass1" };
  it("accepts valid tourist, business and community registrations", () => {
    expect(touristRegistrationSchema.safeParse({ ...base, country: "Nepal", preferredLanguage: "en" }).success).toBe(true);
    expect(businessRegistrationSchema.safeParse({
      ...base, businessName: "View Homestay", businessCategory: "Homestay",
      contactPhone: "+9779800000000", district: "Kanchanpur", province: "Sudurpashchim",
    }).success).toBe(true);
    expect(communityRegistrationSchema.safeParse({
      ...base, municipality: "Bhimdatta", district: "Kanchanpur", province: "Sudurpashchim",
    }).success).toBe(true);
  });
  it("rejects weak passwords, mismatches and bad categories", () => {
    expect(touristRegistrationSchema.safeParse({ ...base, password: "weak", confirmPassword: "weak", country: "Nepal" }).success).toBe(false);
    expect(touristRegistrationSchema.safeParse({ ...base, confirmPassword: "Different1", country: "Nepal" }).success).toBe(false);
    expect(businessRegistrationSchema.safeParse({
      ...base, businessName: "X Place", businessCategory: "Casino",
      contactPhone: "+9779800000000", district: "Kanchanpur", province: "Sudurpashchim",
    }).success).toBe(false);
  });
  it("profile updates cannot change role or status", () => {
    expect(profileUpdateSchema.safeParse({ displayName: "New Name" }).success).toBe(true);
    expect(profileUpdateSchema.safeParse({ role: "TOURISM_AUTHORITY" }).success).toBe(false);
    expect(profileUpdateSchema.safeParse({ accountStatus: "ACTIVE" }).success).toBe(false);
  });
});
