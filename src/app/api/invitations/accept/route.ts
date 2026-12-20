import { NextResponse } from "next/server";
import { getSessionUser, syncUserRecord } from "@/modules/authentication/session";
import { hashInvitationToken, isInvitationUsable } from "@/modules/authentication/invitations";
import { getDb } from "@/services/database/client";
import { z } from "zod";

const acceptSchema = z.object({ token: z.string().min(20).max(200) });

/**
 * Accept an authority invitation. Requires a signed-in account whose email
 * matches the invitation. Grants the role in the application database and
 * audit-logs it; Supabase app_metadata must also be set by an administrator
 * for workspace middleware (documented in docs/PHASE_2_AUTH.md).
 */
export async function POST(request: Request) {
  const parsed = acceptSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid invitation link." }, { status: 400 });
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in with the invited email first." }, { status: 401 });
  const db = await getDb();
  if (!db) return NextResponse.json({ code: "DATABASE_NOT_CONFIGURED", message: "Database connection is not configured yet." }, { status: 503 });
  const invitation = await db.accountInvitation.findUnique({
    where: { tokenHash: hashInvitationToken(parsed.data.token) },
  });
  if (!invitation || !isInvitationUsable(invitation)) {
    return NextResponse.json({ error: "This invitation is invalid, expired or already used." }, { status: 410 });
  }
  if (invitation.email.toLowerCase() !== user.email.toLowerCase()) {
    return NextResponse.json({ error: "This invitation was issued to a different email address." }, { status: 403 });
  }
  await syncUserRecord(user);
  await db.$transaction(async (tx: any) => {
    await tx.user.update({
      where: { authProviderId: user.id },
      data: { role: "TOURISM_AUTHORITY", accountStatus: "ACTIVE" },
    });
    await tx.accountInvitation.update({
      where: { id: invitation.id },
      data: { status: "ACCEPTED", acceptedAt: new Date() },
    });
    const actor = await tx.user.findUnique({ where: { authProviderId: user.id }, select: { id: true } });
    await tx.auditLog.create({
      data: {
        actorId: actor?.id ?? null, action: "AUTHORITY_INVITATION_ACCEPTED",
        entityType: "AccountInvitation", entityId: invitation.id,
        metadata: { email: invitation.email },
      },
    });
  });
  return NextResponse.json({
    message: "Authority access granted in the application database. An administrator must also set app_metadata.role=TOURISM_AUTHORITY in Supabase for workspace access.",
  });
}
