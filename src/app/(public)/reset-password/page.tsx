import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/forms/auth-screens";
import { PageHero } from "@/components/layout/page-hero";
export const metadata: Metadata = { title: "Reset Password" };
export default function Page() {
  return <><PageHero eyebrow="Reset Password" title="Choose a new password." text="Use at least 8 characters with uppercase, lowercase and a number." /><section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8"><ResetPasswordForm /></section></>;
}
