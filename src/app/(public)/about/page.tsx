import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { Button } from "@/components/ui/button";
export const metadata: Metadata = { title: "About" };
const principles = [
  ["Verified before amplified", "Destination and business records carry source, update date and review status."],
  ["Local benefit by design", "Communities and small businesses are participants, not decorative content."],
  ["Location with context", "GIS supports access, safety, seasonality and responsible distribution of visitors."],
  ["Honest product states", "Unconnected integrations say so. The platform never fabricates a successful booking, report or statistic."],
];
export default function AboutPage() {
  return <><PageHero eyebrow="About TOURISM ONE" title="One platform for every destination, built with the people who know it." text="TOURISM ONE addresses fragmented tourism information by connecting travellers, local businesses, communities and tourism authorities around shared, location-based records." />
  <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"><div className="grid gap-5 sm:grid-cols-2">{principles.map(([title, text]) => <article key={title} className="rounded-xl2 border border-forest-900/10 bg-white p-7 shadow-card"><h2 className="font-display text-3xl text-forest-900">{title}</h2><p className="mt-3 text-sm leading-6 text-ink/65">{text}</p></article>)}</div>
  <div className="mt-10 rounded-xl2 bg-sand p-8"><h2 className="font-display text-3xl text-forest-900">Phase 1 begins in Nepal.</h2><p className="mt-3 max-w-3xl text-sm leading-6 text-ink/70">The foundation is modular enough for additional regions, languages and data partners, but the first responsibility is depth: accurate records, local participation and useful journeys.</p><Button asChild className="mt-6"><Link href="/get-started">Choose your workspace</Link></Button></div></section></>;
}
