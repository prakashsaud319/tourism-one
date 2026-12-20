"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, ClipboardList, Database, MapPinned, TriangleAlert } from "lucide-react";
import type { RoleConfig, RoleSection } from "@/modules/authentication/roles";
import { destinations } from "@/modules/destinations/data";
import { sampleBusinesses } from "@/modules/businesses/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import { DestinationCard } from "@/components/destinations/destination-card";
import dynamic from "next/dynamic";
const StatusChart = dynamic(() => import("./status-chart").then((mod) => mod.StatusChart), { ssr: false, loading: () => <div className="grid h-72 place-items-center text-sm text-ink/55">Loading chart...</div> });
import { readSaved } from "@/components/destinations/save-destination-button";
import { VerificationQueue } from "./verification-queue";
import { MySubmissions } from "./my-submissions";
import { AccountSavedPlaces, SavedItineraries } from "./account-library";
import { NotificationsPanel } from "./notifications-panel";
import { AuditLogViewer } from "./audit-log-viewer";
import { BusinessProfileManager, ServicesManager } from "./business-manager";
import { EvidenceUploader } from "./evidence-uploader";
import { EnquiryInbox, MyEnquiries } from "./enquiries-panel";
import { DestinationManager } from "./destination-manager";
import { AnalyticsPanel, BusinessAnalytics } from "./analytics-panel";
import { communityReportSchema } from "@/schemas/forms";
import { useLocale } from "@/i18n/locale-provider";
import { sectionText } from "@/i18n/dashboard";

function Overview({ config }: { config: RoleConfig }) {
  const { locale } = useLocale();
  const cards = [
    { label: "Sample destinations", value: destinations.length, note: "Clearly labelled Phase 1 records", icon: MapPinned },
    { label: "Workspace modules", value: config.sections.length, note: "Routes and boundaries established", icon: ClipboardList },
    { label: "Verified live records", value: 0, note: "No fabricated operational data", icon: CheckCircle2 },
    { label: "Database status", value: "Ready", note: "Schema prepared; connection pending", icon: Database },
  ];
  return (
    <div className="space-y-6">
      <section className="rounded-xl2 bg-forest-800 p-6 text-cream shadow-soft sm:p-8">
        <Badge tone="sand">{config.role.replaceAll("_", " ")}</Badge>
        <h2 className="mt-4 max-w-2xl font-display text-4xl leading-tight">A working foundation, with unfinished integrations labelled honestly.</h2>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-cream/75">Explore every module from the sidebar. Forms validate input, sample data is marked, and nothing pretends to have saved to a live database.</p>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, note, icon: Icon }) => <Card key={label} className="p-5"><Icon className="h-6 w-6 text-clay" /><p className="mt-4 text-3xl font-black text-forest-900">{value}</p><h3 className="mt-1 font-bold">{label}</h3><p className="mt-1 text-sm text-ink/60">{note}</p></Card>)}
      </div>
      {(config.role === "TOURISM_AUTHORITY" || config.role === "LOCAL_BUSINESS") && <Card className="p-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-display text-2xl text-forest-900">Record readiness</h3><p className="text-sm text-ink/60">Sample versus verified records. This is not tourism statistics.</p></div><Badge tone="clay">Sample data</Badge></div><div className="mt-5"><StatusChart data={[{ name: "Destinations", verified: 0, pending: 0, sample: destinations.length }, { name: "Businesses", verified: 0, pending: 0, sample: sampleBusinesses.length }, { name: "Reports", verified: 0, pending: 0, sample: 0 }, { name: "Enquiries", verified: 0, pending: 0, sample: 0 }]} /></div></Card>}
      <Card className="p-6"><h3 className="font-display text-2xl text-forest-900">Module map</h3><div className="mt-5 grid gap-3 md:grid-cols-2">{config.sections.slice(1).map((section) => <Link key={section.slug} href={`${config.path}/${section.slug}`} className="group rounded-xl border border-forest-900/10 p-4 hover:border-clay"><span className="flex items-center justify-between gap-3 font-bold text-forest-900">{sectionText(config.role, section.slug, locale)?.label ?? section.label}<ArrowRight className="h-4 w-4 text-clay transition group-hover:translate-x-1" /></span><span className="mt-2 block text-sm leading-6 text-ink/62">{sectionText(config.role, section.slug, locale)?.description ?? section.description}</span><span className="mt-3 block"><Badge tone={section.status === "Preview" ? "green" : "clay"}>{section.status}</Badge></span></Link>)}</div></Card>
    </div>
  );
}

function SavedDestinations() {
  const [slugs, setSlugs] = useState<string[]>([]);
  useEffect(() => { setSlugs(readSaved()); }, []);
  const saved = destinations.filter((destination) => slugs.includes(destination.slug));
  if (!saved.length) return <EmptyState title="No saved destinations yet." text="Save a destination from its detail page and it will appear here on this device." action={<Button asChild><Link href="/discover">Explore destinations</Link></Button>} />;
  return <div className="grid gap-6 md:grid-cols-2">{saved.map((destination) => <DestinationCard key={destination.id} destination={destination} />)}</div>;
}

