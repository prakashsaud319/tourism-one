"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { countOf, totalOf, verifiedShare, type StatusCount } from "@/modules/analytics/summary";

const StatusChart = dynamic(() => import("./status-chart").then((mod) => mod.StatusChart), {
  ssr: false,
  loading: () => <div className="grid h-72 place-items-center text-sm text-ink/55">Loading chart...</div>,
});

interface AnalyticsData {
  source: string;
  note?: string;
  destinations: StatusCount[];
  businesses: StatusCount[];
  reports: StatusCount[];
  enquiries: StatusCount[];
  usersByRole: StatusCount[];
  savedPlaces: number;
  tripPlans: number;
  unreadNotifications: number;
  verificationDecisions30d: number;
  dataQuality: { businessesWithoutServices: number };
  topSavedDestinations: Array<{ name: string; slug: string; saves: number }>;
}

function StatCard({ label, value, detail }: { label: string; value: string | number; detail: string }) {
  return (
    <Card className="p-5">
      <p className="text-xs font-black uppercase tracking-wide text-ink/50">{label}</p>
      <p className="mt-2 font-display text-4xl text-forest-900">{value}</p>
      <p className="mt-1 text-sm text-ink/60">{detail}</p>
    </Card>
  );
}

function StatusList({ title, counts }: { title: string; counts: StatusCount[] }) {
  return (
    <Card className="p-5">
      <h3 className="font-display text-xl text-forest-900">{title}</h3>
      {counts.length === 0 ? (
        <p className="mt-2 text-sm text-ink/60">No records yet.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {counts.map((item) => (
            <li key={item.status} className="flex items-center justify-between text-sm">
              <span className="font-semibold text-ink/70">{item.status.replaceAll("_", " ")}</span>
              <strong className="text-forest-900">{item.count}</strong>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function AnalyticsPanel() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [message, setMessage] = useState("Loading analytics...");

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch("/api/admin/analytics");
        if (response.ok) {
          setData(await response.json());
          setMessage("");
          return;
        }
        // Signed out / database not connected: show labelled sample counts.
        const sample = await fetch("/api/analytics/sample");
        const payload = await sample.json();
        setData(payload);
        setMessage(payload.note ?? "");
      } catch {
        setMessage("Analytics could not be reached.");
      }
    })();
  }, []);

  if (!data) return <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>;

  const chartData = [
    { name: "Destinations", verified: countOf(data.destinations, "VERIFIED"), pending: countOf(data.destinations, "PENDING") + countOf(data.destinations, "NEEDS_REVIEW"), sample: countOf(data.destinations, "SAMPLE") },
    { name: "Businesses", verified: countOf(data.businesses, "VERIFIED"), pending: countOf(data.businesses, "PENDING") + countOf(data.businesses, "NEEDS_REVIEW"), sample: countOf(data.businesses, "SAMPLE") },
    { name: "Reports", verified: countOf(data.reports, "APPROVED"), pending: countOf(data.reports, "SUBMITTED") + countOf(data.reports, "UNDER_REVIEW"), sample: 0 },
    { name: "Enquiries", verified: countOf(data.enquiries, "REPLIED"), pending: countOf(data.enquiries, "NEW"), sample: 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Badge tone={data.source === "database" ? "green" : "sand"}>
          {data.source === "database" ? "Live database counts" : "Sample record counts"}
        </Badge>
        <p className="text-sm text-ink/60">Every number is a count of platform records. No visitor, revenue or official tourism statistics are shown or invented.</p>
      </div>
      {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Destinations" value={totalOf(data.destinations)} detail={`${verifiedShare(data.destinations)}% verified`} />
        <StatCard label="Businesses" value={totalOf(data.businesses)} detail={`${verifiedShare(data.businesses)}% verified`} />
        <StatCard label="Community reports" value={totalOf(data.reports)} detail={`${countOf(data.reports, "SUBMITTED")} waiting for review`} />
        <StatCard label="Enquiries" value={totalOf(data.enquiries)} detail={`${countOf(data.enquiries, "NEW")} new, ${countOf(data.enquiries, "REPLIED")} replied`} />
        <StatCard label="Saved places" value={data.savedPlaces} detail="Account saves across all tourists" />
        <StatCard label="Saved itineraries" value={data.tripPlans} detail="Trip outlines stored by users" />
        <StatCard label="Decisions (30 days)" value={data.verificationDecisions30d} detail="Verification decisions recorded" />
        <StatCard label="Unread notifications" value={data.unreadNotifications} detail="Across all accounts" />
      </div>

      <Card className="p-6">
        <h3 className="font-display text-2xl text-forest-900">Record readiness</h3>
        <p className="mt-1 text-sm text-ink/60">Verified vs pending vs sample records, counted from the platform itself.</p>
        <div className="mt-5"><StatusChart data={chartData} /></div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatusList title="Destinations by status" counts={data.destinations} />
        <StatusList title="Businesses by status" counts={data.businesses} />
        <StatusList title="Reports by status" counts={data.reports} />
        <StatusList title="Users by role" counts={data.usersByRole} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <h3 className="font-display text-xl text-forest-900">Data-quality signals</h3>
          <ul className="mt-3 space-y-2 text-sm text-ink/70">
            <li className="flex justify-between"><span>Businesses without services</span><strong className="text-forest-900">{data.dataQuality.businessesWithoutServices}</strong></li>
            <li className="flex justify-between"><span>Destinations still SAMPLE</span><strong className="text-forest-900">{countOf(data.destinations, "SAMPLE")}</strong></li>
            <li className="flex justify-between"><span>Businesses still SAMPLE</span><strong className="text-forest-900">{countOf(data.businesses, "SAMPLE")}</strong></li>
            <li className="flex justify-between"><span>Reports needing evidence</span><strong className="text-forest-900">{countOf(data.reports, "NEEDS_EVIDENCE")}</strong></li>
          </ul>
        </Card>
        <Card className="p-5">
          <h3 className="font-display text-xl text-forest-900">Most saved destinations</h3>
          {data.topSavedDestinations.length === 0 ? (
            <p className="mt-2 text-sm text-ink/60">No account saves yet.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {data.topSavedDestinations.map((item) => (
                <li key={item.slug} className="flex justify-between text-sm">
                  <span className="font-semibold text-ink/70">{item.name}</span>
                  <strong className="text-forest-900">{item.saves} save(s)</strong>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

export function BusinessAnalytics() {
  const [data, setData] = useState<any>(null);
  const [message, setMessage] = useState("Loading your analytics...");
  useEffect(() => {
    (async () => {
      try {
        const response = await fetch("/api/businesses/analytics");
        const payload = await response.json();
        if (!response.ok) {
          setMessage(response.status === 401 ? "Sign in with a Local Business account to see your numbers." : payload.message ?? payload.error ?? "Analytics could not load.");
          return;
        }
        setData(payload);
        setMessage("");
      } catch {
        setMessage("Analytics could not be reached.");
      }
    })();
  }, []);
  if (!data) return <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>;
  const enquiries: StatusCount[] = data.enquiries ?? [];
  return (
    <div className="space-y-6">
      <p className="text-sm text-ink/60">Only your own listings, services and enquiries. No invented traffic or revenue numbers.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Listings" value={data.listings.length} detail={data.listings.map((l: any) => l.verificationStatus).join(", ") || "None yet"} />
        <StatCard label="Services" value={data.services.total} detail={`${data.services.active} active`} />
        <StatCard label="Enquiries" value={totalOf(enquiries)} detail={`${countOf(enquiries, "NEW")} new`} />
        <StatCard label="Replied" value={countOf(enquiries, "REPLIED")} detail="Enquiries you answered" />
      </div>
      <StatusList title="Enquiries by status" counts={enquiries} />
    </div>
  );
}
