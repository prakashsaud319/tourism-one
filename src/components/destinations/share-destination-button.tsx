"use client";
import { useState } from "react";
import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ShareDestinationButton({ name }: { name: string }) {
  const [message, setMessage] = useState("");
  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${name} — TOURISM ONE`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setMessage("Link copied.");
    } catch {
      setMessage("Sharing was cancelled.");
    }
  }
  return (
    <div>
      <Button variant="outline" onClick={share} className="w-full">
        <Share2 className="h-4 w-4" /> Share destination
      </Button>
      {message && <p role="status" className="mt-2 text-center text-sm font-semibold text-ink/60">{message}</p>}
    </div>
  );
}
