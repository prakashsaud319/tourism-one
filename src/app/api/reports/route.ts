import { NextResponse } from "next/server";
import { communityReportSchema } from "@/schemas/forms";
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = communityReportSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed.", issues: parsed.error.issues }, { status: 400 });
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({
      code: "DATABASE_NOT_CONFIGURED",
      message: "Validation passed, but the report was not saved because PostgreSQL is not connected in this Phase 1 preview.",
    }, { status: 503 });
  }
  return NextResponse.json({ code: "PERSISTENCE_ADAPTER_PENDING", message: "Database URL exists, but the report persistence adapter is a Phase 2 task." }, { status: 501 });
}
