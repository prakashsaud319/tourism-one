import { NextResponse, type NextRequest } from "next/server";
const rolePaths = ["/tourist", "/business", "/community", "/admin"];
export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const rolePath = rolePaths.find((path) => request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(`${path}/`));
  if (rolePath) {
    response.headers.set("x-tourism-one-workspace", rolePath.slice(1));
    response.headers.set("x-tourism-one-auth-mode", process.env.NEXT_PUBLIC_DEMO_MODE === "false" ? "supabase-required" : "development-preview");
  }
  return response;
}
export const config = { matcher: ["/tourist/:path*", "/business/:path*", "/community/:path*", "/admin/:path*"] };
