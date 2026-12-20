import { NextResponse } from "next/server";
import { requireAccount } from "@/modules/authentication/account";

export async function GET() {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const rows = await account.db!.enquiry.findMany({
    where: { senderId: account.accountId },
    orderBy: { createdAt: "desc" },
    include: { business: { select: { name: true, slug: true, district: true } } },
  });
  return NextResponse.json({ data: rows });
}
