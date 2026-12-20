import type { UserRole } from "@/types/domain";

export type AccountStatus =
  | "ACTIVE"
  | "PENDING_VERIFICATION"
  | "PENDING_APPROVAL"
  | "SUSPENDED"
  | "REJECTED";

export type AuthorityLevel = "STANDARD" | "SUPER_ADMIN";

/**
 * Central permission map. Roles come only from server-verified claims
 * (Supabase app_metadata for authority, self-assignable user_metadata for
 * the public roles) and the database User row — never from client input.
 */
export const ROLE_PERMISSIONS: Record<UserRole, readonly string[]> = {
  TOURIST: [
    "destinations:read",
    "saved:manage-own",
    "trip-plans:manage-own",
    "enquiries:send",
    "profile:manage-own",
  ],
  LOCAL_BUSINESS: [
    "destinations:read",
    "business:manage-own",
    "services:manage-own",
    "enquiries:view-own",
    "analytics:view-own",
    "profile:manage-own",
  ],
  COMMUNITY_MEMBER: [
    "destinations:read",
    "reports:submit",
    "reports:view-own",
    "profile:manage-own",
  ],
  TOURISM_AUTHORITY: [
    "destinations:read",
    "destinations:manage",
    "verification:review",
    "business-verification:manage",
    "users:view",
    "users:manage-status",
    "analytics:view-platform",
    "audit:view",
    "profile:manage-own",
  ],
};

/** Permissions only a super administrator holds, beyond standard authority. */
export const SUPER_ADMIN_PERMISSIONS: readonly string[] = [
  "authority:invite",
  "authority:assign-level",
  "users:manage-authority",
];

export function permissionsFor(role: UserRole, authorityLevel: AuthorityLevel = "STANDARD"): string[] {
  const base = [...ROLE_PERMISSIONS[role]];
  if (role === "TOURISM_AUTHORITY" && authorityLevel === "SUPER_ADMIN") {
    base.push(...SUPER_ADMIN_PERMISSIONS);
  }
  return base;
}

export function can(role: UserRole, permission: string, authorityLevel: AuthorityLevel = "STANDARD"): boolean {
  return permissionsFor(role, authorityLevel).includes(permission);
}

/** Suspended and rejected accounts cannot use protected functionality. */
export function statusAllowsAccess(status: AccountStatus): boolean {
  return status !== "SUSPENDED" && status !== "REJECTED";
}

/** Pending business accounts may prepare listings but never appear verified. */
export function statusAllowsVerifiedListing(status: AccountStatus): boolean {
  return status === "ACTIVE";
}

const TRANSITIONS: Record<AccountStatus, readonly AccountStatus[]> = {
  ACTIVE: ["SUSPENDED", "REJECTED"],
  PENDING_VERIFICATION: ["ACTIVE", "REJECTED", "SUSPENDED"],
  PENDING_APPROVAL: ["ACTIVE", "REJECTED"],
  SUSPENDED: ["ACTIVE", "REJECTED"],
  REJECTED: ["PENDING_APPROVAL"],
};

export function canTransitionStatus(from: AccountStatus, to: AccountStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

/** Initial account status by self-registered role. Authority is never self-registered. */
export function initialStatusForRole(role: UserRole): AccountStatus {
  if (role === "LOCAL_BUSINESS") return "PENDING_VERIFICATION";
  return "ACTIVE";
}
