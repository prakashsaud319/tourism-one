import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAccount } from "@/modules/authentication/account";
import { getDb } from "@/services/database/client";

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  body: z.string().trim().min(10).max(2000),
});

/** Business reviews: signed-in users, one per business, moderated before
 *  publishing. No verified-transaction claim is made. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await getDb();
  if (!db) return NextResponse.json({ data: [], averageRating: null, note: "Reviews need the database connection." });
  const reviews = await db.businessReview.findMany({
    where: { businessId: id, status: "APPROVED" },
    orderBy: { createdAt: "desc" }, take: 50,
    select: { id: true, rating: true, body: true, createdAt: true },
  }).catch(() => []);
  return NextResponse.json({
    data: reviews,
    averageRating: reviews.length
      ? Math.round((reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length) * 10) / 10
      : null,
  });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const account = await requireAccount();
  if (account.error) return NextResponse.json(account.error.body, { status: account.error.status });
  const parsed = reviewSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid review." }, { status: 400 });
  const business = await account.db!.business.findUnique({
    where: { id }, select: { id: true, ownerId: true, verificationStatus: true },
  });
  if (!business) return NextResponse.json({ error: "Business not found." }, { status: 404 });
  if (business.ownerId === account.accountId) {
    return NextResponse.json({ error: "Owners cannot review their own business." }, { status: 403 });
  }
  const review = await account.db!.businessReview.upsert({
    where: { businessId_userId: { businessId: id, userId: account.accountId } },
    update: { rating: parsed.data.rating, body: parsed.data.body, status: "PENDING" },
    create: { businessId: id, userId: account.accountId, rating: parsed.data.rating, body: parsed.data.body },
  });
  return NextResponse.json(
    { data: { id: review.id, status: review.status }, message: "Review submitted for moderation." },
    { status: 201 },
  );
}
