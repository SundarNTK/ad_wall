"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, MessageSquareQuote, Send, Star, UserRound } from "lucide-react";
import { toast } from "@/components/shared/feedback";
import { api, when } from "@/lib/client";
import { Stars } from "@/components/customer/stars";
import type { SessionUser } from "@/types";

type Data = {
  items: { id: string; name: string; rating: number; comment: string; createdAt: string }[];
  total: number;
  page: number;
  pages: number;
  average: number;
  distribution: number[];
  mine: { rating: number; comment: string; status: string } | null;
};

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

/** Ratings and messages from other people about a service person, with a form to add your own. */
export function ReviewsPanel({ adId, ownerId, slug }: { adId: string; ownerId?: string; slug: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [page, setPage] = useState(1);
  const [user, setUser] = useState<SessionUser | null | undefined>(undefined);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);

  const load = useCallback(async (nextPage: number) => {
    const result = await api<Data>(`/api/ads/${adId}/reviews?page=${nextPage}`);
    if (result.data) {
      setData(result.data);
      if (result.data.mine) { setRating((current) => current || result.data!.mine!.rating); setComment((current) => current || result.data!.mine!.comment); }
    }
  }, [adId]);

  useEffect(() => { load(page); }, [load, page]);
  useEffect(() => {
    api<{ user: SessionUser }>("/api/auth/me").then((result) => setUser(result.success ? result.data?.user || null : null));
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!rating) { toast.error("Tap the stars to give a rating"); return; }
    setSending(true);
    const result = await api(`/api/ads/${adId}/reviews`, { method: "POST", body: JSON.stringify({ rating, comment }) });
    setSending(false);
    if (!result.success) { toast.error(result.message); return; }
    toast.success(result.message);
    setPage(1);
    load(1);
  }

  const total = data?.total || 0;
  const isOwner = Boolean(user && ownerId && user.id === ownerId);
  return (
    <section id="reviews" className="mt-10 scroll-mt-28">
      <h2 className="flex items-center gap-2 text-xl font-semibold"><MessageSquareQuote className="h-5 w-5 text-primary" /> Ratings & reviews</h2>
      <div className="mt-4 grid gap-5 rounded-3xl border bg-card p-4 sm:grid-cols-[11rem_1fr] sm:p-5">
        <div className="text-center sm:border-r sm:pr-5">
          <p className="font-display text-5xl font-extrabold">{total ? data?.average.toFixed(1) : "–"}</p>
          <Stars value={data?.average || 0} size="h-5 w-5" className="mt-1" />
          <p className="mt-1 text-sm text-muted-foreground">{total ? `${total} review${total === 1 ? "" : "s"}` : "No reviews yet"}</p>
        </div>
        <div className="space-y-1.5">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = data?.distribution?.[star - 1] || 0;
            return (
              <div key={star} className="flex items-center gap-2 text-xs">
                <span className="flex w-8 items-center gap-0.5 font-semibold">{star}<Star className="h-3 w-3 fill-amber-400 text-amber-400" /></span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-gradient-to-r from-amber-300 to-orange-500 transition-all duration-700" style={{ width: total ? `${(count / total) * 100}%` : "0%" }} /></span>
                <span className="w-6 text-right text-muted-foreground">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 rounded-3xl border bg-card p-4 sm:p-5">
        {user === undefined ? null : isOwner ? (
          <p className="text-sm text-muted-foreground">This is your own listing. Customers can rate and review you here.</p>
        ) : !user ? (
          <p className="text-sm">Used this service? <Link href={`/login?next=${encodeURIComponent(`/ad/${slug}`)}`} className="font-semibold text-primary hover:underline">Sign in</Link> to rate and leave a message for others.</p>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <p className="font-semibold">{data?.mine ? "Update your review" : "Rate this person"}</p>
            <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button key={star} type="button" aria-label={`${star} star${star > 1 ? "s" : ""}`} onMouseEnter={() => setHover(star)} onClick={() => setRating(star)} className="p-0.5 transition hover:scale-125">
                  <Star className={`h-8 w-8 ${(hover || rating) >= star ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`} />
                </button>
              ))}
              <span className="ml-2 text-sm font-semibold text-muted-foreground">{LABELS[hover || rating]}</span>
            </div>
            <textarea value={comment} onChange={(event) => setComment(event.target.value)} maxLength={600} rows={3} placeholder="Tell others about the work: was it on time, neat, fairly priced?" className="w-full rounded-2xl border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
            <button disabled={sending} className="btn-shine inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {data?.mine ? "Update review" : "Post review"}
            </button>
          </form>
        )}
      </div>

      {data && data.items.length > 0 && (
        <ul className="mt-4 space-y-3">
          {data.items.map((review) => (
            <li key={review.id} className="rounded-2xl border bg-card p-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><UserRound className="h-5 w-5" /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{review.name}</p>
                  <p className="text-xs text-muted-foreground">{when(review.createdAt)}</p>
                </div>
                <Stars value={review.rating} />
              </div>
              {review.comment && <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{review.comment}</p>}
            </li>
          ))}
        </ul>
      )}
      {data && data.pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3 text-sm">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-full border px-4 py-1.5 font-semibold disabled:opacity-40">Previous</button>
          <span className="text-muted-foreground">Page {page} of {data.pages}</span>
          <button disabled={page >= data.pages} onClick={() => setPage(page + 1)} className="rounded-full border px-4 py-1.5 font-semibold disabled:opacity-40">Next</button>
        </div>
      )}
    </section>
  );
}
