import type { Metadata } from "next";
import { RegistrationForm } from "@/components/forms/registration-form";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Business Registration" };
export default function Page() {
  return <><PageHero eyebrow="Business Registration" title="Register your tourism business." text="Join Local Connect. Accounts start pending verification and are approved by a tourism authority." /><section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><RegistrationForm role="business" /></section></>;
}
