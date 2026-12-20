"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { safeAuthError } from "./registration-form";
import { createSupabaseBrowserClient } from "@/services/external/supabase/client";

function Notice({ tone, children }: { tone: "error" | "info"; children: React.ReactNode }) {
  return (
    <p role={tone === "error" ? "alert" : "status"} className={tone === "error"
      ? "rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800"
      : "rounded-xl bg-sand p-4 text-sm font-semibold leading-6 text-[#6b5320]"}>
      {children}
    </p>
  );
}

export function ForgotPasswordForm() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "");
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setMessage("Password reset email is not configured in this preview, so no email was sent."); return; }
    setBusy(true); setError(""); setMessage("");
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (resetError) setError(safeAuthError(resetError.message));
    else setMessage("If an account exists for that email, a password-reset link is on its way. Check your inbox and spam folder.");
  }
  return (
    <Card className="p-6 sm:p-8">
      <form onSubmit={submit} className="grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor="email">Email address</Label>
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
        </div>
        {error && <Notice tone="error">{error}</Notice>}
        {message && <Notice tone="info">{message}</Notice>}
        <Button type="submit" size="lg" disabled={busy}>{busy ? "Sending..." : "Send reset link"}</Button>
        <p className="text-sm text-ink/60">Remembered it? <Link href="/sign-in" className="font-bold text-forest-800 underline">Sign in</Link></p>
      </form>
    </Card>
  );
}

export function ResetPasswordForm() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirm = String(form.get("confirmPassword") ?? "");
    if (password !== confirm) { setError("Passwords do not match."); return; }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}$/.test(password)) {
      setError("Use at least 8 characters with uppercase, lowercase and a number.");
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setMessage("Password reset is not configured in this preview."); return; }
    setBusy(true); setError(""); setMessage("");
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) setError(safeAuthError(updateError.message) + " If the link expired, request a new reset email.");
    else {
      setMessage("Password updated. Redirecting to sign in...");
      window.location.assign("/sign-in");
    }
  }
  return (
    <Card className="p-6 sm:p-8">
      <form onSubmit={submit} className="grid gap-5">
        <div className="grid gap-2">
          <Label htmlFor="password">New password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="confirmPassword">Confirm new password</Label>
          <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required />
        </div>
        {error && <Notice tone="error">{error}</Notice>}
        {message && <Notice tone="info">{message}</Notice>}
        <Button type="submit" size="lg" disabled={busy}>{busy ? "Updating..." : "Set new password"}</Button>
        <p className="text-sm text-ink/60">Link expired? <Link href="/forgot-password" className="font-bold text-forest-800 underline">Request a new one</Link></p>
      </form>
    </Card>
  );
}

function VerifyEmailInner() {
  const params = useSearchParams();
  const email = params.get("email") ?? "";
  const pendingBusiness = params.get("pending") === "business";
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function resend() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase || !email) { setMessage("Resend is not available in this preview."); return; }
    setBusy(true);
    const { error } = await supabase.auth.resend({ type: "signup", email });
    setBusy(false);
    setMessage(error ? safeAuthError(error.message) : "Verification email sent again. Check your inbox.");
  }
  return (
    <Card className="p-6 sm:p-8">
      <div className="grid gap-4">
        <p className="leading-7 text-ink/75">
          We sent a verification link{email ? <> to <strong>{email}</strong></> : ""}. Open it to activate your account, then sign in.
        </p>
        {pendingBusiness && (
          <Notice tone="info">
            Business account created with <strong>pending verification</strong> status. After email verification you can prepare your listing;
            it becomes a verified provider only after tourism-authority approval.
          </Notice>
        )}
        {message && <Notice tone="info">{message}</Notice>}
        <div className="flex flex-wrap gap-3">
          <Button onClick={resend} disabled={busy || !email}>{busy ? "Sending..." : "Resend verification email"}</Button>
          <Button asChild variant="outline"><Link href="/sign-in">Go to sign in</Link></Button>
        </div>
      </div>
    </Card>
  );
}

export function VerifyEmailCard() {
  return <Suspense><VerifyEmailInner /></Suspense>;
}

export function StatusCard({ kind }: { kind: "pending" | "suspended" | "unauthorized" }) {
  const params = useSearchParams();
  const home = params.get("home") ?? "/tourist";
  const copy = {
    pending: {
      title: "Account pending verification",
      text: "Your account is registered but not fully approved yet. Business listings stay unverified until a tourism authority reviews them. You will be notified when your status changes.",
    },
    suspended: {
      title: "Account suspended",
      text: "This account cannot use protected features right now. If you believe this is a mistake, contact TOURISM ONE support with your registered email.",
    },
    unauthorized: {
      title: "You do not have access to that workspace",
      text: "Your role does not permit opening that area. Role permissions are enforced on the server, so this cannot be bypassed from the browser.",
    },
  }[kind];
  return (
    <Card className="p-6 sm:p-8">
      <h2 className="font-display text-2xl text-forest-900">{copy.title}</h2>
      <p className="mt-3 leading-7 text-ink/75">{copy.text}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild><Link href={kind === "unauthorized" ? home : "/sign-in"}>{kind === "unauthorized" ? "Go to my workspace" : "Sign in"}</Link></Button>
        <Button asChild variant="outline"><Link href="/support">Contact support</Link></Button>
      </div>
    </Card>
  );
}

export function InviteAcceptForm({ token }: { token: string }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function accept() {
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/invitations/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(payload.message ?? payload.error ?? "Invitation could not be accepted.");
        return;
      }
      setMessage("Authority access granted. Redirecting to the authority workspace...");
      window.location.assign("/admin");
    } catch {
      setError("Network problem — check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card className="p-6 sm:p-8">
      <div className="grid gap-4">
        <p className="leading-7 text-ink/75">
          You were invited to join TOURISM ONE as a <strong>Tourism Authority</strong> member.
          Sign in (or register) with the invited email address first, then accept the invitation.
          Invitations expire after 7 days and can be used once.
        </p>
        {error && <Notice tone="error">{error}</Notice>}
        {message && <Notice tone="info">{message}</Notice>}
        <div className="flex flex-wrap gap-3">
          <Button onClick={accept} disabled={busy}>{busy ? "Accepting..." : "Accept invitation"}</Button>
          <Button asChild variant="outline"><Link href="/sign-in">Sign in first</Link></Button>
        </div>
      </div>
    </Card>
  );
}
