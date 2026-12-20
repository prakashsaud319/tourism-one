import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { localExperiences } from "@/modules/destinations/data";
import { PageHero } from "@/components/layout/page-hero";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BusinessDirectory } from "@/components/businesses/business-directory";
export const metadata: Metadata = { title: "Local Connect" };
export default function LocalConnectPage() {
  return <><PageHero eyebrow="Local Connect" title="Find the people behind the place." text="Homestays, guides, restaurants and cultural hosts need more than a pin on a map. Local Connect is designed around structured, reviewable profiles." />
  <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
    <BusinessDirectory />
    <h2 className="mt-14 font-display text-3xl text-forest-900">Experience formats</h2>
    <p className="mt-1 text-sm text-ink/60">How community experiences will be structured once hosts are verified.</p>
    <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{localExperiences.map((experience) => <Card key={experience.id} className="flex h-full flex-col p-6"><Badge tone="sand">{experience.type}</Badge><h2 className="mt-5 text-xl font-black text-forest-900">{experience.title}</h2><p className="mt-2 text-xs font-bold uppercase tracking-wide text-clay">{experience.place}</p><p className="mt-3 flex-1 text-sm leading-6 text-ink/65">{experience.description}</p><p className="mt-5 flex items-center gap-2 border-t border-forest-900/10 pt-4 text-xs font-bold text-ink/55"><ShieldCheck className="h-4 w-4" />{experience.verificationStatus} profile format</p></Card>)}</div>
    <div className="mt-10 flex flex-col items-start justify-between gap-6 rounded-xl2 bg-forest-800 p-8 text-cream sm:flex-row sm:items-center"><div><h2 className="font-display text-3xl">Run a local tourism business?</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-cream/75">Preview the business portal and prepare the information needed for verification.</p></div><Button asChild variant="light"><Link href="/business">Open business portal <ArrowRight className="h-4 w-4" /></Link></Button></div>
  </section></>;
}
