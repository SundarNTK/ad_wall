import mongoose from "mongoose";
import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { bustCache, cached } from "@/lib/cache";
import { audit } from "@/lib/audit";
import { sanitizeText } from "@/lib/sanitize";
import { Ad } from "@/models/Ad";
import { Review } from "@/models/Review";
import type { SessionUser } from "@/lib/auth";

const PAGE = 8;
const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Choose 1 to 5 stars").max(5, "Choose 1 to 5 stars"),
  comment: z.string().trim().max(600, "Keep the review under 600 characters").default(""),
});

const valid = (id: string) => mongoose.isValidObjectId(id);

/** Recounts an ad's visible reviews and stores the average on the ad itself. */
export async function recomputeRating(adId: string) {
  const [row] = await Review.aggregate<{ avg: number; n: number }>([
    { $match: { ad: new mongoose.Types.ObjectId(adId), status: "visible" } },
    { $group: { _id: null, avg: { $avg: "$rating" }, n: { $sum: 1 } } },
  ]);
  await Ad.updateOne({ _id: adId }, { $set: { ratingAvg: row ? Math.round(row.avg * 10) / 10 : 0, ratingCount: row?.n || 0 } });
  bustCache();
}

/** Public reviews of one ad with the star breakdown, plus the signed-in visitor's own review. */
export async function listReviews(adId: string, page = 1, viewerId?: string) {
  if (!valid(adId)) return { items: [], total: 0, page: 1, pages: 1, average: 0, distribution: [0, 0, 0, 0, 0], mine: null };
  await dbConnect();
  const skip = (Math.max(1, page) - 1) * PAGE;
  const [rows, summary, mine] = await Promise.all([
    Review.find({ ad: adId, status: "visible" }).sort({ createdAt: -1 }).skip(skip).limit(PAGE).select("reviewerName rating comment createdAt").lean(),
    cached(`rev-sum:${adId}`, 15_000, async () => {
      const groups = await Review.aggregate<{ _id: number; n: number }>([{ $match: { ad: new mongoose.Types.ObjectId(adId), status: "visible" } }, { $group: { _id: "$rating", n: { $sum: 1 } } }]);
      const distribution = [1, 2, 3, 4, 5].map((star) => groups.find((group) => group._id === star)?.n || 0);
      const total = distribution.reduce((sum, value) => sum + value, 0);
      const average = total ? Math.round((distribution.reduce((sum, value, index) => sum + value * (index + 1), 0) / total) * 10) / 10 : 0;
      return { distribution, total, average };
    }),
    viewerId ? Review.findOne({ ad: adId, user: viewerId }).select("rating comment status").lean() : null,
  ]);
  return {
    items: rows.map((row) => ({ id: String(row._id), name: row.reviewerName, rating: row.rating, comment: row.comment, createdAt: row.createdAt })),
    total: summary.total,
    page: Math.max(1, page),
    pages: Math.max(1, Math.ceil(summary.total / PAGE)),
    average: summary.average,
    distribution: summary.distribution,
    mine: mine ? { rating: mine.rating, comment: mine.comment, status: mine.status } : null,
  };
}

type Result = { status: number; message: string; errors?: Record<string, string>; data?: unknown };

export async function saveReview(user: SessionUser, adId: string, body: unknown): Promise<Result> {
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0] || "rating")] = issue.message;
    return { status: 400, message: Object.values(errors)[0] || "Check your review", errors };
  }
  if (!valid(adId)) return { status: 404, message: "Ad not found" };
  await dbConnect();
  const ad = await Ad.findOne({ _id: adId, status: "live" }).select("user title").lean();
  if (!ad) return { status: 404, message: "This listing is not available" };
  if (String(ad.user) === user.id) return { status: 403, message: "You cannot review your own listing" };
  const comment = sanitizeText(parsed.data.comment);
  const existing = await Review.findOne({ ad: adId, user: user.id }).select("_id").lean();
  if (existing) await Review.updateOne({ _id: existing._id }, { $set: { rating: parsed.data.rating, comment, reviewerName: user.name, status: "visible" } });
  else await Review.create({ ad: adId, user: user.id, reviewerName: user.name, rating: parsed.data.rating, comment });
  await recomputeRating(adId);
  return { status: existing ? 200 : 201, message: existing ? "Your review was updated" : "Thanks for your review" };
}

