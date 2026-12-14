import { z } from "zod";
import { fail, ok, readJson } from "@/lib/http";
import { requireAdmin } from "@/lib/guards";
import { clientIp } from "@/lib/utils";
import { dbConnect } from "@/lib/db";
import { Ad } from "@/models/Ad";
import { Category, ExpiryOption, Location, SubCategory } from "@/models/Catalog";
import { saveAd } from "@/lib/services/ads";
import { moderateAd } from "@/lib/services/admin-ops";
import { TRADES, PROS_CATEGORY, AREAS } from "@/lib/trades";
import { bustCache } from "@/lib/cache";

/** Summary for the admin Local Pros screen: how many pros per trade and overall. */
export async function GET(req: Request) {
  const guard = await requireAdmin(req);
  if ("error" in guard) return guard.error;
  await dbConnect();
  const category = await Category.findOne({ slug: PROS_CATEGORY }).select("_id").lean();
  if (!category) return ok("OK", { ready: false, counts: {}, total: 0, live: 0, pending: 0, rated: 0, average: 0 });
  const [subs, rows] = await Promise.all([
    SubCategory.find({ category: category._id }).select("slug").lean(),
    Ad.aggregate([
      { $match: { category: category._id, status: { $ne: "deleted" } } },
      { $group: { _id: { sub: "$subCategory", status: "$status" }, n: { $sum: 1 }, stars: { $sum: { $multiply: ["$ratingAvg", "$ratingCount"] } }, votes: { $sum: "$ratingCount" } } },
    ]),
  ]);
  const slugOf = new Map(subs.map((item) => [String(item._id), String(item.slug)]));
  const counts: Record<string, number> = {};
  let total = 0, live = 0, pending = 0, stars = 0, votes = 0;
  for (const row of rows) {
    const slug = slugOf.get(String(row._id.sub));
    if (slug) counts[slug] = (counts[slug] || 0) + row.n;
    total += row.n;
    if (row._id.status === "live") live += row.n;
    if (row._id.status === "pending") pending += row.n;
    stars += row.stars;
    votes += row.votes;
  }
  return ok("OK", { ready: true, counts, total, live, pending, rated: votes, average: votes ? Math.round((stars / votes) * 10) / 10 : 0 });
}

const schema = z.object({
  trade: z.string().min(1, "Choose a trade"),
  name: z.string().trim().min(2, "Enter the name").max(60),
  phone: z.string().trim().min(7, "Enter a phone number").max(20),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  area: z.string().min(1, "Choose an area"),
  title: z.string().trim().max(100).optional().or(z.literal("")),
  description: z.string().trim().min(20, "Add a few lines about the work (20+ characters)").max(2000),
  experience: z.coerce.number().min(0).max(70).optional(),
  charges: z.string().optional().or(z.literal("")),
  price: z.coerce.number().min(0).optional(),
  availability: z.string().optional().or(z.literal("")),
  skills: z.string().max(200).optional().or(z.literal("")),
  languages: z.string().max(120).optional().or(z.literal("")),
  photo: z.string().url("Photo must be a web link").optional().or(z.literal("")),
});

/** Admin adds a pro on their behalf: builds a normal Local Pros listing, owned by the admin account, and publishes it. */
export async function POST(req: Request) {
  const guard = await requireAdmin(req);
  if ("error" in guard) return guard.error;
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || "Check the form", 400);
  const data = parsed.data;
  const trade = TRADES.find((item) => item.slug === data.trade);
  const area = AREAS.find((item) => item.name === data.area);
  if (!trade || !area) return fail("Choose a valid trade and area", 400);
  await dbConnect();
  const category = await Category.findOne({ slug: PROS_CATEGORY, isActive: true }).select("_id").lean();
  const sub = category ? await SubCategory.findOne({ category: category._id, slug: trade.slug, isActive: true }).select("_id").lean() : null;
  if (!category || !sub) return fail("Local Pros is not set up yet. Run the pros seed first.", 409);
  const locations = await Location.find({ isActive: true }).select("city zip lat lng").lean();
  let near = locations[0];
  let best = Infinity;
  for (const item of locations) {
    if (typeof item.lat !== "number" || typeof item.lng !== "number") continue;
    const km = Math.hypot((item.lat - area.lat) * 111, (item.lng - area.lng) * 108);
    if (km < best) {
      best = km;
      near = item;
    }
  }
  if (!near) return fail("Add a location in Locations first", 409);
  const expiry = (await ExpiryOption.findOne({ isActive: true }).sort({ days: -1 }).select("days").lean()) as { days?: number } | null;
  const result = await saveAd(guard.session, {
    categoryId: String(category._id),
    subCategoryId: String(sub._id),
    title: data.title || `${trade.name} in ${area.name}: ${data.name}`,
    description: data.description,
    price: data.price ?? 0,
    priceType: data.price ? "fixed" : "contact",
    attributes: { experience: data.experience ?? "", service_area: `${area.name} and nearby areas`, availability: data.availability || "", charges: data.charges || "", skills: data.skills || "", languages: data.languages || "" },
    images: data.photo ? [{ url: data.photo, publicId: "" }] : [],
    contactName: data.name,
    contactEmail: data.email || guard.session.email,
    contactPhone: data.phone,
    showPhone: true,
    locationId: String(near._id),
    city: near.city || area.name,
    zip: near.zip || "",
    lat: area.lat,
    lng: area.lng,
    durationDays: expiry?.days || 180,
    isPrivateSeller: false,
  });
  if (result.status >= 400) return fail(result.message, result.status, result.errors);
  const id = (result.data as { id?: string } | undefined)?.id;
  if (id) await moderateAd(guard.session, id, "approve", "", clientIp(req));
  bustCache();
  return ok("Pro added and published", result.data, 201);
}
