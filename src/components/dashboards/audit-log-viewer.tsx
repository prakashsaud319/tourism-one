"use client";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface AuditRow {
  id: string; action: string; entityType: string; entityId: string;
  metadata: { previousStatus?: string | null; newStatus?: string; notes?: string } | null;
  actor: { email: string; role: string } | null; createdAt: string;
}

const selectClass = "h-11 rounded-xl border border-forest-900/15 bg-white px-3 text-sm font-semibold focus:border-forest-600 focus:outline-none";

export function AuditLogViewer() {
  const [rows, setRows] = useState<AuditRow[] | null>(null);
  const [message, setMessage] = useState("Loading audit log...");
  const [entityType, setEntityType] = useState("");
  const [action, setAction] = useState("");

  const load = useCallback(async () => {
    const params = new URLSearchParams({ limit: "100" });
    if (entityType) params.set("entityType", entityType);
    if (action) params.set("action", action);
    try {
      const response = await fetch(`/api/admin/audit?${params}`);
      const payload = await response.json();
      if (!response.ok) {
        setMessage(payload.code === "DATABASE_NOT_CONFIGURED"
          ? "Database connection is not configured yet, so the audit trail cannot load. Every verification decision already writes an entry once connected."
          : payload.error ?? "Audit log could not load.");
        setRows([]);
        return;
      }
      setRows(payload.data ?? []);
      setMessage(payload.data?.length ? "" : "No audit entries match these filters yet.");
    } catch {
      setMessage("Audit log could not be reached.");
      setRows([]);
    }
  }, [entityType, action]);

  useEffect(() => { void load(); }, [load]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <select value={entityType} onChange={(e) => setEntityType(e.target.value)} className={selectClass} aria-label="Entity type">
          <option value="">All records</option>
          <option value="report">Community reports</option>
          <option value="business">Businesses</option>
          <option value="destination">Destinations</option>
        </select>
        <select value={action} onChange={(e) => setAction(e.target.value)} className={selectClass} aria-label="Action">
          <option value="">All actions</option>
          <option value="verification.approve">Approved</option>
          <option value="verification.reject">Rejected</option>
          <option value="verification.needs_evidence">Evidence requested</option>
        </select>
      </div>
      {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
      {rows?.map((row) => (
        <Card key={row.id} className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex flex-wrap items-center gap-2">
              <Badge tone={row.action.endsWith("approve") ? "green" : row.action.endsWith("reject") ? "clay" : "sand"}>{row.action}</Badge>
              <strong className="text-forest-900">{row.entityType}</strong>
              <span className="text-xs font-bold text-ink/45">{row.entityId}</span>
            </span>
            <span className="text-xs font-bold text-ink/45">{new Date(row.createdAt).toLocaleString()}</span>
          </div>
          <p className="mt-2 text-sm text-ink/70">
            {row.metadata?.previousStatus ?? "-"} → {row.metadata?.newStatus ?? "-"}
            {row.actor ? ` · by ${row.actor.email} (${row.actor.role})` : " · actor not recorded"}
          </p>
          {row.metadata?.notes && <p className="mt-1 text-sm italic text-ink/60">"{row.metadata.notes}"</p>}
        </Card>
      ))}
    </div>
  );
}
