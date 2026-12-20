import type { Metadata } from "next";
import { ProfileSettings } from "@/components/forms/profile-settings";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Profile Settings" };
export default function Page() {
  return <><PageHero eyebrow="Profile" title="Your profile and account." text="Manage your details, language, notification preferences and password. Role and status are administrator-managed." /><section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><ProfileSettings /></section></>;
}
