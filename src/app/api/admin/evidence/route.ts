import { NextResponse } from "next/server";
import { requireAuthorityDb } from "@/modules/authentication/authority";

/** Authority view of a business's onboarding evidence metadata. */
export async function GET(request: Request) {
  const auth = await requireAuthorityDb();
  if ("error" in auth) return auth.error;
  const businessId = new URL(request.url).searchParams.get("businessId");
  if (!businessId) return NextResponse.json({ error: "businessId is required." }, { status: 400 });
  const evidence = await auth.db.businessEvidence.findMany({
    where: { businessId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true, documentType: true, fileName: true, storagePath: true,
      mimeType: true, sizeBytes: true, createdAt: true,
    },
  });
  return NextResponse.json({
    data: evidence,
    note: "Files live in the private business-evidence bucket; open them with a signed URL under the authority read policy.",
  });
}
