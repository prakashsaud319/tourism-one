import { NextResponse } from "next/server";
import { requireAuthorityDb } from "@/modules/authentication/authority";
import { destinations } from "@/modules/destinations/data";
import { sampleBusinesses } from "@/modules/businesses/data";
import { toStatusCounts } from "@/modules/analytics/summary";

/**
 * Platform analytics from real records only. No visitor, revenue or tourism
 * statistics are invented; every number is a count of rows in the database.
 * Without a database connection, counts describe the labelled SAMPLE set.
 */
export async function GET() {
  const auth = await requireAuthorityDb();
  if ("error" in auth) {
    // Still allow the labelled sample summary for signed-out preview? No:
    // analytics is authority-only. Return the auth error as-is.
    return auth.error;
  }
  const db = auth.db;
  const since30d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [
    destinationGroups, businessGroups, reportGroups, enquiryGroups, userGroups,
    savedCount, tripPlanCount, unreadNotifications, decisions30d,
    businessesWithoutServices, topSaved,
  ] = await Promise.all([
    db.destination.groupBy({ by: ["verificationStatus"], _count: true }),
    db.business.groupBy({ by: ["verificationStatus"], _count: true }),
    db.communityReport.groupBy({ by: ["status"], _count: true }),
    db.enquiry.groupBy({ by: ["status"], _count: true }),
    db.user.groupBy({ by: ["role"], _count: true }),
    db.savedDestination.count(),
    db.travelPlan.count(),
    db.notification.count({ where: { readAt: null } }),
    db.verificationRecord.count({ where: { createdAt: { gte: since30d } } }),
    db.business.count({ where: { services: { none: {} } } }),
    db.savedDestination.groupBy({
      by: ["destinationId"], _count: true,
      orderBy: { _count: { destinationId: "desc" } }, take: 5,
    }),
  ]);
  const topSavedNames = await Promise.all(
    topSaved.map(async (row: any) => {
      const destination = await db.destination.findUnique({ where: { id: row.destinationId }, select: { name: true, slug: true } });
      return { name: destination?.name ?? "Unknown", slug: destination?.slug ?? "", saves: row._count };
    }),
  );
  return NextResponse.json({
    source: "database",
    generatedAt: new Date().toISOString(),
    destinations: toStatusCounts(destinationGroups, "verificationStatus"),
    businesses: toStatusCounts(businessGroups, "verificationStatus"),
    reports: toStatusCounts(reportGroups, "status"),
    enquiries: toStatusCounts(enquiryGroups, "status"),
    usersByRole: toStatusCounts(userGroups, "role"),
    savedPlaces: savedCount,
    tripPlans: tripPlanCount,
    unreadNotifications,
    verificationDecisions30d: decisions30d,
    dataQuality: { businessesWithoutServices },
    topSavedDestinations: topSavedNames,
  });
}
