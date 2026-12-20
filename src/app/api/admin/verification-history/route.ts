import { NextResponse } from "next/server";
import { requireAuthorityDb } from "@/modules/authentication/authority";
import { reviewAssist } from "@/modules/community/review-assist";

/** Verification history + AI review suggestions for pending reports.
 *  Suggestions are labelled; decisions remain human and audit-logged. */
export async function GET() {
  const auth = await requireAuthorityDb();
  if (auth.error) return auth.error;
  const [history, pending] = await Promise.all([
    auth.db!.verificationRecord.findMany({
      orderBy: { createdAt: "desc" }, take: 100,
      include: { reviewer: { select: { email: true } } },
    }).catch(() => []),
    auth.db!.communityReport.findMany({
      where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } },
      orderBy: { createdAt: "desc" }, take: 100,
    }).catch(() => []),
  ]);
  const suggestions = pending.map((report: any) => ({
    reportId: report.id,
    title: report.title,
    suggestion: reviewAssist(
      { ...report, latitude: report.latitude ? Number(report.latitude) : null, longitude: report.longitude ? Number(report.longitude) : null },
      pending.map((p: any) => ({ ...p, latitude: p.latitude ? Number(p.latitude) : null, longitude: p.longitude ? Number(p.longitude) : null })),
    ),
  }));
  return NextResponse.json({ data: { history, pendingSuggestions: suggestions } });
}
