import { NextResponse } from "next/server";
import { listDestinations } from "@/modules/destinations/repository";
import { queryDestinations, type DestinationStats } from "@/modules/destinations/intelligence";
import { getDb } from "@/services/database/client";

/**
 * Destination discovery API: search, filters, sorting and pagination.
 * Reads through the repository (database when configured, labelled sample
 * otherwise); saved/review counts come from the database when available and
 * are reported as absent rather than invented when it is not.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const param = (key: string) => url.searchParams.get(key) ?? undefined;
  const result = await listDestinations();
  const stats: Record<string, DestinationStats> = {};
  const db = await getDb();
  if (db) {
    try {
      const [saved, reviews] = await Promise.all([
        db.savedDestination.groupBy({ by: ["destinationId"], _count: { _all: true } }),
        db.destinationReview.groupBy({
          by: ["destinationId"],
          where: { status: "APPROVED" },
          _count: { _all: true },
          _avg: { rating: true },
        }),
      ]);
      const slugById = new Map(result.data.map((d) => [d.id, d.slug]));
      for (const row of saved) {
        const slug = slugById.get(row.destinationId);
        if (slug) stats[slug] = { ...stats[slug], savedCount: row._count._all };
      }
      for (const row of reviews) {
        const slug = slugById.get(row.destinationId);
        if (slug) stats[slug] = { ...stats[slug], reviewCount: row._count._all, averageRating: row._avg.rating };
      }
    } catch {
      // Counts unavailable; sorting falls back to name order within ties.
    }
  }
  const sort = param("sort");
  const page = queryDestinations(result.data, {
    q: param("q") ?? "",
    province: param("province"),
    district: param("district"),
    category: param("category"),
    tourismType: param("tourismType"),
    facility: param("facility"),
    season: param("season"),
    sort: (["relevance", "alphabetical", "recent", "most-saved", "most-reviewed"].includes(sort ?? "")
      ? sort
      : "relevance") as never,
    page: Number(param("page") ?? 1) || 1,
    pageSize: Number(param("pageSize") ?? 12) || 12,
  }, stats);
  return NextResponse.json({
    data: page.data,
    meta: {
      count: page.data.length,
      total: page.total,
      page: page.page,
      pageSize: page.pageSize,
      pages: page.pages,
      source: result.source,
      verified: result.verified,
      statsSource: db ? "database" : "unavailable",
    },
  });
}
