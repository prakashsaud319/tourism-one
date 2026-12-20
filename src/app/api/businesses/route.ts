import { NextResponse } from "next/server";
import { businessSubmissionSchema } from "@/schemas/forms";
import { getSessionUser, syncUserRecord } from "@/modules/authentication/session";
import { getDb } from "@/services/database/client";
import { notifyAuthorities } from "@/modules/notifications/notify";

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in as a local business to submit a listing." }, { status: 401 });
  if (user.role !== "LOCAL_BUSINESS" && user.role !== "TOURISM_AUTHORITY") {
    return NextResponse.json({ error: "Only local business accounts can submit listings." }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  const parsed = businessSubmissionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Validation failed.", issues: parsed.error.issues }, { status: 400 });
  const db = await getDb();
  if (!db) return NextResponse.json({ code: "DATABASE_NOT_CONFIGURED", message: "Validation passed, but the listing was not saved because the database connection is not configured yet." }, { status: 503 });

  await syncUserRecord(user);
  const owner = await db.user.findUnique({ where: { authProviderId: user.id }, select: { id: true } });
  if (!owner) return NextResponse.json({ error: "Account record could not be prepared." }, { status: 503 });
  const category = await db.businessCategory.upsert({
    where: { slug: parsed.data.categorySlug },
    update: {},
    create: { slug: parsed.data.categorySlug, name: parsed.data.categorySlug.replace(/-/g, " ") },
  });
  try {
    const business = await db.business.create({
      data: {
        ownerId: owner.id,
        categoryId: category.id,
        name: parsed.data.name,
        slug: `${slugify(parsed.data.name)}-${Date.now().toString(36)}`,
        description: parsed.data.description,
        district: parsed.data.district,
        province: parsed.data.province,
        phone: parsed.data.phone || null,
        email: parsed.data.email || null,
        accessibility: parsed.data.accessibility ? parsed.data.accessibility.split(",").map((s: string) => s.trim()).filter(Boolean) : [],
        languages: parsed.data.languages ? parsed.data.languages.split(",").map((s: string) => s.trim()).filter(Boolean) : [],
        verificationStatus: "PENDING",
      },
      select: { id: true, slug: true, verificationStatus: true },
    });
    await notifyAuthorities(db, {
      type: "business.submitted",
      title: "New business listing to verify",
      body: `"${parsed.data.name}" (${parsed.data.district}) is waiting in the verification queue.`,
      href: "/admin/verification",
    }).catch(() => undefined);
    return NextResponse.json({ data: business, message: "Listing submitted for verification." }, { status: 201 });
  } catch {
    return NextResponse.json({ code: "DATABASE_UNREACHABLE", message: "The listing could not be saved because the database is unreachable." }, { status: 503 });
  }
}

import { listDirectoryBusinesses } from "@/modules/businesses/repository";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const result = await listDirectoryBusinesses({
    query: url.searchParams.get("q") ?? undefined,
    category: url.searchParams.get("category") ?? undefined,
    district: url.searchParams.get("district") ?? undefined,
    language: url.searchParams.get("language") ?? undefined,
    accessibility: url.searchParams.get("accessibility") ?? undefined,
  });
  const pageSize = Math.min(Math.max(Number(url.searchParams.get("pageSize") ?? 12) || 12, 1), 60);
  const pages = Math.max(1, Math.ceil(result.data.length / pageSize));
  const page = Math.min(Math.max(Number(url.searchParams.get("page") ?? 1) || 1, 1), pages);
  return NextResponse.json({
    data: result.data.slice((page - 1) * pageSize, page * pageSize),
    meta: { total: result.data.length, page, pageSize, pages },
    source: result.source,
    note: result.source === "database-verified"
      ? "Only verified businesses are listed publicly."
      : "SAMPLE listings for format review; verified businesses appear here once the database is connected.",
  });
}
