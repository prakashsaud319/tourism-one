"use client";
import { useCallback, useEffect, useState } from "react";
import { useLocale } from "@/i18n/locale-provider";
import Link from "next/link";
import { Bell } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface NotificationRow { id: string; type: string; title: string; body: string; href: string | null; readAt: string | null; createdAt: string }

export function NotificationBell({ href }: { href: string }) {
  const { t } = useLocale();
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    (async () => {
      try {
        const response = await fetch("/api/notifications");
        if (!response.ok) return;
        const payload = await response.json();
        setUnread(payload.unread ?? 0);
      } catch { /* bell stays quiet when signed out */ }
    })();
  }, []);
  return (
    <Link href={href} className="relative inline-flex items-center gap-2 rounded-xl border border-cream/25 px-3 py-2 text-sm font-semibold text-cream/85 hover:text-white" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}>
      <Bell className="h-4 w-4" /> {t("notif.title")}
      {unread > 0 && <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-clay px-1 text-[11px] font-black text-white">{unread}</span>}
    </Link>
  );
}

export function NotificationsPanel() {
  const { t } = useLocale();
  const [rows, setRows] = useState<NotificationRow[] | null>(null);
  const [message, setMessage] = useState("Loading notifications...");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/notifications");
      const payload = await response.json();
      if (!response.ok) {
        setMessage(response.status === 401
          ? "Sign in to see notifications about your submissions and account."
          : payload.message ?? payload.error ?? "Notifications could not load.");
        setRows([]);
        return;
      }
      setRows(payload.data ?? []);
      setMessage(payload.data?.length ? "" : "No notifications yet. Decisions on your submissions and account updates will appear here.");
    } catch {
      setMessage("Notifications could not be reached.");
      setRows([]);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function markAllRead() {
    await fetch("/api/notifications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ all: true }) });
    await load();
  }

  async function markRead(id: string) {
    await fetch("/api/notifications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: [id] }) });
    await load();
  }

  const unread = rows?.filter((row) => !row.readAt).length ?? 0;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink/65">{unread ? `${unread} ${t("notif.unread")}` : t("notif.allCaughtUp")}</p>
        {unread > 0 && <Button size="sm" variant="outline" onClick={markAllRead}>{t("common.markAllRead")}</Button>}
      </div>
      {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
      {rows?.map((row) => (
        <Card key={row.id} className={cn("p-5", !row.readAt && "border-clay/50 bg-clay/5")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-forest-900">{row.title}</strong>
            <span className="flex items-center gap-2">
              {!row.readAt && <Badge tone="clay">{t("notif.unread")}</Badge>}
              <span className="text-xs font-bold text-ink/45">{new Date(row.createdAt).toLocaleString()}</span>
            </span>
          </div>
          <p className="mt-2 text-sm leading-6 text-ink/70">{row.body}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {row.href && <Link href={row.href} className="text-sm font-bold text-forest-700 hover:underline">{t("common.open")}</Link>}
            {!row.readAt && <button onClick={() => markRead(row.id)} className="text-sm font-bold text-ink/55 hover:underline">{t("common.markRead")}</button>}
          </div>
        </Card>
      ))}
    </div>
  );
}
