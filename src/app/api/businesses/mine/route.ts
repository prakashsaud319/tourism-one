import { NextResponse } from "next/server";
import { requireAccount } from "@/modules/authentication/account";

export async function GET() {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const rows = await account.db!.business.findMany({
    where: { ownerId: account.accountId },
    orderBy: { createdAt: "asc" },
    include: {
      category: { select: { name: true, slug: true } },
      destination: { select: { slug: true, name: true } },
      services: { orderBy: { createdAt: "asc" } },
    },
  });
  return NextResponse.json({
    data: rows.map((r: any) => ({
      id: r.id, name: r.name, slug: r.slug, description: r.description,
      district: r.district, province: r.province, phone: r.phone, email: r.email,
      website: r.website, address: r.address, accessibility: r.accessibility,
      languages: r.languages, verificationStatus: r.verificationStatus,
      category: r.category, destination: r.destination,
      services: r.services.map((svc: any) => ({
        id: svc.id, name: svc.name, description: svc.description,
        priceAmount: svc.priceAmount === null ? null : Number(svc.priceAmount),
        currency: svc.currency, capacity: svc.capacity, isActive: svc.isActive,
      })),
    })),
  });
}
