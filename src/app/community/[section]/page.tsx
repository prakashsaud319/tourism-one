import { notFound } from "next/navigation";
import { DashboardShell } from "@/components/dashboards/dashboard-shell";
import { DashboardContent } from "@/components/dashboards/dashboard-content";
import { roleConfigs } from "@/modules/authentication/roles";
export function generateStaticParams() { return roleConfigs.community.sections.filter((s) => s.slug !== "overview").map((s) => ({ section: s.slug })); }
export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const config = roleConfigs.community;
  const { section: sectionSlug } = await params;
  const section = config.sections.find((item) => item.slug === sectionSlug);
  if (!section || section.slug === "overview") notFound();
  return <DashboardShell config={config} activeSlug={section.slug}><DashboardContent config={config} section={section} /></DashboardShell>;
}
