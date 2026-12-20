import type { UserRole } from "@/types/domain";
export interface RoleSection { slug: string; label: string; description: string; status: "Preview" | "Integration pending"; }
export interface RoleConfig {
  role: UserRole; path: string; title: string; audience: string; summary: string; sections: RoleSection[];
}
const s = (slug: string, label: string, description: string, status: RoleSection["status"] = "Preview"): RoleSection => ({ slug, label, description, status });
export const roleConfigs: Record<string, RoleConfig> = {
  tourist: {
    role: "TOURIST", path: "/tourist", title: "Tourist workspace", audience: "For travellers",
    summary: "Discover destinations, save places and prepare journeys with information whose source and verification status stay visible.",
    sections: [
      s("overview", "Dashboard overview", "Your saved places, draft trips and destination updates in one view."),
      s("explore", "Explore destinations", "Browse the destination catalogue and open detailed destination records."),
      s("saved", "Saved destinations", "Places saved on this device during Phase 1 preview."),
      s("trips", "My trips", "Draft itineraries will sync here after account and database integration."),
      s("planning", "Travel planning", "Build a structured trip outline before live AI planning is connected."),
      s("enquiries", "My enquiries", "Enquiries you sent to verified local businesses and their replies."),
      s("nearby", "Nearby facilities", "Location-based facilities require verified business data and device permission."),
      s("notifications", "Notifications", "Decisions on your saved places, trips and account updates."),
      s("settings", "Profile and settings", "Account preferences connect through Supabase Auth in Phase 2.", "Integration pending"),
    ],
  },
  business: {
    role: "LOCAL_BUSINESS", path: "/business", title: "Local business portal", audience: "For tourism businesses",
    summary: "Give homestays, guides, restaurants and experience providers a structured, verifiable digital presence.",
    sections: [
      s("overview", "Business overview", "Profile completeness, listing status and enquiry readiness."),
      s("profile", "My business profile", "Prepare the information reviewers need to verify a business."),
      s("services", "Services and listings", "Structure services, prices, capacity and accessibility information."),
      s("availability", "Availability management", "Calendar sync and booking rules are Phase 2 integrations.", "Integration pending"),
      s("enquiries", "Customer enquiries", "Reply to tourist enquiries sent to your verified listing."),
      s("analytics", "Business analytics", "Privacy-respecting listing insights after real traffic data exists."),
      s("notifications", "Notifications", "Verification decisions and enquiry updates for your listing."),
      s("settings", "Profile settings", "Team access and account controls connect through Supabase Auth.", "Integration pending"),
    ],
  },
  community: {
    role: "COMMUNITY_MEMBER", path: "/community", title: "Community reporting portal", audience: "For local communities",
    summary: "Contribute destination knowledge, road conditions, changes and cultural events through a reviewable process.",
    sections: [
      s("overview", "Community overview", "Submission guidance and the current review workflow."),
      s("submit-information", "Submit destination information", "Propose corrections or new destination knowledge for verification."),
      s("road-conditions", "Report road conditions", "Share dated, located access information for travellers and authorities."),
      s("destination-changes", "Report destination changes", "Flag closures, damage, new facilities or changed opening arrangements."),
      s("cultural-events", "Cultural event submissions", "Submit community-approved event information with dates and contacts."),
      s("my-submissions", "My submissions", "Submitted records appear after account and database integration.", "Integration pending"),
      s("submission-status", "Submission status", "Track review decisions and requests for more evidence."),
      s("notifications", "Notifications", "Review decisions and evidence requests on your submissions."),
    ],
  },
  admin: {
    role: "TOURISM_AUTHORITY", path: "/admin", title: "Tourism authority dashboard", audience: "For authorities and administrators",
    summary: "Coordinate destination records, business verification, community reports and tourism intelligence from one accountable workspace.",
    sections: [
      s("overview", "Overview", "Operational queues and data-quality signals from connected records."),
      s("destinations", "Destination management", "Review destination records, sources and verification status."),
      s("businesses", "Business management", "Verify local businesses and manage listing quality."),
      s("community-reports", "Community reports", "Triage located reports from community contributors."),
      s("verification", "Verification queue", "Approve, reject or request evidence with an audit trail."),
      s("audit-log", "Audit log", "Every verification decision with actor, previous and new status."),
      s("notifications", "Notifications", "New submissions waiting for review."),
      s("users", "User management", "Role assignment connects through Supabase Auth and database policies.", "Integration pending"),
      s("analytics", "Analytics", "Tourism intelligence from verified platform activity, never invented statistics."),
      s("settings", "System settings", "Platform configuration and integration health.", "Integration pending"),
    ],
  },
};
export function canAccessRole(userRole: UserRole | null, requiredRole: UserRole, demoMode: boolean) {
  return demoMode || userRole === requiredRole || userRole === "TOURISM_AUTHORITY";
}
