import { NextResponse } from "next/server";
import { getSessionUser, syncUserRecord } from "@/modules/authentication/session";
import { getDb } from "@/services/database/client";

/** Authority-only database access for admin APIs. */
export async function requireAuthorityDb() {
  const user = await getSessionUser();
  if (!user) return { error: NextResponse.json({ error: "Sign in required." }, { status: 401 }) };
  if (user.role !== "TOURISM_AUTHORITY") return { error: NextResponse.json({ error: "Tourism Authority role required." }, { status: 403 }) };
  const db = await getDb();
  if (!db) return { error: NextResponse.json({ code: "DATABASE_NOT_CONFIGURED", message: "Database connection is not configured yet." }, { status: 503 }) };
  await syncUserRecord(user);
  const actor = await db.user.findUnique({ where: { authProviderId: user.id }, select: { id: true, accountStatus: true, authorityLevel: true } });
  if (actor && (actor.accountStatus === "SUSPENDED" || actor.accountStatus === "REJECTED")) {
    return { error: NextResponse.json({ error: "This account is suspended." }, { status: 403 }) };
  }
  return { user, db, actorId: actor?.id ?? null, authorityLevel: (actor?.authorityLevel ?? "STANDARD") as string };
}
