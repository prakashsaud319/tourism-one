import { NextResponse } from "next/server";
import { businessServiceSchema } from "@/schemas/forms";
import { requireAccount } from "@/modules/authentication/account";

async function ownBusiness(account: any, id: string) {
  return account.db.business.findFirst({ where: { id, ownerId: account.accountId }, select: { id: true } });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const { id } = await params;
  if (!(await ownBusiness(account, id))) return NextResponse.json({ error: "Listing not found." }, { status: 404 });
  const parsed = businessServiceSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed.", issues: parsed.error.issues }, { status: 400 });
  const service = await account.db!.businessService.create({
    data: {
      businessId: id,
      name: parsed.data.name,
      description: parsed.data.description || null,
      priceAmount: parsed.data.priceAmount ?? null,
      currency: "NPR",
      capacity: parsed.data.capacity ?? null,
      isActive: parsed.data.isActive ?? true,
    },
    select: { id: true, name: true, isActive: true },
  });
  return NextResponse.json({ data: service, message: "Service added." }, { status: 201 });
}
