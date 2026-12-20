import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, CalendarDays, Info, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getDb } from "@/services/database/client";
import { getDestination } from "@/modules/destinations/data";
import { checkItinerary } from "@/modules/trip-planner/constraints";

export const metadata: Metadata = { title: "Shared itinerary" };
export const dynamic = "force-dynamic";

export default async function SharedItineraryPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const db = await getDb();
  const plan = db
    ? await db.travelPlan.findFirst({
        where: { shareToken: token, isPublic: true },
        include: { destination: { select: { slug: true, name: true, district: true, province: true } } },
      }).catch(() => null)
    : null;

  if (!plan) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl text-forest-900">Itinerary not available</h1>
        <p className="mt-3 text-sm leading-6 text-ink/65">
          This shared link does not exist, sharing was turned off by its owner, or the database is not connected yet.
        </p>
        <Button asChild className="mt-6"><Link href="/ai-trip-planner">Build your own outline</Link></Button>
      </section>
    );
  }

  const itinerary = (plan.itinerary ?? {}) as { days?: number; outline?: string[] };
  const sample = plan.destination?.slug ? getDestination(plan.destination.slug) : undefined;
  const warnings = sample
    ? checkItinerary({ destination: sample, days: itinerary.days ?? 1, travellers: plan.travellers })
    : [];

  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <Badge tone="green">Shared itinerary · read-only</Badge>
      <h1 className="mt-4 font-display text-5xl leading-tight text-forest-900">{plan.title}</h1>
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-ink/65">
        {plan.destination && <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-clay" />{plan.destination.name}, {plan.destination.district}</span>}
        {itinerary.days && <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-clay" />{itinerary.days} days</span>}
        <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-clay" />{plan.travellers} travellers</span>
      </p>
      {plan.interests.length > 0 && <p className="mt-2 text-sm text-ink/60">Interests: {plan.interests.join(", ")}</p>}

      <Card className="mt-8 p-6 sm:p-8">
        <h2 className="font-display text-3xl text-forest-900">Outline</h2>
        <ol className="mt-4 space-y-3">
          {(itinerary.outline ?? []).map((item, index) => (
            <li key={index} className="rounded-xl border border-forest-900/10 p-4 text-sm leading-6">{item}</li>
          ))}
        </ol>
        <p className="mt-4 text-xs text-ink/50">
          {plan.aiProvider === "gemini" ? "Gemini outline" : "Rule-based outline"} · Verify transport, weather, permits and opening arrangements with current local sources.
        </p>
      </Card>

      {warnings.length > 0 && (
        <Card className="mt-6 p-6 sm:p-8">
          <h2 className="font-display text-2xl text-forest-900">Before you go</h2>
          <ul className="mt-4 space-y-3">
            {warnings.map((warning) => (
              <li key={warning.code} className="flex gap-3 text-sm leading-6 text-ink/75">
                {warning.level === "warning"
                  ? <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-clay" />
                  : <Info className="mt-0.5 h-5 w-5 shrink-0 text-moss" />}
                {warning.message}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        {plan.destination && <Button asChild><Link href={`/destinations/${plan.destination.slug}`}>Open destination</Link></Button>}
        <Button asChild variant="outline"><Link href="/ai-trip-planner">Build your own outline</Link></Button>
      </div>
    </section>
  );
}
