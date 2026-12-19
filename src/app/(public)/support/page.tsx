import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { Button } from "@/components/ui/button";
export const metadata: Metadata = { title: "Support" };
export default function Page() {
  return <><PageHero eyebrow="Support" title="Help without dead ends." text="Account, business verification and community-report support workflows are defined in the role workspaces. Live ticketing connects with authentication and the database in Phase 2." /><section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><div className="rounded-xl2 border border-forest-900/10 bg-white p-8 shadow-card"><h2 className="font-display text-3xl text-forest-900">Current status</h2><p className="mt-3 text-sm leading-6 text-ink/68">This page is intentionally explicit about what is not connected yet. It will be replaced with operational details before public launch.</p><Button asChild className="mt-6"><Link href="/about">About the platform</Link></Button></div></section></>;
}
