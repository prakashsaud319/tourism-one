import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthorityDb } from "@/modules/authentication/authority";
import { BUSINESS_TAXONOMY } from "@/modules/businesses/taxonomy";

export async function GET() {
  return NextResponse.json({ data: BUSINESS_TAXONOMY });
}

const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
});

/** Authority-managed categories (not hardcoded in the frontend). */
export async function POST(request: Request) {
  const auth = await requireAuthorityDb();
  if (auth.error) return auth.error;
  const parsed = categorySchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid category name." }, { status: 400 });
  const slug = parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const category = await auth.db!.businessCategory.upsert({
    where: { slug },
    update: { name: parsed.data.name },
    create: { id: `bcat-${slug}`, name: parsed.data.name, slug },
  });
  await auth.db!.auditLog.create({
    data: { actorId: auth.actorId, action: "BUSINESS_CATEGORY_UPSERT", entityType: "BusinessCategory", entityId: category.id },
  }).catch(() => null);
  return NextResponse.json({ data: category }, { status: 201 });
}
