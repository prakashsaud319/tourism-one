import { NextResponse } from "next/server";
import { requireAccount } from "@/modules/authentication/account";
import { contributorLevel } from "@/modules/community/review-assist";

/** Contributor activity from real records only. */
export async function GET() {
  const account = await requireAccount();
  if (account.error) return NextResponse.json(account.error.body, { status: account.error.status });
  const db = account.db!;
  const [reports, submissions, events, corrections] = await Promise.all([
    db.communityReport.findMany({ where: { reporterId: account.accountId }, select: { status: true, createdAt: true }, orderBy: { createdAt: "desc" } }),
    db.destinationSubmission.findMany({ where: { submitterId: account.accountId }, select: { status: true, createdAt: true }, orderBy: { createdAt: "desc" } }),
    db.communityEvent.findMany({ where: { submitterId: account.accountId }, select: { status: true, createdAt: true }, orderBy: { createdAt: "desc" } }),
    db.informationCorrection.findMany({ where: { submitterId: account.accountId }, select: { status: true, createdAt: true }, orderBy: { createdAt: "desc" } }),
  ]);
  const all = [...reports, ...submissions, ...events, ...corrections];
  const approved = all.filter((x: any) => ["VERIFIED", "APPROVED"].includes(x.status)).length;
  const pending = all.filter((x: any) => ["SUBMITTED", "PENDING_REVIEW", "UNDER_REVIEW", "PENDING"].includes(x.status)).length;
  const rejected = all.filter((x: any) => x.status === "REJECTED").length;
  const needsCorrection = all.filter((x: any) => x.status === "NEEDS_UPDATE").length;
  return NextResponse.json({
    data: {
      total: all.length, approved, pending, rejected, needsCorrection,
      reports: reports.length, destinationSuggestions: submissions.length,
      events: events.length, corrections: corrections.length,
      level: contributorLevel(approved),
      levelNote: "Recognition is based on approved contributions, not quantity or popularity.",
    },
  });
}
