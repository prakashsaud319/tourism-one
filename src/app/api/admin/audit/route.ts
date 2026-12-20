import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/modules/authentication/session";
import { getDb } from "@/services/database/client";

const querySchema = z.object({
  entityType: z.enum(["report", "business", "destination"]).optional(),
  action: z.string().trim().max(80).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
});

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (user.role !== "TOURISM_AUTHORITY") return NextResponse.json({ error: "Tourism Authority role required." }, { status: 403 });
  const url = new URL(request.url);
  const parsed = querySchema.safeParse({
    entityType: url.searchParams.get("entityType") ?? undefined,
    action: url.searchParams.get("action") ?? undefined,
    limit: url.searchParams.get("limit") ?? undefined,
  });
  if (!parsed.success) return NextResponse.json({ error: "Invalid audit filters." }, { status: 400 });
  const db = await getDb();
  if (!db) return NextResponse.json({ code: "DATABASE_NOT_CONFIGURED", data: [] }, { status: 503 });
  const rows = await db.auditLog.findMany({
    where: {
      ...(parsed.data.entityType ? { entityType: parsed.data.entityType } : {}),
      ...(parsed.data.action ? { action: parsed.data.action } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: parsed.data.limit,
    include: { actor: { select: { email: true, role: true } } },
  });
  return NextResponse.json({
    data: rows.map((r: any) => ({
      id: r.id, action: r.action, entityType: r.entityType, entityId: r.entityId,
      metadata: r.metadata, actor: r.actor, createdAt: r.createdAt,
    })),
  });
}
