import { getSessionUser, syncUserRecord } from "./session";
import { getDb } from "@/services/database/client";

/** Resolve the signed-in user's application row + database handle for account APIs. */
export async function requireAccount() {
  const user = await getSessionUser();
  if (!user) return { error: { status: 401, body: { error: "Sign in to use account features." } } };
  const db = await getDb();
  if (!db) {
    return { error: { status: 503, body: { code: "DATABASE_NOT_CONFIGURED", message: "Account storage is not connected yet; nothing was saved to the database." } } };
  }
  await syncUserRecord(user);
  const row = await db.user.findUnique({ where: { authProviderId: user.id }, select: { id: true, role: true, accountStatus: true, authorityLevel: true } });
  if (!row) return { error: { status: 503, body: { code: "ACCOUNT_NOT_READY", message: "Account record could not be prepared." } } };
  if (row.accountStatus === "SUSPENDED" || row.accountStatus === "REJECTED") {
    return { error: { status: 403, body: { code: "ACCOUNT_" + row.accountStatus, message: "This account cannot use protected features. Contact support." } } };
  }
  return { user, db, accountId: row.id as string, accountStatus: row.accountStatus as string, authorityLevel: row.authorityLevel as string };
}
