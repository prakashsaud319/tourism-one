import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAccount } from "@/modules/authentication/account";

const saveSchema = z.object({
  destinationSlug: z.string().trim().min(1).max(120),
  note: z.string().trim().max(500).optional().default(""),
  collection: z.string().trim().min(1).max(60).optional().default("Saved places"),
});

export async function GET() {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const rows = await account.db!.savedDestination.findMany({
    where: { userId: account.accountId },
    orderBy: { createdAt: "desc" },
    include: { destination: { select: { slug: true, name: true, district: true, province: true, verificationStatus: true } } },
  });
  return NextResponse.json({
    data: rows.map((r: any) => ({ id: r.id, note: r.note, collection: r.collection ?? "Saved places", createdAt: r.createdAt, destination: r.destination })),
  });
}

export async function POST(request: Request) {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const parsed = saveSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  const destination = await account.db!.destination.findUnique({ where: { slug: parsed.data.destinationSlug }, select: { id: true } });
  if (!destination) return NextResponse.json({ error: "Destination not found." }, { status: 404 });
  const saved = await account.db!.savedDestination.upsert({
    where: { userId_destinationId: { userId: account.accountId, destinationId: destination.id } },
    update: { note: parsed.data.note || null, collection: parsed.data.collection },
    create: { userId: account.accountId, destinationId: destination.id, note: parsed.data.note || null, collection: parsed.data.collection },
    select: { id: true, createdAt: true },
  });
  return NextResponse.json({ data: saved, message: "Saved to your account." }, { status: 201 });
}

export async function DELETE(request: Request) {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const slug = new URL(request.url).searchParams.get("destinationSlug");
  if (!slug) return NextResponse.json({ error: "destinationSlug is required." }, { status: 400 });
  const destination = await account.db!.destination.findUnique({ where: { slug }, select: { id: true } });
  if (!destination) return NextResponse.json({ error: "Destination not found." }, { status: 404 });
  await account.db!.savedDestination.deleteMany({ where: { userId: account.accountId, destinationId: destination.id } });
  return NextResponse.json({ message: "Removed from your account." });
}
