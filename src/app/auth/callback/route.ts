import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/services/external/supabase/server";

/** Exchanges the Supabase auth code (email confirmation / magic link) for a session. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/tourist";
  if (code) {
    const supabase = await createSupabaseServerClient();
    if (supabase) await supabase.auth.exchangeCodeForSession(code);
  }
  return NextResponse.redirect(new URL(next, url.origin));
}
