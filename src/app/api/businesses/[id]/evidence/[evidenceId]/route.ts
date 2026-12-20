import { NextResponse } from "next/server";
import { requireAccount } from "@/modules/authentication/account";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string; evidenceId: string }> }) {
  const { id, evidenceId } = await params;
  const auth = await requireAccount();
  if ("error" in auth) return NextResponse.json(auth.error!.body, { status: auth.error!.status });
  const evidence = await auth.db!.businessEvidence.findFirst({
    where: { id: evidenceId, businessId: id, ownerId: auth.accountId! },
    select: { id: true, storagePath: true },
  });
  if (!evidence) return NextResponse.json({ error: "Evidence not found for your account." }, { status: 404 });
  await auth.db!.$transaction(async (tx: Record<string, any>) => {
    await tx.businessEvidence.delete({ where: { id: evidenceId } });
    await tx.auditLog.create({
      data: { actorId: auth.accountId!, action: "business.evidence_removed", entityType: "business", entityId: id, metadata: { evidenceId } },
    });
  });
  // The browser removes the storage object itself under the owner policy.
  return NextResponse.json({ message: "Evidence record removed.", storagePath: evidence.storagePath });
}
