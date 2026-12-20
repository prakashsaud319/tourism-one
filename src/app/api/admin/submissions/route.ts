import { NextResponse } from "next/server";
import { requireAuthorityDb } from "@/modules/authentication/authority";
import { submissionDecisionSchema } from "@/schemas/forms";

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

export async function GET() {
  const auth = await requireAuthorityDb();
  if (auth.error) return auth.error;
  const submissions = await auth.db!.destinationSubmission.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { submitter: { select: { email: true, role: true } } },
  });
  return NextResponse.json({ data: submissions });
}

/** Approve creates a PENDING destination record (never auto-verified);
 *  a separate verification decision marks it VERIFIED. */
export async function POST(request: Request) {
  const auth = await requireAuthorityDb();
  if (auth.error) return auth.error;
  const parsed = submissionDecisionSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid decision." }, { status: 400 });
  const submission = await auth.db!.destinationSubmission.findUnique({
    where: { id: parsed.data.submissionId },
  });
  if (!submission) return NextResponse.json({ error: "Submission not found." }, { status: 404 });
  const statusMap = {
    APPROVE: "APPROVED", REJECT: "REJECTED",
    NEEDS_UPDATE: "NEEDS_UPDATE", UNDER_REVIEW: "UNDER_REVIEW",
  } as const;
  const result = await auth.db!.$transaction(async (tx: any) => {
    let destinationId: string | null = submission.destinationId;
    if (parsed.data.decision === "APPROVE" && !destinationId) {
      const categorySlug = slugify(submission.category);
      const category = await tx.destinationCategory.upsert({
        where: { slug: categorySlug },
        update: {},
        create: { id: `cat-${categorySlug}`, name: submission.category, slug: categorySlug },
      });
      const slug = slugify(submission.name);
      const destination = await tx.destination.upsert({
        where: { slug },
        update: {},
        create: {
          id: `dest-${slug}`,
          categoryId: category.id,
          name: submission.name,
          slug,
          summary: submission.summary,
          description: submission.description,
          district: submission.district,
          province: submission.province,
          municipality: submission.municipality,
          latitude: submission.latitude,
          longitude: submission.longitude,
          tourismTypes: submission.tourismTypes,
          source: submission.sourceNote,
          sourceType: "COMMUNITY",
          confidenceLevel: "NEEDS_CONFIRMATION",
          workflowStatus: "PENDING_REVIEW",
          verificationStatus: "PENDING",
        },
      });
      destinationId = destination.id;
      await tx.$executeRawUnsafe(
        `UPDATE "Destination" SET "location" = ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography WHERE "id" = $3`,
        Number(submission.longitude), Number(submission.latitude), destination.id,
      ).catch(() => null);
    }
    const updated = await tx.destinationSubmission.update({
      where: { id: submission.id },
      data: {
        status: statusMap[parsed.data.decision],
        reviewerNote: parsed.data.note || null,
        destinationId,
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: auth.actorId, action: `SUBMISSION_${parsed.data.decision}`,
        entityType: "DestinationSubmission", entityId: submission.id,
        metadata: { note: parsed.data.note, destinationId },
      },
    });
    await tx.notification.create({
      data: {
        userId: submission.submitterId, type: "SUBMISSION_DECISION",
        title: `Destination suggestion ${statusMap[parsed.data.decision].toLowerCase().replace("_", " ")}`,
        body: `"${submission.name}" — ${parsed.data.note || "See your submissions for details."}`,
      },
    }).catch(() => null);
    return updated;
  });
  return NextResponse.json({ data: { id: result.id, status: result.status, destinationId: result.destinationId } });
}
