"use client";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface Submission { id: string; type: string; status: string; title: string; locationLabel: string; createdAt: string }

export function MySubmissions() {
  const [items, setItems] = useState<Submission[] | null>(null);
  const [message, setMessage] = useState("Loading your submissions...");
  useEffect(() => {
    (async () => {
      try {
        const response = await fetch("/api/reports/mine");
        const payload = await response.json();
        if (!response.ok) {
          setMessage(payload.code === "DATABASE_NOT_CONFIGURED"
            ? "Database connection is not configured yet, so submissions cannot load."
            : payload.error ?? "Submissions could not load.");
          setItems([]);
          return;
        }
        setItems(payload.data);
        setMessage(payload.data.length ? "" : "No submissions yet. Report destination information, road conditions, changes or cultural events from the sidebar.");
      } catch {
        setMessage("Submissions could not be reached.");
        setItems([]);
      }
    })();
  }, []);
  return (
    <Card className="p-6">
      {message && <p role="status" className="text-sm font-semibold text-ink/65">{message}</p>}
      {items && items.length > 0 && (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-forest-900/10 p-4">
              <div>
                <strong className="text-forest-900">{item.title}</strong>
                <p className="mt-1 text-xs font-bold uppercase tracking-wide text-ink/50">{item.type.replaceAll("_", " ")} · {item.locationLabel} · {new Date(item.createdAt).toLocaleDateString()}</p>
              </div>
              <Badge tone={item.status === "APPROVED" ? "green" : item.status === "REJECTED" ? "clay" : "sand"}>{item.status.replaceAll("_", " ")}</Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
