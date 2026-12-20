"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

interface Review {
  id: string; rating: number; title?: string; body: string; createdAt: string;
  user?: { profile?: { displayName?: string } | null } | null;
}

export function DestinationReviews({ slug }: { slug: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [average, setAverage] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [rating, setRating] = useState(5);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`/api/destinations/${slug}/reviews`)
      .then((r) => (r.ok ? r.json() : null))
      .then((payload) => {
        if (!payload) return;
        setReviews(payload.data ?? []);
        setAverage(payload.averageRating ?? null);
        if (payload.note) setNote(payload.note);
      })
      .catch(() => setNote("Reviews could not be loaded."));
  }, [slug]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch(`/api/destinations/${slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          title: String(form.get("title") ?? ""),
          body: String(form.get("body") ?? ""),
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(payload.message ?? payload.error ?? "Review could not be submitted. Sign in first.");
      } else {
        setMessage(payload.message ?? "Review submitted for moderation.");
        event.currentTarget.reset();
      }
    } catch {
      setError("Network problem — review was not submitted.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h2 className="font-display text-3xl text-forest-900">
        Visitor reviews{average !== null ? ` · ${average} / 5 (${reviews.length})` : ""}
      </h2>
      {note && <p className="mt-3 text-sm font-semibold text-ink/60">{note}</p>}
      {reviews.length > 0 && (
        <ul className="mt-5 space-y-3">
          {reviews.map((review) => (
            <li key={review.id}>
              <Card className="p-5">
                <p className="flex items-center gap-1 font-black text-forest-900">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-clay text-clay" />
                  ))}
                  {review.title ? <span className="ml-2">{review.title}</span> : null}
                </p>
                <p className="mt-2 leading-7 text-ink/72">{review.body}</p>
                <p className="mt-2 text-xs font-semibold text-ink/50">
                  {review.user?.profile?.displayName ?? "Verified user"} · {new Date(review.createdAt).toLocaleDateString()}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      )}
      <Card className="mt-6 p-6">
        <h3 className="font-bold text-forest-900">Write a review</h3>
        <p className="mt-1 text-sm text-ink/60">
          Signed-in users only. One review per destination — submitting again updates it. Reviews are moderated before publishing.
        </p>
        <form onSubmit={submit} className="mt-4 grid gap-4">
          <div className="flex items-center gap-2" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((value) => (
              <button key={value} type="button" onClick={() => setRating(value)}
                aria-checked={rating === value} role="radio" aria-label={`${value} stars`}
                className="rounded-full p-1">
                <Star className={value <= rating ? "h-7 w-7 fill-clay text-clay" : "h-7 w-7 text-ink/30"} />
              </button>
            ))}
            <span className="text-sm font-bold text-ink/60">{rating} / 5</span>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="review-title">Title (optional)</Label>
            <Input id="review-title" name="title" placeholder="Short headline" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="review-body">Your experience</Label>
            <textarea id="review-body" name="body" required minLength={10} rows={4}
              className="rounded-xl border border-forest-900/15 bg-white px-4 py-3 text-sm focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-100"
              placeholder="What should other visitors know?" />
          </div>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800">{error}</p>}
          {message && <p role="status" className="rounded-xl bg-sand p-4 text-sm font-semibold text-[#6b5320]">{message}</p>}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={busy}>{busy ? "Submitting..." : "Submit review"}</Button>
            <Button asChild variant="outline"><Link href="/sign-in">Sign in</Link></Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
