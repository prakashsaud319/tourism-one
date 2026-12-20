import { NextResponse } from "next/server";
import { getSessionUser } from "@/modules/authentication/session";
import { getDb } from "@/services/database/client";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to see your submissions." }, { status: 401 });
  const db = await getDb();
  if (!db) return NextResponse.json({ code: "DATABASE_NOT_CONFIGURED", data: [] }, { status: 503 });
  const row = await db.user.findUnique({ where: { authProviderId: user.id }, select: { id: true } });
  if (!row) return NextResponse.json({ data: [] });
  const data = await db.communityReport.findMany({
    where: { reporterId: row.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, type: true, status: true, title: true, locationLabel: true, createdAt: true },
  });
  return NextResponse.json({ data });
}
