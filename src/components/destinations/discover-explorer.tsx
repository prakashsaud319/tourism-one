"use client";
import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { destinations } from "@/modules/destinations/data";
import { TOURISM_TYPES, queryDestinations } from "@/modules/destinations/intelligence";
import type { Destination } from "@/types/domain";
import { DestinationCard } from "./destination-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const selectClass =
  "h-11 w-full rounded-xl border border-forest-900/15 bg-white px-3 text-sm font-semibold focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-100";

export function DiscoverExplorer({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [debounced, setDebounced] = useState(initialQuery);
  const [province, setProvince] = useState("All");
  const [district, setDistrict] = useState("All");
  const [category, setCategory] = useState("All");
  const [tourismType, setTourismType] = useState("All");
  const [facility, setFacility] = useState("All");
  const [season, setSeason] = useState("All");
  const [sort, setSort] = useState("relevance");
  const [page, setPage] = useState(1);
  const [remote, setRemote] = useState<{ data: Destination[]; total: number; pages: number; source: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query), 300);
    return () => clearTimeout(timer);
  }, [query]);
  useEffect(() => { setPage(1); }, [debounced, province, district, category, tourismType, facility, season, sort]);

  const provinces = useMemo(() => ["All", ...new Set(destinations.map((d) => d.province))], []);
  const districts = useMemo(
    () => ["All", ...new Set(destinations.filter((d) => province === "All" || d.province === province).map((d) => d.district))].sort(),
    [province],
  );
  const categories = useMemo(() => ["All", ...new Set(destinations.map((d) => d.category))], []);
  const facilities = useMemo(() => ["All", ...new Set(destinations.flatMap((d) => d.facilities))].sort(), []);

  const params = useMemo(() => {
    const p = new URLSearchParams();
    if (debounced) p.set("q", debounced);
    if (province !== "All") p.set("province", province);
    if (district !== "All") p.set("district", district);
    if (category !== "All") p.set("category", category);
    if (tourismType !== "All") p.set("tourismType", tourismType);
    if (facility !== "All") p.set("facility", facility);
    if (season !== "All") p.set("season", season);
    p.set("sort", sort);
    p.set("page", String(page));
    p.set("pageSize", "12");
    return p.toString();
  }, [debounced, province, district, category, tourismType, facility, season, sort, page]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/destinations?${params}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((payload) => {
        if (cancelled || !payload) return;
        setRemote({ data: payload.data, total: payload.meta.total, pages: payload.meta.pages, source: payload.meta.source });
      })
      .catch(() => { /* local fallback below stays */ })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [params]);

  const local = useMemo(
    () => queryDestinations(destinations, {
      q: debounced, province, district, category, tourismType, facility, season,
      sort: sort as never, page, pageSize: 12,
    }),
    [debounced, province, district, category, tourismType, facility, season, sort, page],
  );
  const results = remote?.data ?? local.data;
  const total = remote?.total ?? local.total;
  const pages = remote?.pages ?? local.pages;

  function clear() {
    setQuery(""); setProvince("All"); setDistrict("All"); setCategory("All");
    setTourismType("All"); setFacility("All"); setSeason("All"); setSort("relevance");
  }

  const filter = (label: string, value: string, set: (v: string) => void, options: string[]) => (
    <label className="grid gap-1 text-xs font-black uppercase tracking-wide text-ink/50">
      {label}
      <select value={value} onChange={(e) => set(e.target.value)} className={selectClass} aria-label={label}>
        {options.map((item) => <option key={item} value={item}>{item}</option>)}
      </select>
    </label>
  );

  return (
    <div>
      <div className="rounded-xl2 border border-forest-900/10 bg-white p-4 shadow-card">
        <label className="relative block">
          <span className="sr-only">Search destinations</span>
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/40" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, district, province, municipality, category or activity" className="pl-12" />
        </label>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filter("Province", province, (v) => { setProvince(v); setDistrict("All"); }, provinces)}
          {filter("District", district, setDistrict, districts)}
          {filter("Category", category, setCategory, categories)}
          {filter("Tourism type", tourismType, setTourismType, ["All", ...TOURISM_TYPES])}
          {filter("Facility", facility, setFacility, facilities)}
          {filter("Visiting season", season, setSeason, ["All", "Spring", "Autumn", "Winter", "Year-round", "Dry-season"])}
          <label className="grid gap-1 text-xs font-black uppercase tracking-wide text-ink/50">
            Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value)} className={selectClass} aria-label="Sort by">
              <option value="relevance">Relevance</option>
              <option value="alphabetical">Alphabetical</option>
              <option value="recent">Recently updated</option>
              <option value="most-saved">Most saved</option>
              <option value="most-reviewed">Most reviewed</option>
            </select>
          </label>
          <div className="flex items-end">
            <Button variant="outline" onClick={clear} className="w-full">Clear filters</Button>
          </div>
        </div>
      </div>
      <p className="mt-6 text-sm font-semibold text-ink/60" aria-live="polite">
        {loading ? "Searching..." : `${total} destination${total === 1 ? "" : "s"} found`}
        {remote ? ` · source: ${remote.source === "database" ? "database" : "labelled sample records"}` : ""}
      </p>
      {results.length ? (
        <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((destination) => <DestinationCard key={destination.id} destination={destination} />)}
        </div>
      ) : (
        <div className="mt-6 rounded-xl2 border border-dashed border-forest-900/25 bg-white p-10 text-center">
          <h2 className="font-display text-3xl text-forest-900">No destination matches those filters.</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-ink/65">Try a district, province or experience such as lake, pilgrimage or grassland, or clear a filter.</p>
          <Button className="mt-6" onClick={clear}>Show all destinations</Button>
        </div>
      )}
      {pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="text-sm font-bold text-ink/65">Page {page} of {pages}</span>
          <Button variant="outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}
