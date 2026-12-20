import { NextResponse } from "next/server";
import { getSessionUser, syncUserRecord } from "@/modules/authentication/session";
import { homeWorkspaceFor } from "@/modules/authentication/role-claims";
import { getSupabaseStatus } from "@/services/external/integrations";

export async function GET() {
  if (!getSupabaseStatus().configured) {
    return NextResponse.json({ user: null, mode: "development-preview", message: "Supabase Auth is not configured." });
  }
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ user: null, mode: "supabase" }, { status: 401 });
  const sync = await syncUserRecord(user);
  return NextResponse.json({ user, homeWorkspace: homeWorkspaceFor(user.role), recordSynced: sync.synced });
}
