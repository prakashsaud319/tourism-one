import type { Metadata } from "next";
import { AuthForm } from "@/components/forms/auth-form";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Sign In" };
export default function Page() {
  return <><PageHero eyebrow="Sign In" title="Welcome back to TOURISM ONE." text="Supabase Auth is the planned identity provider. Until it is configured, this page validates details without pretending to sign you in." /><section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><AuthForm mode="sign-in" /></section></>;
}
