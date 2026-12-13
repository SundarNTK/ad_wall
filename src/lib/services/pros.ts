import { dbConnect } from "@/lib/db";
import { cached } from "@/lib/cache";
import { Ad } from "@/models/Ad";
import { Category, SubCategory } from "@/models/Catalog";
import { PROS_CATEGORY } from "@/lib/trades";
import { catalogMaps, presentAd, withNames } from "@/lib/services/listings";

export type ProQuery = { trade?: string; q?: string; lat?: number; lng?: number; limit?: number };

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = (value: number) => (value * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

async function prosCategory() {
  const found = await cached("pros-category", 60_000, () => Category.findOne({ slug: PROS_CATEGORY, isActive: true }).select("_id name slug").lean());
  // a missing category is never trusted from the cache, so a freshly seeded one shows up straight away
  return found || Category.findOne({ slug: PROS_CATEGORY, isActive: true }).select("_id name slug").lean();
}

/** Live service people, nearest first when the visitor's position is known. */
export async function listPros(query: ProQuery) {
  await dbConnect();
  const category = await prosCategory();
  if (!category) return { items: [], total: 0, located: false };
  const filter: Record<string, unknown> = { status: "live", expiresAt: { $gt: new Date() }, category: category._id };
  if (query.trade) {
    const sub = await cached(`pro-sub:${query.trade}`, 60_000, () => SubCategory.findOne({ category: category._id, slug: query.trade }).select("_id").lean());
    if (!sub) return { items: [], total: 0, located: false };
    filter.subCategory = sub._id;
  }
  const q = query.q?.trim();
  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ title: regex }, { description: regex }, { contactName: regex }, { "attributes.service_area": regex }, { city: regex }];
  }
  const [rows, maps] = await Promise.all([
    Ad.find(filter).sort({ promoRank: -1, createdAt: -1 }).limit(150).lean(),
    catalogMaps(),
  ]);
  const here = typeof query.lat === "number" && typeof query.lng === "number" ? { lat: query.lat, lng: query.lng } : null;
  let items = rows.map((row) => {
    const shaped = withNames(row, maps);
    const ad = presentAd(shaped as never);
    const point = typeof ad.lat === "number" && typeof ad.lng === "number" ? { lat: ad.lat, lng: ad.lng } : ad.location?.lat && ad.location?.lng ? { lat: ad.location.lat, lng: ad.location.lng } : null;
    const distanceKm = here && point ? Math.round(haversineKm(here, point) * 10) / 10 : null;
    return { ...ad, distanceKm };
  });
  if (here) items = items.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
  const limit = query.limit || 60;
  return { items: items.slice(0, limit), total: items.length, located: Boolean(here) };
}

/** Every trade with how many live providers it has, for the directory's trade grid. */
export async function proTradeCounts() {
  await dbConnect();
  const category = await prosCategory();
  if (!category) return {} as Record<string, number>;
  return cached("pro-counts", 30_000, async () => {
    const [subs, groups] = await Promise.all([
      SubCategory.find({ category: category._id }).select("slug").lean(),
      Ad.aggregate<{ _id: unknown; n: number }>([{ $match: { status: "live", expiresAt: { $gt: new Date() }, category: category._id } }, { $group: { _id: "$subCategory", n: { $sum: 1 } } }]),
    ]);
    const slugOf = new Map(subs.map((sub) => [String(sub._id), sub.slug]));
    const counts: Record<string, number> = {};
    for (const group of groups) {
      const slug = slugOf.get(String(group._id));
      if (slug) counts[slug] = group.n;
    }
    return counts;
  });
}
