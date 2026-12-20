"use client";
import { useState } from "react";
import { useLocale } from "@/i18n/locale-provider";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

export function EnquiryForm({ businessId, businessName, verified }: { businessId: string; businessName: string; verified: boolean }) {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  if (!verified) {
    return <p className="mt-4 text-xs font-bold text-ink/50">Enquiries open after this business is verified.</p>;
  }
  if (!open) {
    return <Button size="sm" variant="outline" className="mt-4 w-fit" onClick={() => setOpen(true)}>{t("enquiry.send")}</Button>;
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const party = String(form.get("partySize") ?? "").trim();
    setBusy(true);
    try {
      const response = await fetch(`/api/businesses/${businessId}/enquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: form.get("message"),
          contactEmail: form.get("contactEmail") ?? "",
          preferredDate: form.get("preferredDate") ?? "",
          ...(party ? { partySize: Number(party) } : {}),
        }),
      });
      const payload = await response.json();
      if (response.ok) {
        setMessage("Enquiry sent. Track the reply in Tourist workspace > My enquiries.");
        setOpen(false);
      } else {
        setMessage(response.status === 401 ? "Sign in to send an enquiry." : payload.message ?? payload.error ?? "Enquiry could not be sent.");
      }
    } catch {
      setMessage("Enquiry could not be sent. Check your connection.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 grid gap-3 border-t border-forest-900/10 pt-4">
      <div className="grid gap-2">
        <Label htmlFor={`enq-msg-${businessId}`}>Message to {businessName}</Label>
        <Textarea id={`enq-msg-${businessId}`} name="message" required minLength={10} placeholder="Dates, group size, what you need..." />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-2"><Label htmlFor={`enq-date-${businessId}`}>{t("enquiry.preferredDate")}</Label><Input id={`enq-date-${businessId}`} name="preferredDate" type="date" /></div>
        <div className="grid gap-2"><Label htmlFor={`enq-party-${businessId}`}>{t("enquiry.partySize")}</Label><Input id={`enq-party-${businessId}`} name="partySize" type="number" min="1" max="500" /></div>
      </div>
      <div className="grid gap-2"><Label htmlFor={`enq-email-${businessId}`}>Contact email (optional)</Label><Input id={`enq-email-${businessId}`} name="contactEmail" type="email" /></div>
      {message && <p role="status" className="text-sm font-semibold text-ink/65">{message}</p>}
      <div className="flex gap-2">
        <Button size="sm" type="submit" disabled={busy}>{busy ? t("common.sending") : t("enquiry.send")}</Button>
        <Button size="sm" type="button" variant="ghost" onClick={() => setOpen(false)}>{t("common.cancel")}</Button>
      </div>
    </form>
  );
}
