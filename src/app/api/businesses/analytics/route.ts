import { NextResponse } from "next/server";
import { requireAccount } from "@/modules/authentication/account";
import { toStatusCounts } from "@/modules/analytics/summary";

/** A business sees only its own numbers: listings, services and enquiries. */
export async function GET() {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const db = account.db!;
  const [listings, services, enquiryGroups] = await Promise.all([
    db.business.findMany({
      where: { ownerId: account.accountId },
      select: { id: true, name: true, verificationStatus: true },
    }),
    db.businessService.count({ where: { business: { ownerId: account.accountId } } }),
    db.enquiry.groupBy({
      by: ["status"], _count: true,
      where: { business: { ownerId: account.accountId } },
    }),
  ]);
  const activeServices = await db.businessService.count({
    where: { business: { ownerId: account.accountId }, isActive: true },
  });
  return NextResponse.json({
    source: "database",
    listings,
    services: { total: services, active: activeServices },
    enquiries: toStatusCounts(enquiryGroups, "status"),
  });
}
