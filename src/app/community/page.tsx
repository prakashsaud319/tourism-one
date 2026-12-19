import { DashboardShell } from "@/components/dashboards/dashboard-shell";
import { DashboardContent } from "@/components/dashboards/dashboard-content";
import { roleConfigs } from "@/modules/authentication/roles";
export default function Page() {
  const config = roleConfigs.community;
  return <DashboardShell config={config} activeSlug="overview"><DashboardContent config={config} section={config.sections[0]} /></DashboardShell>;
}
