"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface Submission {
  id: string; name: string; summary: string; district: string; province: string;
  category: string; latitude: string; longitude: string; sourceNote: string;
  status: string; createdAt: string;
  submitter?: { email: string; role: string };
}

export function AdminSubmissions() {
  const [items, setItems] = useState<Submission[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const response = await fetch("/api/admin/submissions").catch(() => null);
    if (response?.ok) setItems((await response.json()).data ?? []);
    else if (response) {
      const payload = await response.json().catch(() => ({}));
      setError(payload.message ?? payload.error ?? "Submission review needs an authority account and a connected database.");
    }
  }
  useEffect(() => { void load(); }, []);

  async function decide(submissionId: string, decision: string) {
    setError(""); setMessage("");
    const response = await fetch("/api/admin/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submissionId, decision }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) setError(payload.error ?? "Decision could not be saved.");
    else { setMessage(`Submission ${decision.toLowerCase()} and audit-logged.`); void load(); }
  }

  return (
    <div className="grid gap-4">
      {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
      {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
      {items.length === 0 && !error && <p className="text-sm text-ink/60">No destination submissions yet.</p>}
      {items.map((item) => (
        <Card key={item.id} className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-forest-900">{item.name}</h2>
              <p className="mt-1 text-sm text-ink/60">
                {item.category} · {item.district}, {item.province} · {item.latitude}, {item.longitude}
                {item.submitter ? ` · by ${item.submitter.email} (${item.submitter.role})` : ""}
              </p>
            </div>
            <span className="rounded-full bg-sand px-3 py-1 text-xs font-black text-[#6b5320]">{item.status}</span>
          </div>
          <p className="mt-3 leading-7 text-ink/72">{item.summary}</p>
          <p className="mt-2 text-sm text-ink/60"><strong>Source:</strong> {item.sourceNote}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={() => decide(item.id, "APPROVE")}>Approve as pending record</Button>
            <Button variant="outline" onClick={() => decide(item.id, "UNDER_REVIEW")}>Mark under review</Button>
            <Button variant="outline" onClick={() => decide(item.id, "NEEDS_UPDATE")}>Needs update</Button>
            <Button variant="outline" onClick={() => decide(item.id, "REJECT")}>Reject</Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
