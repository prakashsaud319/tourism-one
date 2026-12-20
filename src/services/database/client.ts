/**
 * Typed-enough Prisma access for server routes. Returns null when the
 * database is not configured so routes can answer honestly instead of
 * fabricating success.
 */
export async function getDb(): Promise<Record<string, any> | null> {
  if (!process.env.DATABASE_URL) return null;
  const { getPrisma } = await import("./prisma");
  return getPrisma() as unknown as Record<string, any> | null;
}
