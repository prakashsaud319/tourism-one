import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAccount } from "@/modules/authentication/account";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const { id } = await params;
  const result = await account.db!.travelPlan.deleteMany({ where: { id, userId: account.accountId } });
  if (!result.count) return NextResponse.json({ error: "Itinerary not found." }, { status: 404 });
  return NextResponse.json({ message: "Itinerary deleted." });
}

/** Owner-only sharing toggle. Enabling mints an unguessable token link. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const { id } = await params;
  const parsed = z.object({ share: z.boolean() }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  const plan = await account.db!.travelPlan.findFirst({
    where: { id, userId: account.accountId },
    select: { id: true, shareToken: true, isPublic: true },
  });
  if (!plan) return NextResponse.json({ error: "Itinerary not found." }, { status: 404 });
  const shareToken = parsed.data.share ? (plan.shareToken ?? crypto.randomUUID()) : plan.shareToken;
  const updated = await account.db!.travelPlan.update({
    where: { id },
    data: { isPublic: parsed.data.share, shareToken },
    select: { id: true, isPublic: true, shareToken: true },
  });
  return NextResponse.json({
    data: {
      id: updated.id,
      isPublic: updated.isPublic,
      sharePath: updated.isPublic && updated.shareToken ? `/shared/${updated.shareToken}` : null,
    },
    message: updated.isPublic
      ? "Sharing on. Anyone with the link can view this itinerary (read-only, no account details)."
      : "Sharing off. The link no longer works.",
  });
}
