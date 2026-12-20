import { NextResponse } from "next/server";
import { requireAuthorityDb } from "@/modules/authentication/authority";
import { createInvitationToken, invitationExpiry } from "@/modules/authentication/invitations";
import { invitationCreateSchema } from "@/schemas/forms";

/**
 * Authority invitations. Only a super administrator may invite.
 * The accept link is returned once; only the token hash is stored.
 * No email is claimed sent — share the link through your own channel
 * until a transactional email provider is configured.
 */
export async function GET() {
  const auth = await requireAuthorityDb();
  if (auth.error) return auth.error;
  const invitations = await auth.db!.accountInvitation.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    select: { id: true, email: true, role: true, status: true, expiresAt: true, acceptedAt: true, createdAt: true },
  });
  return NextResponse.json({ data: invitations });
}

export async function POST(request: Request) {
  const auth = await requireAuthorityDb();
  if (auth.error) return auth.error;
  if (auth.authorityLevel !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Only a super administrator can invite authority members." }, { status: 403 });
  }
  const parsed = invitationCreateSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  const { token, tokenHash } = createInvitationToken();
  const invitation = await auth.db!.$transaction(async (tx: any) => {
    const row = await tx.accountInvitation.create({
      data: {
        email: parsed.data.email.toLowerCase(),
        role: "TOURISM_AUTHORITY",
        tokenHash,
        invitedById: auth.actorId,
        expiresAt: invitationExpiry(7),
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: auth.actorId, action: "AUTHORITY_INVITED", entityType: "AccountInvitation",
        entityId: row.id, metadata: { email: row.email },
      },
    });
    return row;
  });
  const origin = process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
  return NextResponse.json({
    data: { id: invitation.id, email: invitation.email, expiresAt: invitation.expiresAt },
    acceptUrl: `${origin}/invite/${token}`,
    message: "Invitation created. Share the accept link with the invitee — no email was sent automatically.",
  }, { status: 201 });
}
