import { NextResponse } from "next/server";
import { evidenceSchema } from "@/schemas/forms";
import { requireAccount } from "@/modules/authentication/account";

async function ownedBusiness(id: string) {
  const auth = await requireAccount();
  if ("error" in auth) return { error: NextResponse.json(auth.error!.body, { status: auth.error!.status }) };
  const business = await auth.db!.business.findFirst({
    where: { id, ownerId: auth.accountId! },
    select: { id: true, name: true, verificationStatus: true },
  });
  if (!business) return { error: NextResponse.json({ error: "Business listing not found for your account." }, { status: 404 }) };
  return { auth, business };
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await ownedBusiness(id);
  if ("error" in result) return result.error;
  const evidence = await result.auth.db!.businessEvidence.findMany({
    where: { businessId: id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ data: evidence });
}

/**
 * Registers evidence metadata after the browser uploaded the file to the
 * private Supabase bucket under the owner's uid folder. The path must start
 * with the signed-in user's auth id, matching the storage policy.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await ownedBusiness(id);
  if ("error" in result) return result.error;
  const parsed = evidenceSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed.", issues: parsed.error.issues }, { status: 400 });
  if (!parsed.data.storagePath.startsWith(`${result.auth.user!.id}/`)) {
    return NextResponse.json({ error: "Evidence path does not belong to your account." }, { status: 403 });
  }
  const evidence = await result.auth.db!.$transaction(async (tx: Record<string, any>) => {
    const row = await tx.businessEvidence.create({
      data: { businessId: id, ownerId: result.auth.accountId!!, ...parsed.data },
    });
    await tx.auditLog.create({
      data: {
        actorId: result.auth.accountId!!,
        action: "business.evidence_added",
        entityType: "business",
        entityId: id,
        metadata: { documentType: parsed.data.documentType, fileName: parsed.data.fileName },
      },
    });
    return row;
  });
  return NextResponse.json({ data: evidence, message: "Evidence added for verification review." }, { status: 201 });
}
