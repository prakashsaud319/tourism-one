import { NextResponse } from "next/server";
import { answerInsight, intelligenceOverview } from "@/modules/analytics/intelligence";
import { getDb } from "@/services/database/client";

/** Authority intelligence from held records. Sample scope is labelled;
 *  database counts are added when connected. No fabricated statistics. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const province = url.searchParams.get("province") ?? undefined;
  const question = url.searchParams.get("question") ?? undefined;
  const overview = intelligenceOverview(province);
  let database: Record<string, unknown> | null = null;
  const db = await getDb();
  if (db) {
    try {
      const [destinations, businesses, reports, pendingReports, submissions, events, corrections, decisions] =
        await Promise.all([
          db.destination.count(),
          db.business.count(),
          db.communityReport.count(),
          db.communityReport.count({ where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } } }),
          db.destinationSubmission.count({ where: { status: "PENDING_REVIEW" } }),
          db.communityEvent.count({ where: { status: "PENDING_REVIEW" } }),
          db.informationCorrection.count({ where: { status: "PENDING_REVIEW" } }),
          db.verificationRecord.count(),
        ]);
      database = { destinations, businesses, reports, pendingReports, pendingSubmissions: submissions, pendingEvents: events, pendingCorrections: corrections, verificationDecisions: decisions };
    } catch (error: any) {
      const message = String(error?.message ?? "").toLowerCase();
      const kind = message.includes("authentication") || message.includes("password")
        ? "authentication"
        : message.includes("reach") || message.includes("connect")
          ? "unreachable"
          : message.includes("invalid") || message.includes("url")
            ? "invalid-connection-string"
            : message.includes("tenant") || message.includes("user")
              ? "user-or-tenant"
              : message.includes("timeout")
                ? "timeout"
                : "other";
      database = {
        error: "database query failed",
        code: typeof error?.code === "string" ? error.code : "unknown",
        kind,
        name: typeof error?.name === "string" ? error.name : "unknown",
      };
    }
  }
  return NextResponse.json({
    data: overview,
    database,
    insight: question ? answerInsight(question, overview) : undefined,
  });
}
