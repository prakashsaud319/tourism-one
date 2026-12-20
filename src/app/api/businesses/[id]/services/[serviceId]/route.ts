import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAccount } from "@/modules/authentication/account";

async function ownService(account: any, businessId: string, serviceId: string) {
  return account.db.businessService.findFirst({
    where: { id: serviceId, businessId, business: { ownerId: account.accountId } },
    select: { id: true },
  });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string; serviceId: string }> }) {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const { id, serviceId } = await params;
  if (!(await ownService(account, id, serviceId))) return NextResponse.json({ error: "Service not found." }, { status: 404 });
  const parsed = z.object({ isActive: z.boolean() }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  const service = await account.db!.businessService.update({
    where: { id: serviceId },
    data: { isActive: parsed.data.isActive },
    select: { id: true, isActive: true },
  });
  return NextResponse.json({ data: service, message: parsed.data.isActive ? "Service activated." : "Service paused." });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string; serviceId: string }> }) {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const { id, serviceId } = await params;
  if (!(await ownService(account, id, serviceId))) return NextResponse.json({ error: "Service not found." }, { status: 404 });
  await account.db!.businessService.delete({ where: { id: serviceId } });
  return NextResponse.json({ message: "Service deleted." });
}
