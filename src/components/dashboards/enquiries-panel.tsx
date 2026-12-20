"use client";
import { useCallback, useEffect, useState } from "react";
import { useLocale } from "@/i18n/locale-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";

interface EnquiryRow {
  id: string; message: string; contactEmail: string | null; preferredDate: string | null;
  partySize: number | null; status: string; reply: string | null; createdAt: string;
  business: { name: string; district?: string };
  sender?: { email: string };
}

function useEnquiries(url: string) {
  const [rows, setRows] = useState<EnquiryRow[] | null>(null);
  const [message, setMessage] = useState("Loading enquiries...");
  const load = useCallback(async () => {
    try {
      const response = await fetch(url);
      const payload = await response.json();
      if (!response.ok) {
        setMessage(response.status === 401 ? "Sign in to see enquiries." : payload.message ?? payload.error ?? "Enquiries could not load.");
        setRows([]);
        return;
      }
      setRows(payload.data ?? []);
      setMessage("");
    } catch {
      setMessage("Enquiries could not be reached.");
      setRows([]);
    }
  }, [url]);
  useEffect(() => { void load(); }, [load]);
  return { rows, message, load };
}

function statusTone(status: string) {
  return status === "REPLIED" ? "green" : status === "CLOSED" ? "sand" : "clay";
}

function meta(row: EnquiryRow) {
  const parts = [new Date(row.createdAt).toLocaleDateString()];
  if (row.preferredDate) parts.push(`preferred ${new Date(row.preferredDate).toLocaleDateString()}`);
  if (row.partySize) parts.push(`${row.partySize} people`);
  if (row.contactEmail) parts.push(row.contactEmail);
  return parts.join(" · ");
}

export function MyEnquiries() {
  const { rows, message } = useEnquiries("/api/enquiries/mine");
  return (
    <div className="space-y-4">
      {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
      {rows && rows.length === 0 && !message && (
        <p className="text-sm font-semibold text-ink/60">No enquiries sent yet. Find a verified business in Local Connect and send one.</p>
      )}
      {rows?.map((row) => (
        <Card key={row.id} className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-forest-900">{row.business.name}</strong>
            <Badge tone={statusTone(row.status)}>{row.status}</Badge>
          </div>
          <p className="mt-1 text-xs font-bold uppercase tracking-wide text-ink/45">{meta(row)}</p>
          <p className="mt-3 text-sm leading-6 text-ink/75">{row.message}</p>
          {row.reply && (
            <div className="mt-4 rounded-xl bg-forest-50 p-4">
              <p className="text-xs font-black uppercase tracking-wide text-forest-700">Business reply</p>
              <p className="mt-1 text-sm leading-6 text-ink/75">{row.reply}</p>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}

export function EnquiryInbox() {
  const { t } = useLocale();
  const { rows, message, load } = useEnquiries("/api/enquiries/inbox");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState("");

  async function reply(row: EnquiryRow) {
    const text = (drafts[row.id] ?? "").trim();
    if (text.length < 2) return;
    setBusyId(row.id);
    try {
      await fetch(`/api/enquiries/${row.id}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reply: text }),
      });
      await load();
    } finally {
      setBusyId("");
    }
  }

  async function close(row: EnquiryRow) {
    setBusyId(row.id);
    try {
      await fetch(`/api/enquiries/${row.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CLOSED" }),
      });
      await load();
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-4">
      {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
      {rows && rows.length === 0 && !message && (
        <p className="text-sm font-semibold text-ink/60">No enquiries yet. Once your listing is verified, tourists can enquire from Local Connect.</p>
      )}
      {rows?.map((row) => (
        <Card key={row.id} className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-forest-900">{row.business.name}</strong>
            <Badge tone={statusTone(row.status)}>{row.status}</Badge>
          </div>
          <p className="mt-1 text-xs font-bold uppercase tracking-wide text-ink/45">
            {row.sender?.email ?? "Tourist"} · {meta(row)}
          </p>
          <p className="mt-3 text-sm leading-6 text-ink/75">{row.message}</p>
          {row.reply && (
            <div className="mt-4 rounded-xl bg-forest-50 p-4">
              <p className="text-xs font-black uppercase tracking-wide text-forest-700">Your reply</p>
              <p className="mt-1 text-sm leading-6 text-ink/75">{row.reply}</p>
            </div>
          )}
          {row.status !== "CLOSED" && (
            <div className="mt-4 grid gap-3">
              <Textarea
                value={drafts[row.id] ?? ""}
                onChange={(e) => setDrafts({ ...drafts, [row.id]: e.target.value })}
                placeholder="Reply with availability, price guidance and next steps..."
                aria-label={`Reply to enquiry for ${row.business.name}`}
              />
              <div className="flex gap-2">
                <Button size="sm" disabled={busyId === row.id || (drafts[row.id] ?? "").trim().length < 2} onClick={() => reply(row)}>{t("enquiry.reply")}</Button>
                <Button size="sm" variant="ghost" disabled={busyId === row.id} onClick={() => close(row)}>{t("enquiry.close")}</Button>
              </div>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}
