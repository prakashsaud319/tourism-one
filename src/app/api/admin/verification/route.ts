import { NextResponse } from "next/server";
import { verificationDecisionSchema } from "@/schemas/forms";
import { getSessionUser, syncUserRecord } from "@/modules/authentication/session";
import { getDb } from "@/services/database/client";
import { decisionNotification, notify } from "@/modules/notifications/notify";

async function requireAuthority() {
  const user = await getSessionUser();
  if (!user) return { error: NextResponse.json({ error: "Sign in required." }, { status: 401 }) };
  if (user.role !== "TOURISM_AUTHORITY") return { error: NextResponse.json({ error: "Tourism Authority role required." }, { status: 403 }) };
  return { user };
}

export async function GET() {
  const { error } = await requireAuthority();
  if (error) return error;
  const db = await getDb();
  if (!db) return NextResponse.json({ code: "DATABASE_NOT_CONFIGURED", data: { reports: [], businesses: [], destinations: [] } }, { status: 503 });
  const [reports, businesses, destinations] = await Promise.all([
    db.communityReport.findMany({
      where: { status: { in: ["SUBMITTED", "UNDER_REVIEW", "NEEDS_EVIDENCE"] } },
      orderBy: { createdAt: "asc" },
      select: { id: true, type: true, status: true, title: true, details: true, locationLabel: true, createdAt: true },
    }),
    db.business.findMany({
      where: { verificationStatus: { in: ["PENDING", "NEEDS_REVIEW"] } },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, description: true, district: true, province: true, verificationStatus: true, createdAt: true, _count: { select: { evidence: true } } },
    }),
    db.destination.findMany({
      where: { verificationStatus: { in: ["PENDING", "NEEDS_REVIEW", "SAMPLE"] } },
      orderBy: { name: "asc" },
      select: { id: true, name: true, district: true, province: true, verificationStatus: true, source: true, updatedAt: true },
    }),
  ]);
  return NextResponse.json({ data: { reports, businesses, destinations } });
}

export async function POST(request: Request) {
  const { user, error } = await requireAuthority();
  if (error || !user) return error;
  const body = await request.json().catch(() => null);
  const parsed = verificationDecisionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed.", issues: parsed.error.issues }, { status: 400 });
  const db = await getDb();
  if (!db) return NextResponse.json({ code: "DATABASE_NOT_CONFIGURED" }, { status: 503 });

  await syncUserRecord(user);
  const reviewer = await db.user.findUnique({ where: { authProviderId: user.id }, select: { id: true } });
  const { targetType, targetId, decision, notes } = parsed.data;

  try {
    const result = await db.$transaction(async (tx: Record<string, any>) => {
      let previousStatus: string | null = null;
      let newStatus: string;
      let notifyUserId: string | null = null;
      let subject = "submission";
      if (targetType === "report") {
        const row = await tx.communityReport.findUnique({ where: { id: targetId }, select: { status: true, reporterId: true, title: true } });
        notifyUserId = row?.reporterId ?? null;
        subject = row ? `Report "${row.title}"` : "report";
        if (!row) throw new Error("NOT_FOUND");
        previousStatus = row.status;
        newStatus = decision === "APPROVE" ? "APPROVED" : decision === "REJECT" ? "REJECTED" : "NEEDS_EVIDENCE";
        await tx.communityReport.update({ where: { id: targetId }, data: { status: newStatus } });
      } else {
        const model = targetType === "business" ? tx.business : tx.destination;
        const row = await model.findUnique({ where: { id: targetId }, select: { verificationStatus: true, name: true, ...(targetType === "business" ? { ownerId: true } : {}) } });
        notifyUserId = targetType === "business" ? (row?.ownerId ?? null) : null;
        subject = row ? `${targetType === "business" ? "Listing" : "Destination"} "${row.name}"` : targetType;
        if (!row) throw new Error("NOT_FOUND");
        previousStatus = row.verificationStatus;
        newStatus = decision === "APPROVE" ? "VERIFIED" : decision === "REJECT" ? "REJECTED" : "NEEDS_REVIEW";
        await model.update({
          where: { id: targetId },
          data: targetType === "destination" && decision === "APPROVE"
            ? { verificationStatus: newStatus, lastVerifiedAt: new Date() }
            : { verificationStatus: newStatus },
        });
      }
      const verificationStatus = newStatus === "APPROVED" ? "VERIFIED" : newStatus === "NEEDS_EVIDENCE" ? "NEEDS_REVIEW" : newStatus;
      await tx.verificationRecord.create({
        data: {
          reviewerId: reviewer?.id ?? null,
          reportId: targetType === "report" ? targetId : null,
          businessId: targetType === "business" ? targetId : null,
          destinationId: targetType === "destination" ? targetId : null,
          previousStatus: ["SAMPLE", "PENDING", "VERIFIED", "NEEDS_REVIEW", "REJECTED"].includes(previousStatus ?? "") ? previousStatus : null,
          newStatus: verificationStatus,
          notes: notes || null,
        },
      });
      await tx.auditLog.create({
        data: {
          actorId: reviewer?.id ?? null,
          action: `verification.${decision.toLowerCase()}`,
          entityType: targetType,
          entityId: targetId,
          metadata: { previousStatus, newStatus, notes },
        },
      });
      if (notifyUserId) {
        const note = decisionNotification(decision, subject);
        await notify(tx, {
          userId: notifyUserId,
          type: `verification.${decision.toLowerCase()}`,
          title: note.title,
          body: notes ? `${note.body} Reviewer note: ${notes}` : note.body,
          href: targetType === "report" ? "/community/my-submissions" : targetType === "business" ? "/business/profile" : undefined,
        });
      }
      return { previousStatus, newStatus };
    });
    return NextResponse.json({ data: result, message: "Decision recorded with audit trail." });
  } catch (err) {
    if (err instanceof Error && err.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Target record not found." }, { status: 404 });
    }
    return NextResponse.json({ code: "DATABASE_UNREACHABLE", message: "Decision could not be saved." }, { status: 503 });
  }
}
