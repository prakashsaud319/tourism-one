import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAccount } from "@/modules/authentication/account";
import { ACCESSIBILITY_ATTRIBUTES } from "@/modules/accessibility/profile";
import { notifyAuthorities } from "@/modules/notifications/notify";

const assessmentSchema = z.object({
  targetType: z.enum(["destination", "business"]),
  targetSlug: z.string().trim().min(1).max(160),
  attribute: z.enum(ACCESSIBILITY_ATTRIBUTES),
  state: z.enum(["available", "not-available"]),
  evidenceNote: z.string().trim().min(15).max(2000),
});

/** Community accessibility assessments enter human verification;
 *  unknown attributes are never submitted as fact. */
export async function POST(request: Request) {
  const account = await requireAccount();
  if (account.error) return NextResponse.json(account.error.body, { status: account.error.status });
  const parsed = assessmentSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid assessment." }, { status: 400 });
  }
  const assessment = await account.db!.accessibilityAssessment.create({
    data: { submitterId: account.accountId, ...parsed.data },
  });
  await notifyAuthorities(account.db!, {
    type: "accessibility.assessment",
    title: "Accessibility assessment to verify",
    body: `${parsed.data.targetSlug}: ${parsed.data.attribute} reported ${parsed.data.state}.`,
    href: "/admin/verification",
  }).catch(() => undefined);
  return NextResponse.json(
    { data: { id: assessment.id, status: assessment.status }, message: "Assessment submitted for human verification." },
    { status: 201 },
  );
}
