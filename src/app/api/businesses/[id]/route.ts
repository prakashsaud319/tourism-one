import { NextResponse } from "next/server";
import { businessSubmissionSchema } from "@/schemas/forms";
import { requireAccount } from "@/modules/authentication/account";
import { notifyAuthorities } from "@/modules/notifications/notify";

/**
 * Owner edits. Editing a VERIFIED listing sends it back to NEEDS_REVIEW so
 * changed public information is re-checked before it is trusted again.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const account = await requireAccount();
  if ("error" in account) return NextResponse.json(account.error!.body, { status: account.error!.status });
  const { id } = await params;
  const existing = await account.db!.business.findFirst({
    where: { id, ownerId: account.accountId },
    select: { id: true, verificationStatus: true },
  });
  if (!existing) return NextResponse.json({ error: "Listing not found." }, { status: 404 });
  const parsed = businessSubmissionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed.", issues: parsed.error.issues }, { status: 400 });
  const category = await account.db!.businessCategory.upsert({
    where: { slug: parsed.data.categorySlug },
    update: {},
    create: { slug: parsed.data.categorySlug, name: parsed.data.categorySlug.replace(/-/g, " ") },
  });
  const needsReview = existing.verificationStatus === "VERIFIED";
  const updated = await account.db!.business.update({
    where: { id },
    data: {
      categoryId: category.id,
      name: parsed.data.name,
      description: parsed.data.description,
      district: parsed.data.district,
      province: parsed.data.province,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      accessibility: parsed.data.accessibility ? parsed.data.accessibility.split(",").map((v: string) => v.trim()).filter(Boolean) : [],
      languages: parsed.data.languages ? parsed.data.languages.split(",").map((v: string) => v.trim()).filter(Boolean) : [],
      ...(needsReview ? { verificationStatus: "NEEDS_REVIEW" } : {}),
    },
    select: { id: true, name: true, verificationStatus: true },
  });
  if (needsReview) {
    await notifyAuthorities(account.db!, {
      type: "business.updated",
      title: "Verified listing edited - re-review needed",
      body: `"${updated.name}" was edited by its owner and moved back to NEEDS_REVIEW.`,
      href: "/admin/verification",
    }).catch(() => undefined);
  }
  return NextResponse.json({
    data: updated,
    message: needsReview
      ? "Saved. Because this listing was verified, it returns to review before the changes are trusted publicly."
      : "Listing updated.",
  });
}
