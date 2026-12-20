"use client";
import Link from "next/link";
import { useLocale } from "@/i18n/locale-provider";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { authSchema } from "@/schemas/forms";
import { createSupabaseBrowserClient } from "@/services/external/supabase/client";
import { safeAuthError } from "./registration-form";
const roles = [
  ["Tourist", "/tourist"], ["Local Business", "/business"], ["Community Member", "/community"], ["Tourism Authority", "/admin"],
] as const;
export function AuthForm({ mode }: { mode: "sign-in" | "get-started" }) {
  const { t } = useLocale();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = authSchema.safeParse({ email: form.get("email"), password: form.get("password") });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check your details."); setMessage(""); return; }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("");
      setMessage("Your details pass validation. Supabase Auth is not configured in this preview, so no account was created or signed in. Use a role workspace preview below.");
      return;
    }
    setBusy(true); setError(""); setMessage("");
    try {
      if (mode === "sign-in") {
        const { error } = await supabase.auth.signInWithPassword(parsed.data);
        if (error) throw error;
        setMessage("Signed in. Redirecting to your workspace...");
        const next = new URLSearchParams(window.location.search).get("next") ?? "/tourist";
        window.location.assign(next);
      } else {
        const role = String(form.get("role") ?? "TOURIST");
        const { error } = await supabase.auth.signUp({
          ...parsed.data,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: { role },
          },
        });
        if (error) throw error;
        setMessage("Account created. Check your email to confirm, then sign in.");
      }
    } catch (err) {
      setError(safeAuthError(err instanceof Error ? err.message : ""));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card className="p-6 sm:p-8">
      <form onSubmit={submit} className="grid gap-5">
        <div className="grid gap-2"><Label htmlFor="email">{t("auth.email")}</Label><Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></div>
        {mode === "get-started" && (
          <div className="grid gap-2">
            <Label htmlFor="role">{t("auth.joiningAs")}</Label>
            <select id="role" name="role" defaultValue="TOURIST" className="h-11 rounded-xl border border-forest-900/15 bg-white px-4 text-sm font-semibold focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-100">
              <option value="TOURIST">{t("auth.tourist")}</option>
              <option value="LOCAL_BUSINESS">{t("auth.business")}</option>
              <option value="COMMUNITY_MEMBER">{t("auth.community")}</option>
            </select>
            <p className="text-xs text-ink/55">Tourism Authority accounts are granted by an administrator, never self-assigned.</p>
          </div>
        )}
        <div className="grid gap-2"><Label htmlFor="password">{t("auth.password")}</Label><Input id="password" name="password" type="password" autoComplete={mode === "sign-in" ? "current-password" : "new-password"} placeholder="At least 8 characters" required /></div>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
        {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm leading-6 font-semibold text-[#6b5320]">{message}</p>}
        <Button type="submit" size="lg" disabled={busy}>{busy ? "Please wait..." : mode === "sign-in" ? "Sign In" : "Create account"}</Button>
        {mode === "sign-in" && (
          <p className="text-sm text-ink/60">
            <Link href="/forgot-password" className="font-bold text-forest-800 underline">Forgot password?</Link>
            {" · "}New here? <Link href="/get-started" className="font-bold text-forest-800 underline">Create an account</Link>
          </p>
        )}
      </form>
      <div className="mt-8 border-t border-forest-900/10 pt-6">
        <h2 className="font-bold text-forest-900">Preview a role workspace</h2>
        <p className="mt-1 text-sm text-ink/60">Development previews only; they do not grant real account access.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">{roles.map(([label, href]) => <Button key={href} asChild variant="outline"><Link href={href}>{label}</Link></Button>)}</div>
      </div>
    </Card>
  );
}
