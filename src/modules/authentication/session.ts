import { createSupabaseServerClient } from "@/services/external/supabase/server";
import { resolveRole } from "./role-claims";
import type { UserRole } from "@/types/domain";

export interface SessionUser {
  id: string;
  email: string;
  role: UserRole;
  metadata: Record<string, unknown>;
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
    metadata: (data.user.user_metadata ?? {}) as Record<string, unknown>,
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
    const meta = user.metadata ?? {};
    const text = (key: string) => (typeof meta[key] === "string" && meta[key] ? (meta[key] as string) : undefined);
    const interests = text("travel_interests");
    const profile = {
      displayName: text("full_name") ?? user.email.split("@")[0],
      phone: text("contact_phone"),
      language: text("preferred_language") === "ne" ? "ne" : "en",
      country: text("country"),
      municipality: text("municipality"),
      province: text("province"),
      homeDistrict: text("district"),
      communityAffiliation: text("community_affiliation"),
      travelInterests: interests ? interests.split(",").map((i) => i.trim()).filter(Boolean).slice(0, 12) : [],
    };
    const { initialStatusForRole } = await import("./permissions");
    await prisma.user.upsert({
      where: { authProviderId: user.id },
      update: { email: user.email },
      create: {
        authProviderId: user.id,
        email: user.email,
        role: user.role,
        accountStatus: initialStatusForRole(user.role),
        profile: { create: profile },
      },
    });
    return { synced: true };
  } catch {
    return { synced: false, reason: "DATABASE_UNREACHABLE" };
  }
}
