import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { canOpenWorkspace, homeWorkspaceFor, resolveRole } from "@/modules/authentication/role-claims";

const rolePaths = ["/tourist", "/business", "/community", "/admin"];

/**
 * Role-workspace guard.
 * - Demo mode (default in Phase 1): workspaces are labelled development previews.
 * - Demo mode off + Supabase configured: refresh the session and require sign-in.
 * Role-level authorization (which workspace a user may open) is enforced against
 * the database User.role in Phase 2 once accounts exist.
 */
export async function middleware(request: NextRequest) {
  const rolePath = rolePaths.find(
    (path) => request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(`${path}/`),
  );
  const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!rolePath || demoMode || !supabaseUrl || !supabaseAnonKey) {
    const response = NextResponse.next();
    if (rolePath) {
      response.headers.set("x-tourism-one-workspace", rolePath.slice(1));
      response.headers.set("x-tourism-one-auth-mode", demoMode ? "development-preview" : "supabase-required");
    }
    return response;
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    const signIn = new URL("/sign-in", request.url);
    signIn.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(signIn);
  }
  const role = resolveRole(data.user.app_metadata, data.user.user_metadata);
  if (!canOpenWorkspace(role, rolePath.slice(1))) {
    const denied = new URL("/unauthorized", request.url);
    denied.searchParams.set("home", homeWorkspaceFor(role));
    return NextResponse.redirect(denied);
  }
  response.headers.set("x-tourism-one-workspace", rolePath.slice(1));
  response.headers.set("x-tourism-one-auth-mode", "supabase");
  return response;
}
export const config = { matcher: ["/tourist/:path*", "/business/:path*", "/community/:path*", "/admin/:path*"] };
