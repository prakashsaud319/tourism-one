import { NextResponse } from "next/server";
import { requireAuthorityDb } from "@/modules/authentication/authority";
import { canTransitionStatus, type AccountStatus } from "@/modules/authentication/permissions";
import { userStatusUpdateSchema } from "@/schemas/forms";

export async function GET() {
  const auth = await requireAuthorityDb();
  if (auth.error) return auth.error;
  const users = await auth.db!.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    select: {
      id: true, email: true, role: true, accountStatus: true, authorityLevel: true, createdAt: true,
      profile: { select: { displayName: true, province: true, homeDistrict: true } },
    },
  });
  return NextResponse.json({ data: users });
}

export async function PATCH(request: Request) {
  const auth = await requireAuthorityDb();
  if (auth.error) return auth.error;
  const parsed = userStatusUpdateSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid user update." }, { status: 400 });
  const { userId, accountStatus, authorityLevel } = parsed.data;
  if (userId === auth.actorId) {
    return NextResponse.json({ error: "You cannot change your own account status or authority level." }, { status: 400 });
  }
  if (authorityLevel && auth.authorityLevel !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Only a super administrator can assign authority levels." }, { status: 403 });
  }
  const target = await auth.db!.user.findUnique({ where: { id: userId } });
  if (!target) return NextResponse.json({ error: "User not found." }, { status: 404 });
  if (accountStatus && accountStatus !== target.accountStatus
      && !canTransitionStatus(target.accountStatus as AccountStatus, accountStatus)) {
    return NextResponse.json(
      { error: `Cannot move account from ${target.accountStatus} to ${accountStatus}.` },
      { status: 409 },
    );
  }
  const updated = await auth.db!.$transaction(async (tx: any) => {
    const row = await tx.user.update({
      where: { id: userId },
      data: {
        ...(accountStatus ? { accountStatus } : {}),
        ...(authorityLevel ? { authorityLevel } : {}),
        isActive: accountStatus ? accountStatus !== "SUSPENDED" && accountStatus !== "REJECTED" : target.isActive,
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: auth.actorId, action: "USER_STATUS_UPDATE", entityType: "User", entityId: userId,
        metadata: { from: target.accountStatus, to: accountStatus ?? target.accountStatus, authorityLevel: authorityLevel ?? target.authorityLevel },
      },
    });
    await tx.notification.create({
      data: {
        userId, type: "ACCOUNT_STATUS",
        title: "Your account status changed",
        body: `Your TOURISM ONE account status is now ${row.accountStatus}.`,
      },
    }).catch(() => null);
    return row;
  });
  return NextResponse.json({ data: { id: updated.id, accountStatus: updated.accountStatus, authorityLevel: updated.authorityLevel } });
}
