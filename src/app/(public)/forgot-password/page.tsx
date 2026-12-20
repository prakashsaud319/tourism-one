import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/forms/auth-screens";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Forgot Password" };
export default function Page() {
  return <><PageHero eyebrow="Forgot Password" title="Reset your password." text="Enter your account email and we will send a secure reset link." /><section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><ForgotPasswordForm /></section></>;
}
