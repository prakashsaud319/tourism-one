import { NextResponse } from "next/server";
import { tripPlanSaveSchema } from "@/schemas/forms";
import { requireAccount } from "@/modules/authentication/account";

export async function GET() {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const rows = await account.db!.travelPlan.findMany({
    where: { userId: account.accountId },
    orderBy: { updatedAt: "desc" },
    include: { destination: { select: { slug: true, name: true } } },
  });
  return NextResponse.json({
    data: rows.map((r: any) => ({
      id: r.id, title: r.title, travellers: r.travellers, interests: r.interests,
      itinerary: r.itinerary, aiProvider: r.aiProvider, destination: r.destination, isPublic: r.isPublic, sharePath: r.isPublic && r.shareToken ? `/shared/${r.shareToken}` : null,
      createdAt: r.createdAt, updatedAt: r.updatedAt,
    })),
  });
}

export async function POST(request: Request) {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const parsed = tripPlanSaveSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed.", issues: parsed.error.issues }, { status: 400 });
  let destinationId: string | null = null;
  if (parsed.data.destinationSlug) {
    const destination = await account.db!.destination.findUnique({ where: { slug: parsed.data.destinationSlug }, select: { id: true } });
    destinationId = destination?.id ?? null;
  }
  const plan = await account.db!.travelPlan.create({
    data: {
      userId: account.accountId,
      destinationId,
      title: parsed.data.title,
      travellers: parsed.data.travellers,
      interests: parsed.data.interests,
      itinerary: { days: parsed.data.days, outline: parsed.data.outline },
      aiProvider: parsed.data.source === "gemini" ? "gemini" : null,
    },
    select: { id: true, title: true, createdAt: true },
  });
  return NextResponse.json({ data: plan, message: "Itinerary saved to your account." }, { status: 201 });
}
