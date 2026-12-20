import { NextResponse } from "next/server";
import { communityReportSchema } from "@/schemas/forms";
import { getSessionUser, syncUserRecord } from "@/modules/authentication/session";
import { getDb } from "@/services/database/client";
import { notifyAuthorities } from "@/modules/notifications/notify";

const typeMap = {
  "destination-info": "DESTINATION_INFO",
  "road-condition": "ROAD_CONDITION",
  "destination-change": "DESTINATION_CHANGE",
  "cultural-event": "CULTURAL_EVENT",
} as const;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = communityReportSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed.", issues: parsed.error.issues }, { status: 400 });

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in as a community member to submit a report." }, { status: 401 });
  }
  const db = await getDb();
  if (!db) {
    return NextResponse.json({
      code: "DATABASE_NOT_CONFIGURED",
      message: "Validation passed, but the report was not saved because the database connection is not configured yet.",
    }, { status: 503 });
  }
  await syncUserRecord(user);
  const row = await db.user.findUnique({ where: { authProviderId: user.id }, select: { id: true, accountStatus: true } });
  if (row && (row.accountStatus === "SUSPENDED" || row.accountStatus === "REJECTED")) {
    return NextResponse.json({ error: "This account cannot submit reports." }, { status: 403 });
  }
  const reporterId: string | null = row?.id ?? null;
  try {
    const report = await db.communityReport.create({
      data: {
        reporterId,
        type: typeMap[parsed.data.reportType],
        title: parsed.data.title,
        details: parsed.data.details,
        locationLabel: parsed.data.location,
        category: parsed.data.category || null,
        contactEmail: parsed.data.contactEmail || null,
        observedAt: new Date(),
        latitude: parsed.data.latitude ?? null,
        longitude: parsed.data.longitude ?? null,
        expiresAt: parsed.data.expiresInDays
          ? new Date(Date.now() + parsed.data.expiresInDays * 24 * 60 * 60 * 1000)
          : null,
      },
      select: { id: true, status: true, createdAt: true },
    });
    await notifyAuthorities(db, {
      type: "report.submitted",
      title: "New community report to review",
      body: `"${parsed.data.title}" (${parsed.data.location}) is waiting in the verification queue.`,
      href: "/admin/verification",
    }).catch(() => undefined);
    return NextResponse.json({ data: report, message: "Report submitted for verification." }, { status: 201 });
  } catch {
    return NextResponse.json({ code: "DATABASE_UNREACHABLE", message: "The report could not be saved because the database is unreachable." }, { status: 503 });
  }
}
