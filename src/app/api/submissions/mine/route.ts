import { NextResponse } from "next/server";
import { requireAccount } from "@/modules/authentication/account";

export async function GET() {
  const account = await requireAccount();
  if (account.error) return NextResponse.json(account.error.body, { status: account.error.status });
  const submissions = await account.db!.destinationSubmission.findMany({
    where: { submitterId: account.accountId },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ data: submissions });
}
