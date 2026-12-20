"use client";
import { useCallback, useEffect, useState } from "react";
import { useLocale } from "@/i18n/locale-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface QueueItem { id: string; title: string; detail: string; meta: string; status: string }
interface Queue { reports: QueueItem[]; businesses: QueueItem[]; destinations: QueueItem[] }

export function VerificationQueue() {
  const { t } = useLocale();
  const [queue, setQueue] = useState<Queue | null>(null);
  const [message, setMessage] = useState("Loading verification queue...");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/verification");
      const payload = await response.json();
      if (!response.ok) {
        setMessage(payload.code === "DATABASE_NOT_CONFIGURED"
          ? "Database connection is not configured yet, so the live queue cannot load. Decisions will record a VerificationRecord and AuditLog entry once connected."
          : payload.error ?? "Queue could not load.");
        setQueue({ reports: [], businesses: [], destinations: [] });
        return;
      }
      const map = (rows: any[], title: (r: any) => string, detail: (r: any) => string, meta: (r: any) => string, status: (r: any) => string): QueueItem[] =>
        rows.map((r) => ({ id: r.id, title: title(r), detail: detail(r), meta: meta(r), status: status(r) }));
      setQueue({
        reports: map(payload.data.reports, (r) => r.title, (r) => r.details, (r) => `${r.type} · ${r.locationLabel}`, (r) => r.status),
        businesses: map(payload.data.businesses, (r) => r.name, (r) => r.description, (r) => `${r.district}, ${r.province} · ${r._count?.evidence ?? 0} evidence file(s)`, (r) => r.verificationStatus),
        destinations: map(payload.data.destinations, (r) => r.name, (r) => r.source, (r) => `${r.district}, ${r.province}`, (r) => r.verificationStatus),
      });
      setMessage("");
    } catch {
      setMessage("Queue could not be reached. Check the connection and reload.");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function decide(targetType: string, targetId: string, decision: string) {
    setBusyId(targetId);
    try {
      const response = await fetch("/api/admin/verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetType, targetId, decision, notes: "" }),
      });
      const payload = await response.json();
      setMessage(response.ok ? `Decision recorded: ${payload.data.newStatus}.` : payload.error ?? "Decision failed.");
      if (response.ok) await load();
    } finally {
      setBusyId("");
    }
  }

  const sections: Array<[string, string, QueueItem[]]> = queue
    ? [["report", t("queue.reports"), queue.reports], ["business", t("queue.businesses"), queue.businesses], ["destination", t("queue.destinations"), queue.destinations]]
    : [];

  return (
    <div className="space-y-6">
      {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
      {sections.map(([type, label, items]) => (
        <Card key={type} className="p-6">
          <h3 className="font-display text-2xl text-forest-900">{label} <span className="text-base text-ink/50">({items.length})</span></h3>
          {items.length === 0 ? (
            <p className="mt-3 text-sm text-ink/60">{t("queue.empty")}</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {items.map((item) => (
                <li key={item.id} className="rounded-xl border border-forest-900/10 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-forest-900">{item.title}</strong>
                    <Badge tone="clay">{item.status}</Badge>
                  </div>
                  <p className="mt-1 text-xs font-bold uppercase tracking-wide text-ink/50">{item.meta}</p>
                  <p className="mt-2 text-sm leading-6 text-ink/70">{item.detail}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button size="sm" disabled={busyId === item.id} onClick={() => decide(type, item.id, "APPROVE")}>{t("common.approve")}</Button>
                    <Button size="sm" variant="outline" disabled={busyId === item.id} onClick={() => decide(type, item.id, "NEEDS_EVIDENCE")}>{t("common.requestEvidence")}</Button>
                    <Button size="sm" variant="ghost" disabled={busyId === item.id} onClick={() => decide(type, item.id, "REJECT")}>{t("common.reject")}</Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      ))}
    </div>
  );
}
