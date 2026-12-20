"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/services/external/supabase/client";

interface ProfileData {
  email: string;
  role: string;
  accountStatus: string;
  authorityLevel: string;
  profile: {
    displayName?: string; phone?: string; avatarUrl?: string; bio?: string; language?: string;
    country?: string; municipality?: string; province?: string; homeDistrict?: string;
    communityAffiliation?: string; travelInterests?: string[]; notifyEmail?: boolean; notifyInApp?: boolean;
  } | null;
}

const selectClass =
  "h-11 rounded-xl border border-forest-900/15 bg-white px-4 text-sm font-semibold focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-100";

export function ProfileSettings() {
  const [data, setData] = useState<ProfileData | null>(null);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch("/api/profile");
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          setError(payload.message ?? payload.error ?? "Sign in to manage your profile.");
          return;
        }
        setData(payload.data);
        setPermissions(payload.permissions ?? []);
      } catch {
        setError("Profile could not be loaded.");
      }
    })();
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (key: string) => String(form.get(key) ?? "").trim();
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: get("displayName") || undefined,
          phone: get("phone"),
          avatarUrl: get("avatarUrl"),
          bio: get("bio"),
          language: get("language"),
          country: get("country"),
          municipality: get("municipality"),
          province: get("province"),
          homeDistrict: get("homeDistrict"),
          communityAffiliation: get("communityAffiliation"),
          travelInterests: get("travelInterests") ? get("travelInterests").split(",").map((i) => i.trim()).filter(Boolean) : [],
          notifyEmail: form.get("notifyEmail") === "on",
          notifyInApp: form.get("notifyInApp") === "on",
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) setError(payload.error ?? "Profile could not be updated.");
      else setMessage("Profile updated.");
    } catch {
      setError("Network problem — profile was not updated.");
    } finally {
      setBusy(false);
    }
  }

  async function changePassword() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase || !data) { setMessage("Password change email is not configured in this preview."); return; }
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setMessage(resetError ? "Could not send the password-change email." : "Password-change link sent to your email.");
  }

  async function logout() {
    const supabase = createSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut();
    window.location.assign("/sign-in");
  }

  if (!data) {
    return (
      <Card className="p-6 sm:p-8">
        {error
          ? <div className="grid gap-4"><p role="alert" className="font-semibold text-red-800">{error}</p>
              <div><Button asChild><Link href="/sign-in">Sign in</Link></Button></div></div>
          : <p className="text-ink/60">Loading your profile...</p>}
      </Card>
    );
  }

  const p = data.profile ?? {};
  const field = (label: string, name: string, value?: string, type = "text") => (
    <div className="grid gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} defaultValue={value ?? ""} />
    </div>
  );

  return (
    <Card className="p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-center gap-3 text-sm">
        <span className="rounded-full bg-forest-900 px-3 py-1 font-black text-cream">{data.role}</span>
        <span className="rounded-full bg-sand px-3 py-1 font-black text-[#6b5320]">Status: {data.accountStatus}</span>
        {data.role === "TOURISM_AUTHORITY" && (
          <span className="rounded-full bg-clay px-3 py-1 font-black text-white">{data.authorityLevel}</span>
        )}
        <span className="text-ink/60">{data.email}</span>
      </div>
      <form onSubmit={submit} className="grid gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          {field("Display name", "displayName", p.displayName)}
          {field("Phone", "phone", p.phone, "tel")}
          {field("Profile photo URL", "avatarUrl", p.avatarUrl, "url")}
          <div className="grid gap-2">
            <Label htmlFor="language">Preferred language</Label>
            <select id="language" name="language" defaultValue={p.language ?? "en"} className={selectClass}>
              <option value="en">English</option>
              <option value="ne">नेपाली</option>
            </select>
          </div>
          {field("Country", "country", p.country)}
          {field("Municipality", "municipality", p.municipality)}
          {field("District", "homeDistrict", p.homeDistrict)}
          {field("Province", "province", p.province)}
          {field("Community affiliation", "communityAffiliation", p.communityAffiliation)}
          {field("Travel interests (comma separated)", "travelInterests", (p.travelInterests ?? []).join(", "))}
        </div>
        {field("Bio", "bio", p.bio)}
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm font-semibold text-ink/75">
            <input type="checkbox" name="notifyEmail" defaultChecked={p.notifyEmail ?? true} className="h-4 w-4 accent-forest-700" />
            Email notifications
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold text-ink/75">
            <input type="checkbox" name="notifyInApp" defaultChecked={p.notifyInApp ?? true} className="h-4 w-4 accent-forest-700" />
            In-app notifications
          </label>
        </div>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
        {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save profile"}</Button>
          <Button type="button" variant="outline" onClick={changePassword}>Change password</Button>
          <Button type="button" variant="outline" onClick={logout}>Log out</Button>
        </div>
      </form>
      <div className="mt-8 border-t border-forest-900/10 pt-6">
        <h2 className="font-bold text-forest-900">Your permissions</h2>
        <p className="mt-2 text-sm leading-6 text-ink/60">{permissions.join(" · ") || "None"}</p>
        <p className="mt-2 text-xs text-ink/50">Role and account status are managed by administrators and cannot be changed from this page.</p>
      </div>
    </Card>
  );
}