// ---- admin ---------------------------------------------------------------------------------

const esc = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function adminReviews(params: { q?: string; page?: number; limit?: number; status?: string; rating?: number }) {
  await dbConnect();
  const size = [10, 25, 50, 100].includes(Number(params.limit)) ? Number(params.limit) : 10;
  const page = Math.max(1, params.page || 1);
  const filter: Record<string, unknown> = {};
  if (params.status === "visible" || params.status === "hidden") filter.status = params.status;
  if (params.rating && params.rating >= 1 && params.rating <= 5) filter.rating = params.rating;
  const q = (params.q || "").trim();
  if (q) {
    const regex = new RegExp(esc(q), "i");
    const ads = await Ad.find({ $or: [{ title: regex }, { contactName: regex }] }).select("_id").limit(200).lean();
    filter.$or = [{ reviewerName: regex }, { comment: regex }, { ad: { $in: ads.map((ad) => ad._id) } }];
  }
  const [total, rows, stats] = await Promise.all([
    Review.countDocuments(filter),
    Review.find(filter).sort({ createdAt: -1 }).skip((page - 1) * size).limit(size).populate("ad", "title slug contactName images").lean(),
    cached("admin-review-stats", 15_000, async () => {
      const [row] = await Review.aggregate<{ total: number; visible: number; hidden: number; avg: number; five: number; low: number }>([
        { $group: { _id: null, total: { $sum: 1 }, visible: { $sum: { $cond: [{ $eq: ["$status", "visible"] }, 1, 0] } }, hidden: { $sum: { $cond: [{ $eq: ["$status", "hidden"] }, 1, 0] } }, avg: { $avg: "$rating" }, five: { $sum: { $cond: [{ $eq: ["$rating", 5] }, 1, 0] } }, low: { $sum: { $cond: [{ $lte: ["$rating", 2] }, 1, 0] } } } },
      ]);
      return { total: row?.total || 0, visible: row?.visible || 0, hidden: row?.hidden || 0, average: row ? Math.round(row.avg * 10) / 10 : 0, five: row?.five || 0, low: row?.low || 0 };
    }),
  ]);
  return {
    items: rows.map((row) => {
      const ad = row.ad as unknown as { _id?: unknown; title?: string; slug?: string; contactName?: string; images?: { url: string }[] } | null;
      return { id: String(row._id), rating: row.rating, comment: row.comment, reviewer: row.reviewerName, status: row.status, createdAt: row.createdAt, adId: ad?._id ? String(ad._id) : "", adTitle: ad?.title || "Removed listing", adSlug: ad?.slug || "", person: ad?.contactName || "", photo: ad?.images?.[0]?.url || "" };
    }),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / size)),
    stats,
  };
}

export async function setReviewStatus(actor: string, id: string, status: "visible" | "hidden", ip: string): Promise<Result> {
  if (!valid(id)) return { status: 404, message: "Review not found" };
  await dbConnect();
  const review = await Review.findByIdAndUpdate(id, { $set: { status } }, { new: true }).select("ad").lean();
  if (!review) return { status: 404, message: "Review not found" };
  await recomputeRating(String(review.ad));
  await audit(actor, `review_${status}`, id, {}, ip);
  return { status: 200, message: status === "hidden" ? "Review hidden from the public" : "Review is visible again" };
}

export async function deleteReview(actor: string, id: string, ip: string): Promise<Result> {
  if (!valid(id)) return { status: 404, message: "Review not found" };
  await dbConnect();
  const review = await Review.findByIdAndDelete(id).select("ad").lean();
  if (!review) return { status: 404, message: "Review not found" };
  await recomputeRating(String(review.ad));
  await audit(actor, "review_deleted", id, {}, ip);
  return { status: 200, message: "Review deleted" };
}
