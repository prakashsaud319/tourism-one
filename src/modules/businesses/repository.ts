import { sampleBusinesses, type DirectoryBusiness } from "./data";

export interface BusinessFilters {
  query?: string;
  category?: string;
  district?: string;
  language?: string;
  accessibility?: string;
}

export function filterBusinesses(list: DirectoryBusiness[], filters: BusinessFilters): DirectoryBusiness[] {
  const q = filters.query?.trim().toLowerCase();
  return list.filter((b) => {
    if (q && !`${b.name} ${b.description} ${b.district} ${b.category}`.toLowerCase().includes(q)) return false;
    if (filters.category && b.category !== filters.category) return false;
    if (filters.district && b.district !== filters.district) return false;
    if (filters.language && !b.languages.includes(filters.language)) return false;
    if (filters.accessibility && !b.accessibility.includes(filters.accessibility)) return false;
    return true;
  });
}

/**
 * Public directory reads. With a database configured, only VERIFIED
 * businesses are listed. Without one, clearly labelled SAMPLE listings are
 * served so the directory format can be reviewed.
 */
export async function listDirectoryBusinesses(filters: BusinessFilters) {
  if (process.env.DATABASE_URL) {
    try {
      const { getDb } = await import("@/services/database/client");
      const db = await getDb();
      if (db) {
        const rows = await db.business.findMany({
          where: { verificationStatus: "VERIFIED" },
          orderBy: { name: "asc" },
          include: { category: true, destination: { select: { slug: true } } },
        });
        const mapped: DirectoryBusiness[] = rows.map((r: any) => ({
          id: r.id, name: r.name, slug: r.slug, category: r.category?.name ?? "Business",
          description: r.description, district: r.district, province: r.province,
          destinationSlug: r.destination?.slug ?? null, phone: r.phone, email: r.email,
          accessibility: r.accessibility ?? [], languages: r.languages ?? [],
          verificationStatus: r.verificationStatus,
        }));
        return { data: filterBusinesses(mapped, filters), source: "database-verified" as const };
      }
    } catch {
      // fall through to labelled sample data
    }
  }
  return { data: filterBusinesses(sampleBusinesses, filters), source: "sample" as const };
}
