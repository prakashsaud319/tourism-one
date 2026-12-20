import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAccount } from "@/modules/authentication/account";

export async function GET() {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const [rows, unread] = await Promise.all([
    account.db!.notification.findMany({
      where: { userId: account.accountId },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: { id: true, type: true, title: true, body: true, href: true, readAt: true, createdAt: true },
    }),
    account.db!.notification.count({ where: { userId: account.accountId, readAt: null } }),
  ]);
  return NextResponse.json({ data: rows, unread });
}

const readSchema = z.object({
  ids: z.array(z.string().min(1)).max(100).optional(),
  all: z.boolean().optional(),
});

export async function POST(request: Request) {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const parsed = readSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  const where = parsed.data.all
    ? { userId: account.accountId, readAt: null }
    : { userId: account.accountId, id: { in: parsed.data.ids ?? [] }, readAt: null };
  const result = await account.db!.notification.updateMany({ where, data: { readAt: new Date() } });
  return NextResponse.json({ markedRead: result.count });
}
