export interface StatusCount { status: string; count: number }

export function toStatusCounts(rows: Array<Record<string, unknown>>, key: string): StatusCount[] {
  return rows
    .map((row) => ({ status: String(row[key]), count: Number(row._count ?? 0) }))
    .sort((a, b) => b.count - a.count);
}

export function totalOf(counts: StatusCount[]): number {
  return counts.reduce((sum, item) => sum + item.count, 0);
}

export function countOf(counts: StatusCount[], status: string): number {
  return counts.find((item) => item.status === status)?.count ?? 0;
}

/** Share of records that are verified, 0-100. Honest zero when there are none. */
export function verifiedShare(counts: StatusCount[]): number {
  const total = totalOf(counts);
  if (!total) return 0;
  return Math.round((countOf(counts, "VERIFIED") / total) * 100);
}
