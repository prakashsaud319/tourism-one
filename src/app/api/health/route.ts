import { NextResponse } from "next/server";
import { getGeminiStatus, getSupabaseStatus } from "@/services/external/integrations";
export function GET() {
  return NextResponse.json({
    status: "ok", service: "tourism-one", phase: 10,
    databaseConfigured: Boolean(process.env.DATABASE_URL),
    integrations: [getSupabaseStatus(), getGeminiStatus()],
  });
}
