import { NextResponse } from "next/server";
import { requireAccount } from "@/modules/authentication/account";
import { destinationReviewSchema } from "@/schemas/forms";
import { getDb } from "@/services/database/client";

/** Approved reviews are public; writing requires a signed-in account.
 *  One review per user per destination — resubmitting updates it and
 *  returns it to moderation. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = await getDb();
  if (!db) {
    return NextResponse.json({
      data: [], averageRating: null, count: 0,
      note: "Reviews need the database connection; none are shown rather than invented.",
    });
  }
  const destination = await db.destination.findUnique({ where: { slug }, select: { id: true } });
  if (!destination) return NextResponse.json({ error: "Destination not found." }, { status: 404 });
  const reviews = await db.destinationReview.findMany({
    where: { destinationId: destination.id, status: "APPROVED" },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true, rating: true, title: true, body: true, createdAt: true,
      user: { select: { profile: { select: { displayName: true } } } },
    },
  });
  const average = reviews.length
    ? Math.round((reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviews.length) * 10) / 10
    : null;
  return NextResponse.json({ data: reviews, averageRating: average, count: reviews.length });
}

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const account = await requireAccount();
  if (account.error) return NextResponse.json(account.error.body, { status: account.error.status });
  const parsed = destinationReviewSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid review." }, { status: 400 });
  }
  const destination = await account.db!.destination.findUnique({ where: { slug }, select: { id: true } });
  if (!destination) return NextResponse.json({ error: "Destination not found." }, { status: 404 });
  const review = await account.db!.destinationReview.upsert({
    where: { destinationId_userId: { destinationId: destination.id, userId: account.accountId } },
    update: { rating: parsed.data.rating, title: parsed.data.title || null, body: parsed.data.body, status: "PENDING" },
    create: {
      destinationId: destination.id, userId: account.accountId,
      rating: parsed.data.rating, title: parsed.data.title || null, body: parsed.data.body,
    },
  });
  return NextResponse.json({
    data: { id: review.id, status: review.status },
    message: "Review submitted for moderation. It becomes public after approval.",
  }, { status: 201 });
}
