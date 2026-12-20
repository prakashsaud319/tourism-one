import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BarChart3, Building2, Compass, Landmark, Map, MessagesSquare, Search, ShieldCheck, Sparkles, Users } from "lucide-react";
import { destinations, localExperiences } from "@/modules/destinations/data";
import { DestinationCard } from "@/components/destinations/destination-card";
import { HomeHero } from "@/components/home/home-hero";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const roles = [
  { icon: Compass, title: "Tourists", text: "Find destinations with visible sources, save places and prepare journeys with fewer unknowns.", href: "/tourist" },
  { icon: Building2, title: "Local businesses", text: "Homestays, guides and restaurants gain structured profiles that can be verified and discovered.", href: "/business" },
  { icon: Users, title: "Communities", text: "Local knowledge, road conditions and cultural events enter a reviewable contribution flow.", href: "/community" },
  { icon: Landmark, title: "Authorities", text: "Destination records, verification queues and reports are coordinated in one accountable workspace.", href: "/admin" },
];
const features = [
  { icon: Search, title: "Smart Destination Discovery", text: "Search by place, district, category and experience." },
  { icon: Map, title: "Interactive Tourism Map", text: "OpenStreetMap-based locations with PostGIS-ready spatial data." },
  { icon: Sparkles, title: "AI Travel Planning", text: "A transparent planner now, with a Gemini service boundary for Phase 2." },
  { icon: Building2, title: "Local Business Connection", text: "Verifiable profiles for the people who provide tourism services." },
  { icon: MessagesSquare, title: "Community Updates", text: "Dated, located reports instead of scattered social posts." },
  { icon: BarChart3, title: "Tourism Intelligence", text: "Operational insight from verified records, never invented statistics." },
];

export default function HomePage() {
  return (
    <>
      <HomeHero />

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div><p className="text-xs font-black uppercase tracking-[0.18em] text-clay">How it works</p><h2 className="mt-3 font-display text-5xl leading-tight text-forest-900">Four groups. One shared source of truth.</h2></div>
          <p className="max-w-2xl text-base leading-7 text-ink/68">Tourism information becomes useful when the people who travel, host, live in and govern a destination can work from the same verified record.</p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {roles.map(({ icon: Icon, title, text, href }, index) => (
            <Link key={title} href={href} className="group rounded-xl2 border border-forest-900/10 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-soft">
              <span className="flex items-center justify-between"><span className="grid h-12 w-12 place-items-center rounded-full bg-forest-50 text-forest-800"><Icon className="h-6 w-6" /></span><span className="font-display text-3xl text-sand">0{index + 1}</span></span>
              <h3 className="mt-6 text-xl font-black text-forest-900">{title}</h3><p className="mt-3 text-sm leading-6 text-ink/65">{text}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-clay">Open workspace <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[#f3efe5] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div><p className="text-xs font-black uppercase tracking-[0.18em] text-clay">Featured destinations</p><h2 className="mt-3 font-display text-5xl text-forest-900">Begin in Nepal.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-ink/65">Phase 1 destination records demonstrate the data model. Their source and sample status remain visible on every card and detail page.</p></div>
            <Button asChild variant="outline"><Link href="/discover">View all destinations</Link></Button>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{destinations.slice(0, 6).map((destination) => <DestinationCard key={destination.id} destination={destination} />)}</div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-clay">Platform features</p>
        <h2 className="mt-3 max-w-3xl font-display text-5xl leading-tight text-forest-900">Intelligence that stays accountable to place.</h2>
        <div className="mt-10 grid gap-px overflow-hidden rounded-xl2 border border-forest-900/10 bg-forest-900/10 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => <article key={title} className="bg-white p-7"><Icon className="h-7 w-7 text-clay" /><h3 className="mt-5 text-lg font-black text-forest-900">{title}</h3><p className="mt-2 text-sm leading-6 text-ink/65">{text}</p></article>)}
        </div>
      </section>

      <section className="bg-forest-900 py-20 text-cream">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6"><div><p className="text-xs font-black uppercase tracking-[0.18em] text-gold">Local experiences</p><h2 className="mt-3 font-display text-5xl">The destination is also its people.</h2></div><Button asChild variant="light"><Link href="/local-connect">Explore Local Connect</Link></Button></div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {localExperiences.map((experience) => <article key={experience.id} className="rounded-xl2 border border-white/12 bg-white/[0.06] p-6"><Badge tone="sand">{experience.type}</Badge><h3 className="mt-5 text-xl font-black">{experience.title}</h3><p className="mt-2 text-xs font-bold uppercase tracking-wide text-gold">{experience.place}</p><p className="mt-3 text-sm leading-6 text-cream/72">{experience.description}</p></article>)}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div><p className="text-xs font-black uppercase tracking-[0.18em] text-clay">Sustainability and accessibility</p><h2 className="mt-3 font-display text-5xl leading-tight text-forest-900">Better information should leave places stronger.</h2></div>
        <div className="space-y-5 text-base leading-7 text-ink/70">
          <p>TOURISM ONE is designed to surface carrying-capacity concerns, seasonal conditions, accessible facilities, local ownership and community-approved cultural information alongside the usual travel inspiration.</p>
          <p>Verification is not a badge added at the end. Source, update date, location and review status are part of the record from the beginning.</p>
          <Button asChild variant="outline"><Link href="/about">Read the platform principles</Link></Button>
        </div>
      </section>
    </>
  );
}