function EmptyState({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return <Card className="border-dashed p-10 text-center"><ClipboardList className="mx-auto h-10 w-10 text-moss" /><h3 className="mt-4 font-display text-3xl text-forest-900">{title}</h3><p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-ink/65">{text}</p>{action && <div className="mt-6">{action}</div>}</Card>;
}

function ReportForm({ section }: { section: RoleSection }) {
  const { t } = useLocale();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const type = section.slug === "road-conditions" ? "road-condition" : section.slug === "destination-changes" ? "destination-change" : section.slug === "cultural-events" ? "cultural-event" : "destination-info";
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage("");
    const form = new FormData(event.currentTarget);
    const parsed = communityReportSchema.safeParse({ reportType: type, title: form.get("title"), location: form.get("location"), details: form.get("details"), contactEmail: form.get("contactEmail") });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check the form and try again."); return; }
    const response = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
    const payload = await response.json() as { message?: string };
    setMessage(payload.message ?? "Submitted.");
  }
  return (
    <Card className="p-6 sm:p-8">
      <form onSubmit={submit} className="grid gap-5">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="grid gap-2"><Label htmlFor="title">{t("report.title")}</Label><Input id="title" name="title" placeholder="Short, specific title" required /></div>
          <div className="grid gap-2"><Label htmlFor="location">{t("report.location")}</Label><Input id="location" name="location" placeholder="Place, ward, district" required /></div>
        </div>
        <div className="grid gap-2"><Label htmlFor="details">{t("report.details")}</Label><Textarea id="details" name="details" placeholder="What changed, when did you observe it, and how can a reviewer verify it?" required /></div>
        <div className="grid gap-2"><Label htmlFor="contactEmail">{t("report.contactEmail")}</Label><Input id="contactEmail" name="contactEmail" type="email" placeholder="you@example.com" /></div>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
        {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
        <Button type="submit" className="w-fit">{t("report.submit")}</Button>
      </form>
    </Card>
  );
}

function ProfileForm({ config }: { config: RoleConfig }) {
  const { t } = useLocale();
  const [message, setMessage] = useState("");
  return <Card className="p-6 sm:p-8"><form className="grid gap-5" onSubmit={(e) => { e.preventDefault(); setMessage("Profile fields validate locally. Saving requires Supabase Auth and the PostgreSQL database, which are not connected in this preview."); }}>
    <div className="grid gap-5 md:grid-cols-2"><div className="grid gap-2"><Label htmlFor="profile-name">{config.role === "LOCAL_BUSINESS" ? "Business name" : "Display name"}</Label><Input id="profile-name" required placeholder="Enter a name" /></div><div className="grid gap-2"><Label htmlFor="profile-place">{t("report.location")}</Label><Input id="profile-place" required placeholder="Town, district" /></div></div>
    <div className="grid gap-2"><Label htmlFor="profile-about">About</Label><Textarea id="profile-about" required placeholder="Describe services, accessibility, languages and verification evidence." /></div>
    {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
    <Button type="submit" className="w-fit">Validate profile</Button>
  </form></Card>;
}

export function DashboardContent({ config, section }: { config: RoleConfig; section: RoleSection }) {
  const { locale } = useLocale();
  const text = sectionText(config.role, section.slug, locale);
  if (section.slug === "overview") return <Overview config={config} />;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><Badge tone={section.status === "Preview" ? "green" : "clay"}>{section.status}</Badge><h2 className="mt-3 font-display text-4xl text-forest-900">{text?.label ?? section.label}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-ink/65">{text?.description ?? section.description}</p></div>
      </div>
      {section.slug === "explore" && <div className="grid gap-6 md:grid-cols-2">{destinations.slice(0, 4).map((destination) => <DestinationCard key={destination.id} destination={destination} />)}</div>}
      {section.slug === "saved" && <><AccountSavedPlaces /><SavedDestinations /></>}
      {["submit-information", "road-conditions", "destination-changes", "cultural-events"].includes(section.slug) && <ReportForm section={section} />}
      {section.slug === "profile" && config.role === "LOCAL_BUSINESS" && <><BusinessProfileManager /><EvidenceUploader /></>}
      {section.slug === "services" && <ServicesManager />}
      {section.slug === "enquiries" && config.role === "LOCAL_BUSINESS" && <EnquiryInbox />}
      {section.slug === "enquiries" && config.role === "TOURIST" && <MyEnquiries />}
      {(section.slug === "settings" || (section.slug === "profile" && config.role !== "LOCAL_BUSINESS")) && <ProfileForm config={config} />}
      {section.slug === "verification" && <VerificationQueue />}
      {section.slug === "notifications" && <NotificationsPanel />}
      {section.slug === "audit-log" && <AuditLogViewer />}
      {section.slug === "my-submissions" && <MySubmissions />}
      {section.slug === "planning" && <SavedItineraries />}
      {section.slug === "destinations" && <DestinationManager />}
      {section.slug === "analytics" && config.role === "TOURISM_AUTHORITY" && <AnalyticsPanel />}
      {section.slug === "analytics" && config.role === "LOCAL_BUSINESS" && <BusinessAnalytics />}
      {!["explore", "saved", "submit-information", "road-conditions", "destination-changes", "cultural-events", "profile", "settings", "planning", "destinations", "analytics", "verification", "my-submissions", "notifications", "audit-log", "services", "enquiries"].includes(section.slug) && (
        <EmptyState title="This module boundary is ready." text="The route, role ownership and data model are established. Live records will appear after authentication, database and verification workflows are connected; no sample activity is being presented as real." action={<Button asChild variant="outline"><Link href={config.path}>Return to overview</Link></Button>} />
      )}
      <div className="flex gap-3 rounded-xl2 border border-gold/40 bg-[#fff8e8] p-5 text-sm leading-6 text-[#6b5320]"><TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" /><p><strong>Phase 1 status:</strong> this workspace is a development preview. Role enforcement activates with Supabase Auth; records persist after PostgreSQL/PostGIS is connected.</p></div>
    </div>
  );
}
