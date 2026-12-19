import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { Button } from "@/components/ui/button";
export const metadata: Metadata = { title: "Terms" };
export default function Page() {
  return <><PageHero eyebrow="Terms" title="Terms placeholder for legal review." text="This Phase 1 preview does not accept bookings, payments or verified public submissions. Production terms must be reviewed for Nepal law, consumer protection, content licensing and tourism regulations before launch." /><section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><div className="rounded-xl2 border border-forest-900/10 bg-white p-8 shadow-card"><h2 className="font-display text-3xl text-forest-900">Current status</h2><p className="mt-3 text-sm leading-6 text-ink/68">This page is intentionally explicit about what is not connected yet. It will be replaced with operational details before public launch.</p><Button asChild className="mt-6"><Link href="/about">About the platform</Link></Button></div></section></>;
}
