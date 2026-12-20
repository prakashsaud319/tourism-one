import { NextResponse } from "next/server";
import { requireAccount } from "@/modules/authentication/account";
import { permissionsFor } from "@/modules/authentication/permissions";
import { profileUpdateSchema } from "@/schemas/forms";

/** Own profile only. Role and account status are never client-editable. */
export async function GET() {
  const account = await requireAccount();
  if (account.error) return NextResponse.json(account.error.body, { status: account.error.status });
  const row = await account.db!.user.findUnique({
    where: { id: account.accountId },
    select: {
      id: true, email: true, role: true, accountStatus: true, authorityLevel: true, createdAt: true,
      profile: true,
    },
  });
  return NextResponse.json({
    data: row,
    permissions: permissionsFor(row.role, row.authorityLevel),
  });
}

export async function PATCH(request: Request) {
  const account = await requireAccount();
  if (account.error) return NextResponse.json(account.error.body, { status: account.error.status });
  const parsed = profileUpdateSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile data. Role and status cannot be changed here." },
      { status: 400 },
    );
  }
  const data = { ...parsed.data };
  if (data.avatarUrl === "") delete data.avatarUrl;
  const profile = await account.db!.userProfile.upsert({
    where: { userId: account.accountId },
    update: data,
    create: { userId: account.accountId, displayName: data.displayName ?? account.user!.email.split("@")[0], ...data },
  });
  return NextResponse.json({ data: profile, message: "Profile updated." });
}
