"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function BusinessReviews({ businessId }: { businessId: string }) {
  const [reviews, setReviews] = useState<Array<{ id: string; rating: number; body: string; createdAt: string }>>([]);
  const [average, setAverage] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/businesses/${businessId}/reviews`)
      .then((r) => (r.ok ? r.json() : null))
      .then((payload) => {
        if (!payload) return;
        setReviews(payload.data ?? []);
        setAverage(payload.averageRating ?? null);
        if (payload.note) setNote(payload.note);
      })
      .catch(() => setNote("Reviews could not be loaded."));
  }, [businessId]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = String(new FormData(event.currentTarget).get("body") ?? "");
    setError(""); setMessage("");
    const response = await fetch(`/api/businesses/${businessId}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, body }),
    }).catch(() => null);
    const payload = response ? await response.json().catch(() => ({})) : {};
    if (response?.ok) {
      setMessage(payload.message ?? "Review submitted for moderation.");
      event.currentTarget.reset();
    } else {
      setError(payload.message ?? payload.error ?? "Sign in to review. Owners cannot review their own business.");
    }
  }

  return (
    <div>
      <h2 className="font-display text-3xl text-forest-900">
        Reviews{average !== null ? ` · ${average} / 5 (${reviews.length})` : ""}
      </h2>
      <p className="mt-2 text-sm text-ink/60">
        Signed-in users, one review per business, moderated before publishing. Reviews are not
        labelled verified-transaction because no booking system exists yet.
      </p>
      {note && <p className="mt-2 text-sm font-semibold text-ink/55">{note}</p>}
      {reviews.map((review) => (
        <Card key={review.id} className="mt-4 p-5">
          <p className="flex gap-1">{Array.from({ length: review.rating }).map((_, i) => (
            <Star key={i} className="h-4 w-4 fill-clay text-clay" />
          ))}</p>
          <p className="mt-2 leading-7 text-ink/72">{review.body}</p>
        </Card>
      ))}
      <Card className="mt-6 p-6">
        <form onSubmit={submit} className="grid gap-4">
          <div className="flex items-center gap-2" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((value) => (
              <button key={value} type="button" role="radio" aria-checked={rating === value}
                aria-label={`${value} stars`} onClick={() => setRating(value)} className="rounded-full p-1">
                <Star className={value <= rating ? "h-7 w-7 fill-clay text-clay" : "h-7 w-7 text-ink/30"} />
              </button>
            ))}
          </div>
          <textarea name="body" required minLength={10} rows={3} placeholder="Your experience with this business"
            className="rounded-xl border border-forest-900/15 bg-white px-4 py-3 text-sm focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-100" />
          {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
          {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
          <div className="flex gap-3">
            <Button type="submit">Submit review</Button>
            <Button asChild variant="outline"><Link href="/sign-in">Sign in</Link></Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
