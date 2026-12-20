import { NextResponse } from "next/server";
import { requireAccount } from "@/modules/authentication/account";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const { id } = await params;
  const result = await account.db!.travelPlan.deleteMany({ where: { id, userId: account.accountId } });
  if (!result.count) return NextResponse.json({ error: "Itinerary not found." }, { status: 404 });
  return NextResponse.json({ message: "Itinerary deleted." });
}
