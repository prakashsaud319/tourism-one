import type { UserRole } from "@/types/domain";

export const SELF_ASSIGNABLE_ROLES: UserRole[] = ["TOURIST", "LOCAL_BUSINESS", "COMMUNITY_MEMBER"];

export const workspaceRole: Record<string, UserRole> = {
  tourist: "TOURIST",
  business: "LOCAL_BUSINESS",
  community: "COMMUNITY_MEMBER",
  admin: "TOURISM_AUTHORITY",
};

function asRole(value: unknown): UserRole | null {
  return value === "TOURIST" || value === "LOCAL_BUSINESS" || value === "COMMUNITY_MEMBER" || value === "TOURISM_AUTHORITY"
    ? value
    : null;
}

/**
 * Resolve the effective role from Supabase claims.
 * - app_metadata is set only by the service role, so TOURISM_AUTHORITY is
 *   honoured only from there.
 * - user_metadata is chosen by the user at sign-up, so only self-assignable
 *   roles are honoured from it.
 */
export function resolveRole(
  appMetadata: Record<string, unknown> | null | undefined,
  userMetadata: Record<string, unknown> | null | undefined,
): UserRole {
  const appRole = asRole(appMetadata?.role);
  if (appRole) return appRole;
  const userRole = asRole(userMetadata?.role);
  if (userRole && SELF_ASSIGNABLE_ROLES.includes(userRole)) return userRole;
  return "TOURIST";
}

export function canOpenWorkspace(role: UserRole, workspace: string): boolean {
  if (role === "TOURISM_AUTHORITY") return true;
  return workspaceRole[workspace] === role;
}

export function homeWorkspaceFor(role: UserRole): string {
  return { TOURIST: "/tourist", LOCAL_BUSINESS: "/business", COMMUNITY_MEMBER: "/community", TOURISM_AUTHORITY: "/admin" }[role];
}
