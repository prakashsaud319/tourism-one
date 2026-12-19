import type { Metadata } from "next";
import { DiscoverExplorer } from "@/components/destinations/discover-explorer";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Discover Destinations" };
export default async function DiscoverPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  return <><PageHero eyebrow="Discover" title="Destinations with their evidence attached." text="Search Nepal-first destination records by place, district, category or experience. Phase 1 records are samples and are labelled as such." /><section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"><DiscoverExplorer initialQuery={q} /></section></>;
}
