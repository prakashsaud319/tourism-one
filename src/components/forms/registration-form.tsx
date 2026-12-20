"use client";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import {
  BUSINESS_CATEGORIES,
  businessRegistrationSchema,
  communityRegistrationSchema,
  touristRegistrationSchema,
} from "@/schemas/forms";
import { createSupabaseBrowserClient } from "@/services/external/supabase/client";

export type RegistrationRole = "tourist" | "business" | "community";

const ROLE_VALUE = {
  tourist: "TOURIST",
  business: "LOCAL_BUSINESS",
  community: "COMMUNITY_MEMBER",
} as const;

const selectClass =
  "h-11 rounded-xl border border-forest-900/15 bg-white px-4 text-sm font-semibold focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-100";

function Field({ label, name, type = "text", placeholder, required = true, autoComplete }: {
  label: string; name: string; type?: string; placeholder?: string; required?: boolean; autoComplete?: string;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={name}>{label}{required ? "" : " (optional)"}</Label>
      <Input id={name} name={name} type={type} placeholder={placeholder} required={required} autoComplete={autoComplete} />
    </div>
  );
}

export function safeAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Email or password is incorrect.";
  if (m.includes("email not confirmed")) return "Please verify your email first — check your inbox for the confirmation link.";
  if (m.includes("already registered") || m.includes("already been registered")) return "An account with this email already exists. Try signing in.";
  if (m.includes("password")) return "That password does not meet the requirements. Use 8+ characters with upper, lower and a number.";
  if (m.includes("rate") || m.includes("too many")) return "Too many attempts. Wait a few minutes and try again.";
  if (m.includes("expired") || m.includes("invalid") && m.includes("link")) return "This link has expired or is invalid. Request a new one.";
  if (m.includes("fetch") || m.includes("network")) return "Network problem — check your connection and try again.";
  return "Authentication could not be completed. Please try again.";
}

export function RegistrationForm({ role }: { role: RegistrationRole }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (key: string) => String(form.get(key) ?? "");
    const base = {
      fullName: get("fullName"), email: get("email"),
      password: get("password"), confirmPassword: get("confirmPassword"),
    };
    const parsed =
      role === "tourist"
        ? touristRegistrationSchema.safeParse({ ...base, country: get("country"), preferredLanguage: get("preferredLanguage"), travelInterests: get("travelInterests") })
        : role === "business"
          ? businessRegistrationSchema.safeParse({ ...base, businessName: get("businessName"), businessCategory: get("businessCategory"), contactPhone: get("contactPhone"), district: get("district"), province: get("province") })
          : communityRegistrationSchema.safeParse({ ...base, municipality: get("municipality"), district: get("district"), province: get("province"), communityAffiliation: get("communityAffiliation") });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your details.");
      setMessage("");
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("");
      setMessage("Your details pass validation. Supabase Auth is not configured in this preview, so no account was created.");
      return;
    }
    const data = parsed.data as Record<string, unknown>;
    const metadata: Record<string, string> = {
      role: ROLE_VALUE[role],
      full_name: String(data.fullName),
    };
    for (const key of ["country", "preferredLanguage", "travelInterests", "businessName", "businessCategory", "contactPhone", "district", "province", "municipality", "communityAffiliation"]) {
      if (data[key]) metadata[key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)] = String(data[key]);
    }
    setBusy(true); setError(""); setMessage("");
    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email: String(data.email),
        password: String(data.password),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: metadata,
        },
      });
      if (signUpError) throw signUpError;
      window.location.assign(`/verify-email?email=${encodeURIComponent(String(data.email))}${role === "business" ? "&pending=business" : ""}`);
    } catch (err) {
      setError(safeAuthError(err instanceof Error ? err.message : ""));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="p-6 sm:p-8">
      <form onSubmit={submit} className="grid gap-5">
        {role === "business" && <Field label="Business name" name="businessName" placeholder="e.g. Mahakali View Homestay" />}
        <Field label={role === "business" ? "Owner's full name" : "Full name"} name="fullName" autoComplete="name" placeholder="Your full name" />
        <Field label="Email address" name="email" type="email" autoComplete="email" placeholder="you@example.com" />
        {role === "tourist" && (
          <>
            <Field label="Country" name="country" autoComplete="country-name" placeholder="e.g. Nepal" />
            <div className="grid gap-2">
              <Label htmlFor="preferredLanguage">Preferred language</Label>
              <select id="preferredLanguage" name="preferredLanguage" defaultValue="en" className={selectClass}>
                <option value="en">English</option>
                <option value="ne">नेपाली</option>
              </select>
            </div>
            <Field label="Travel interests" name="travelInterests" required={false} placeholder="e.g. heritage, trekking, food" />
          </>
        )}
        {role === "business" && (
          <>
            <div className="grid gap-2">
              <Label htmlFor="businessCategory">Business category</Label>
              <select id="businessCategory" name="businessCategory" className={selectClass} defaultValue="Homestay">
                {BUSINESS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <Field label="Contact phone" name="contactPhone" type="tel" autoComplete="tel" placeholder="+977 ..." />
            <Field label="District" name="district" placeholder="e.g. Kanchanpur" />
            <Field label="Province" name="province" placeholder="e.g. Sudurpashchim" />
            <p className="rounded-xl bg-sand p-4 text-sm font-semibold leading-6 text-[#6b5320]">
              Business accounts start as <strong>pending verification</strong>. Your listing will not appear as a verified provider until a tourism authority approves it.
            </p>
          </>
        )}
        {role === "community" && (
          <>
            <Field label="Municipality" name="municipality" placeholder="e.g. Bhimdatta" />
            <Field label="District" name="district" placeholder="e.g. Kanchanpur" />
            <Field label="Province" name="province" placeholder="e.g. Sudurpashchim" />
            <Field label="Community affiliation" name="communityAffiliation" required={false} placeholder="e.g. YouthMappers, ward committee" />
          </>
        )}
        <Field label="Password" name="password" type="password" autoComplete="new-password" placeholder="8+ characters, upper, lower, number" />
        <Field label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" placeholder="Repeat your password" />
        {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
        {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold leading-6 text-[#6b5320]">{message}</p>}
        <Button type="submit" size="lg" disabled={busy}>{busy ? "Creating account..." : "Create account"}</Button>
        <p className="text-sm text-ink/60">
          Already registered? <Link href="/sign-in" className="font-bold text-forest-800 underline">Sign in</Link>
          {" · "}Tourism Authority accounts are invitation-only.
        </p>
      </form>
    </Card>
  );
}
