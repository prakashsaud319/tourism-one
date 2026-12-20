import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/services/external/supabase/server";
import { getSessionUser, syncUserRecord } from "@/modules/authentication/session";
import { homeWorkspaceFor } from "@/modules/authentication/role-claims";

/** Exchanges the Supabase auth code (email confirmation / magic link) for a session. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  let next = url.searchParams.get("next") ?? "";
  if (code) {
    const supabase = await createSupabaseServerClient();
    if (supabase) await supabase.auth.exchangeCodeForSession(code);
    const user = await getSessionUser();
    if (user) {
      await syncUserRecord(user);
      if (!next) next = homeWorkspaceFor(user.role);
    }
  }
  return NextResponse.redirect(new URL(next || "/tourist", url.origin));
}
