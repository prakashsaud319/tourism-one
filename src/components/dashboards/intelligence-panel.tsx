"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { IntelligenceOverview } from "@/modules/analytics/intelligence";

function Bars({ title, rows, note }: { title: string; rows: Array<{ label: string; count: number }>; note: string }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <Card className="p-6">
      <h2 className="font-display text-2xl text-forest-900">{title}</h2>
      <div className="mt-4 grid gap-2">
        {rows.map((row) => (
          <div key={row.label} className="grid grid-cols-[150px_1fr_36px] items-center gap-3 text-sm">
            <span className="truncate font-semibold text-ink/70">{row.label}</span>
            <span className="h-3 rounded-full bg-sand">
              <span className="block h-3 rounded-full bg-forest-700" style={{ width: `${(row.count / max) * 100}%` }} />
            </span>
            <strong className="text-right text-forest-900">{row.count}</strong>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs font-semibold text-ink/50">{note}</p>
    </Card>
  );
}

export function IntelligencePanel() {
  const [data, setData] = useState<IntelligenceOverview | null>(null);
  const [province, setProvince] = useState("");
  const [question, setQuestion] = useState("");
  const [insight, setInsight] = useState("");
  const [error, setError] = useState("");

  async function load(selectedProvince: string, asked?: string) {
    const params = new URLSearchParams();
    if (selectedProvince) params.set("province", selectedProvince);
    if (asked) params.set("question", asked);
    const response = await fetch(`/api/analytics/overview?${params}`).catch(() => null);
    const payload = response ? await response.json().catch(() => null) : null;
    if (!payload?.data) { setError("Intelligence data could not be loaded."); return; }
    setData(payload.data);
    if (payload.insight) setInsight(payload.insight);
  }

  useEffect(() => { load(""); }, []);

  if (error) return <p role="alert" className="rounded-xl bg-red-50 p-4 font-semibold text-red-800">{error}</p>;
  if (!data) return <p className="font-semibold text-ink/60">Loading authority intelligence...</p>;

  const kpis: Array<[string, number]> = [
    ["Destinations held", data.kpis.totalDestinations],
    ["Verified destinations", data.kpis.verifiedDestinations],
    ["Sample destinations", data.kpis.sampleDestinations],
    ["Districts covered", data.kpis.districtsCovered],
    ["Provinces covered", data.kpis.provincesCovered],
    ["Businesses held", data.kpis.totalBusinesses],
  ];

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink/60">
            Scope: {data.scope} · Generated {new Date(data.generatedAt).toLocaleString()}
          </p>
          <p className="mt-1 text-sm font-semibold text-clay">{data.source}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select value={province} aria-label="Province filter"
            onChange={(e) => { setProvince(e.target.value); load(e.target.value); }}
            className="h-11 rounded-xl border border-forest-900/15 bg-white px-3 text-sm font-semibold">
            <option value="">All provinces</option>
            {data.destinationsByProvince.map((p) => <option key={p.label} value={p.label}>{p.label}</option>)}
          </select>
          <Button asChild variant="outline">
            <a href={`/api/analytics/export?format=csv${province ? `&province=${encodeURIComponent(province)}` : ""}`}>Export CSV</a>
          </Button>
          <Button asChild variant="outline">
            <a href={`/api/analytics/export?format=json${province ? `&province=${encodeURIComponent(province)}` : ""}`}>Export JSON</a>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map(([label, value]) => (
          <Card key={label} className="p-5">
            <p className="text-xs font-black uppercase tracking-wide text-clay">{label}</p>
            <p className="mt-2 font-display text-4xl text-forest-900">{value}</p>
            <p className="mt-1 text-xs font-semibold text-ink/50">Count of held records · {data.scope}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Bars title="Destinations by province" rows={data.destinationsByProvince} note="Unit: held destination records." />
        <Bars title="Top districts" rows={data.destinationsByDistrict} note="Unit: held destination records per district." />
        <Bars title="Destinations by category" rows={data.destinationsByCategory} note="Unit: held destination records." />
        <Bars title="Businesses by category" rows={data.businessesByCategory} note="Unit: held business records. No revenue or impact claim." />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <h2 className="font-display text-2xl text-forest-900">Reliability</h2>
          <ul className="mt-3 grid gap-2 text-sm leading-6 text-ink/72">
            <li>With source reference: <strong>{data.reliability.withSourceReference}</strong></li>
            <li>Missing source: <strong>{data.reliability.missingSourceReference}</strong></li>
            <li>With image: <strong>{data.reliability.withLicensedImage}</strong></li>
            <li>{data.reliability.note}</li>
          </ul>
          <p className="mt-3 text-xs font-semibold text-ink/50">
            Freshness: {data.reliability.freshnessRules.map((r) => `${r.dataType} ${r.reviewWithinDays}d`).join(" · ")}
          </p>
        </Card>
        <Card className="p-6">
          <h2 className="font-display text-2xl text-forest-900">Coverage gaps</h2>
          <p className="mt-3 text-sm leading-6 text-ink/72">
            <strong>{data.coverageGaps.destinationsWithNoLinkedBusinessRecord}</strong> destinations have no linked
            business record. Examples: {data.coverageGaps.examples.join(", ")}.
          </p>
          <p className="mt-3 text-xs font-semibold text-clay">{data.coverageGaps.label}</p>
        </Card>
        <Card className="p-6">
          <h2 className="font-display text-2xl text-forest-900">Accessibility & sustainability</h2>
          <ul className="mt-3 grid gap-2 text-sm leading-6 text-ink/72">
            <li>Accessibility info recorded: <strong>{data.accessibility.withRecordedInfo}</strong></li>
            <li>Unknown / unrecorded: <strong>{data.accessibility.unknownOrUnrecorded}</strong></li>
            <li>Nature/conservation records: <strong>{data.sustainability.natureConservationRecords}</strong></li>
            <li>{data.accessibility.note}</li>
          </ul>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="font-display text-2xl text-forest-900">Ask the data</h2>
        <p className="mt-2 text-sm text-ink/60">
          Answers are computed from held records only — no invented statistics, missing data disclosed.
        </p>
        <form className="mt-4 flex flex-wrap gap-3" onSubmit={(e) => { e.preventDefault(); load(province, question); }}>
          <Input value={question} onChange={(e) => setQuestion(e.target.value)}
            placeholder="Which district has the most destinations?" className="min-w-64 flex-1" aria-label="Insight question" />
          <Button type="submit">Ask</Button>
        </form>
        {insight && <p role="status" className="mt-4 rounded-xl bg-sand p-4 font-semibold leading-7 text-[#6b5320]">{insight}</p>}
      </Card>
    </div>
  );
}
