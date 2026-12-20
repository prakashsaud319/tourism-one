import { createSupabaseServerClient } from "@/services/external/supabase/server";
import { resolveRole } from "./role-claims";
import type { UserRole } from "@/types/domain";

export interface SessionUser {
  id: string;
  email: string;
  role: UserRole;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  return {
    id: data.user.id,
    email: data.user.email ?? "",
    role: resolveRole(data.user.app_metadata, data.user.user_metadata),
  };
}

/**
 * Mirror the Supabase account into the application User table so foreign keys
 * (reports, businesses, saved places) have a row to point at. No-op until
 * DATABASE_URL is configured. Never downgrades an existing authority role.
 */
export async function syncUserRecord(user: SessionUser): Promise<{ synced: boolean; reason?: string }> {
  if (!process.env.DATABASE_URL) return { synced: false, reason: "DATABASE_NOT_CONFIGURED" };
  try {
    const { getPrisma } = await import("@/services/database/prisma");
    const prisma = getPrisma() as unknown as {
      user: {
        upsert: (args: unknown) => Promise<unknown>;
      };
    } | null;
    if (!prisma) return { synced: false, reason: "DATABASE_NOT_CONFIGURED" };
    await prisma.user.upsert({
      where: { authProviderId: user.id },
      update: { email: user.email },
      create: { authProviderId: user.id, email: user.email, role: user.role },
    });
    return { synced: true };
  } catch {
    return { synced: false, reason: "DATABASE_UNREACHABLE" };
  }
}
