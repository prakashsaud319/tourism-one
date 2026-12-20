import { NextResponse } from "next/server";
import { requireAccount } from "@/modules/authentication/account";
import { informationCorrectionSchema } from "@/schemas/forms";
import { notifyAuthorities } from "@/modules/notifications/notify";

/** Incorrect-information reports. The original record is only changed by
 *  an authorized reviewer — never directly by the reporter. */
export async function POST(request: Request) {
  const account = await requireAccount();
  if (account.error) return NextResponse.json(account.error.body, { status: account.error.status });
  const parsed = informationCorrectionSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid correction." }, { status: 400 });
  }
  const correction = await account.db!.informationCorrection.create({
    data: {
      submitterId: account.accountId,
      targetType: parsed.data.targetType,
      targetSlug: parsed.data.targetSlug,
      field: parsed.data.field,
      currentValue: parsed.data.currentValue || null,
      correction: parsed.data.correction,
      evidenceNote: parsed.data.evidenceNote || null,
    },
  });
  await notifyAuthorities(account.db!, {
    type: "correction.submitted",
    title: "Incorrect-information report",
    body: `${parsed.data.targetType} "${parsed.data.targetSlug}" field "${parsed.data.field}" needs review.`,
    href: "/admin/verification",
  }).catch(() => undefined);
  return NextResponse.json(
    { data: { id: correction.id, status: correction.status }, message: "Correction submitted for authorized review. The record itself is unchanged until approved." },
    { status: 201 },
  );
}

export async function GET() {
  const account = await requireAccount();
  if (account.error) return NextResponse.json(account.error.body, { status: account.error.status });
  const corrections = await account.db!.informationCorrection.findMany({
    where: { submitterId: account.accountId },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ data: corrections });
}
