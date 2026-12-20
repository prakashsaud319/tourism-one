import { NextResponse } from "next/server";
import { requireAccount } from "@/modules/authentication/account";
import { eventState } from "@/modules/community/review-assist";
import { communityEventSchema } from "@/schemas/forms";
import { getDb } from "@/services/database/client";
import { notifyAuthorities } from "@/modules/notifications/notify";

/** Community events: approved upcoming/ongoing are public; submissions
 *  enter pending review and are never shown as verified automatically. */
export async function GET() {
  const db = await getDb();
  if (!db) {
    return NextResponse.json({
      data: [],
      note: "Community events need the database connection; none are invented.",
    });
  }
  const events = await db.communityEvent.findMany({
    where: { status: "APPROVED", endDate: { gte: new Date() } },
    orderBy: { startDate: "asc" },
    take: 100,
  }).catch(() => []);
  return NextResponse.json({
    data: events.map((e: any) => ({ ...e, state: eventState(e) })),
  });
}

export async function POST(request: Request) {
  const account = await requireAccount();
  if (account.error) return NextResponse.json(account.error.body, { status: account.error.status });
  const parsed = communityEventSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid event." }, { status: 400 });
  }
  const event = await account.db!.communityEvent.create({
    data: {
      submitterId: account.accountId,
      name: parsed.data.name,
      description: parsed.data.description,
      locationLabel: parsed.data.locationLabel,
      district: parsed.data.district,
      province: parsed.data.province,
      latitude: parsed.data.latitude ?? null,
      longitude: parsed.data.longitude ?? null,
      startDate: new Date(parsed.data.startDate),
      endDate: new Date(parsed.data.endDate),
      organizer: parsed.data.organizer || null,
      sourceNote: parsed.data.sourceNote,
    },
  });
  await notifyAuthorities(account.db!, {
    type: "event.submitted",
    title: "New community event to review",
    body: `"${parsed.data.name}" (${parsed.data.district}) is waiting in review.`,
    href: "/admin/verification",
  }).catch(() => undefined);
  return NextResponse.json(
    { data: { id: event.id, status: event.status }, message: "Event submitted for review. It is not public until approved." },
    { status: 201 },
  );
}
