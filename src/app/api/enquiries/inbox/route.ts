import { NextResponse } from "next/server";
import { requireAccount } from "@/modules/authentication/account";

export async function GET() {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const rows = await account.db!.enquiry.findMany({
    where: { business: { ownerId: account.accountId } },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: {
      business: { select: { name: true } },
      sender: { select: { email: true } },
    },
  });
  return NextResponse.json({ data: rows });
}
