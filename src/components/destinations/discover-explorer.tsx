"use client";
import { Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { destinations, searchDestinations } from "@/modules/destinations/data";
import { DestinationCard } from "./destination-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
export function DiscoverExplorer({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("All");
  const categories = ["All", ...Array.from(new Set(destinations.map((d) => d.category)))];
  const results = useMemo(() => searchDestinations(query, category), [query, category]);
  return (
    <div>
      <div className="grid gap-3 rounded-xl2 border border-forest-900/10 bg-white p-4 shadow-card md:grid-cols-[1fr_240px_auto]">
        <label className="relative"><span className="sr-only">Search destinations</span><Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/40" /><Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by place, district or experience" className="pl-12" /></label>
        <label className="relative"><span className="sr-only">Category</span><SlidersHorizontal className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" /><select value={category} onChange={(e) => setCategory(e.target.value)} className="h-11 w-full appearance-none rounded-xl border border-forest-900/15 bg-white pl-11 pr-4 text-sm font-semibold focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-100">{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
        <Button variant="outline" onClick={() => { setQuery(""); setCategory("All"); }}>Clear filters</Button>
      </div>
      <p className="mt-6 text-sm font-semibold text-ink/60" aria-live="polite">{results.length} destination{results.length === 1 ? "" : "s"} found · sample records</p>
      {results.length ? <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{results.map((destination) => <DestinationCard key={destination.id} destination={destination} />)}</div> : (
        <div className="mt-6 rounded-xl2 border border-dashed border-forest-900/25 bg-white p-10 text-center"><h2 className="font-display text-3xl text-forest-900">No destination matches that search.</h2><p className="mx-auto mt-3 max-w-md text-sm leading-6 text-ink/65">Try a district, province or experience such as “lake”, “pilgrimage” or “grassland”.</p><Button className="mt-6" onClick={() => { setQuery(""); setCategory("All"); }}>Show all destinations</Button></div>
      )}
    </div>
  );
}
