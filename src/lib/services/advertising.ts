import { z } from "zod";
import { dbConnect } from "@/lib/db";
import { Ad } from "@/models/Ad";
import { AdDuration, AdPlace, FlexSize, Payment, PromotionPlan } from "@/models/Advertising";
import { slugify } from "@/lib/utils";
import { sanitizeText } from "@/lib/sanitize";
import { sendPlainEmail } from "@/lib/mailer";
import { bustCache, cached } from "@/lib/cache";
import { computeQuote, money, type AdMasters } from "@/lib/pricing";
import type { SessionUser } from "@/lib/auth";

const text = z.string().trim().min(1).max(120);
const rate = z.coerce.number().min(0).max(100000000);
const image = z.string().trim().max(500).refine((value) => value === "" || /^https?:\/\//i.test(value) || value.startsWith("/"), "Use a full image link");

export const advertisingKinds = {
  places: {
    model: AdPlace,
    search: ["name", "locationName", "city"],
    schema: z.object({
      name: text,
      slug: z.string().trim().optional(),
      kind: z.enum(["site", "flex", "billboard"]),
      locationName: z.string().trim().max(120).default(""),
      city: z.string().trim().max(80).default(""),
      image,
      description: z.string().trim().max(600).default(""),
      ratePerDay: rate,
      order: z.coerce.number().default(0),
      isActive: z.boolean().default(true),
    }),
    prepare(data: { name: string; slug?: string; description?: string; kind?: string; city?: string }) {
      if (data.kind === "site") data = { ...data, city: "" };
      return { ...data, slug: slugify(data.slug || data.name), description: sanitizeText(data.description || "") };
    },
    async inUse(id: string) {
      const [ads, sizes] = await Promise.all([
        Ad.exists({ $or: [{ "campaign.sitePlace": id }, { "campaign.flexPlace": id }], status: { $ne: "deleted" } }),
        FlexSize.exists({ place: id }),
      ]);
      return Boolean(ads || sizes);
    },
  },
  sizes: {
    model: FlexSize,
    search: ["label"],
    schema: z.object({
      label: text,
      kind: z.enum(["flex", "billboard"]),
      widthFt: z.coerce.number().min(0).max(1000).default(0),
      heightFt: z.coerce.number().min(0).max(1000).default(0),
      ratePerDay: rate,
      printCost: rate,
      place: z.string().trim().optional().or(z.literal("")).nullable(),
      order: z.coerce.number().default(0),
      isActive: z.boolean().default(true),
    }),
    prepare(data: { place?: string | null }) {
      return { ...data, place: data.place ? data.place : null };
    },
    async inUse(id: string) {
      return Boolean(await Ad.exists({ "campaign.flexSize": id, status: { $ne: "deleted" } }));
    },
  },
  durations: {
    model: AdDuration,
    search: ["label"],
    schema: z.object({
      label: text,
      days: z.coerce.number().int().min(1).max(3650),
      discountPercent: z.coerce.number().min(0).max(90).default(0),
      order: z.coerce.number().default(0),
      isActive: z.boolean().default(true),
    }),
    prepare(data: object) {
      return data;
    },
    async inUse(id: string) {
      return Boolean(await Ad.exists({ "campaign.duration": id, status: { $ne: "deleted" } }));
    },
  },
  plans: {
    model: PromotionPlan,
    search: ["name", "tagline"],
    schema: z.object({
      name: text,
      slug: z.string().trim().optional(),
      tagline: z.string().trim().max(160).default(""),
      price: rate,
      pricePerDay: rate,
      rank: z.coerce.number().int().min(0).max(3),
      perks: z.array(z.string().trim().min(1).max(120)).max(10).default([]),
      order: z.coerce.number().default(0),
      isActive: z.boolean().default(true),
    }),
    prepare(data: { name: string; slug?: string; tagline?: string }) {
      return { ...data, slug: slugify(data.slug || data.name), tagline: sanitizeText(data.tagline || "") };
    },
    async inUse(id: string) {
      return Boolean(await Ad.exists({ "campaign.promotion": id, status: { $ne: "deleted" } }));
    },
  },
} as const;

export type AdvertisingKind = keyof typeof advertisingKinds;
export function isAdvertisingKind(value: string): value is AdvertisingKind {
  return value in advertisingKinds;
}

export async function listAdvertising(kind: AdvertisingKind, q: string, page: number, status = "", limit = 10) {
  await dbConnect();
  const config = advertisingKinds[kind];
  const filter: Record<string, unknown> = q
    ? { $or: config.search.map((field) => ({ [field]: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") })) }
    : {};
  if (status === "1" || status === "0") filter.isActive = status === "1";
  const size = [10, 25, 50, 100].includes(limit) ? limit : 10;
  const model = config.model as unknown as {
    countDocuments: (filter: object) => Promise<number>;
    find: (filter: object) => {
      sort: (sort: object) => { skip: (n: number) => { limit: (n: number) => { populate: (path: string, select: string) => { lean: () => Promise<unknown[]> }; lean: () => Promise<unknown[]> } } };
    };
  };
  const safePage = Math.max(1, page || 1);
  const total = await model.countDocuments(filter);
  const sort = kind === "places" ? { kind: 1, order: 1, name: 1 } : kind === "sizes" ? { kind: 1, order: 1, label: 1 } : { order: 1, rank: 1, days: 1 };
  const query = model.find(filter).sort(sort).skip((safePage - 1) * size).limit(size);
  const items = kind === "sizes" ? await query.populate("place", "name").lean() : await query.lean();
  return { items, total, page: safePage, pages: Math.max(1, Math.ceil(total / size)) };
}

/** Every active option a customer can pick, in the shape the pricing code expects. */
export async function loadAdMasters(): Promise<AdMasters> {
  // Admin edits call bustCache(), so this stays correct while saving database round trips on every page.
  return cached("ad-masters", 60_000, loadAdMastersFromDb);
}

async function loadAdMastersFromDb(): Promise<AdMasters> {
  await dbConnect();
  const [places, sizes, durations, plans] = await Promise.all([
    AdPlace.find({ isActive: true }).sort({ kind: 1, order: 1, name: 1 }).lean(),
    FlexSize.find({ isActive: true }).sort({ kind: 1, order: 1, widthFt: 1 }).lean(),
    AdDuration.find({ isActive: true }).sort({ order: 1, days: 1 }).lean(),
    PromotionPlan.find({ isActive: true }).sort({ order: 1, rank: 1 }).lean(),
  ]);
  return {
    places: places.map((row) => ({ id: String(row._id), name: row.name, slug: row.slug, kind: row.kind, locationName: row.locationName || "", city: row.city || "", image: row.image || "", description: row.description || "", ratePerDay: row.ratePerDay || 0 })),
    sizes: sizes.map((row) => ({ id: String(row._id), label: row.label, kind: row.kind, widthFt: row.widthFt || 0, heightFt: row.heightFt || 0, ratePerDay: row.ratePerDay || 0, printCost: row.printCost || 0, place: row.place ? String(row.place) : null })),
    durations: durations.map((row) => ({ id: String(row._id), label: row.label, days: row.days, discountPercent: row.discountPercent || 0 })),
    plans: plans.map((row) => ({ id: String(row._id), name: row.name, slug: row.slug, tagline: row.tagline || "", price: row.price || 0, pricePerDay: row.pricePerDay || 0, rank: row.rank || 0, perks: row.perks || [] })),
  };
}

// ---- payment -------------------------------------------------------------------------------

const luhn = (digits: string) => {
  let sum = 0;
  let flip = false;
  for (let index = digits.length - 1; index >= 0; index--) {
    let value = Number(digits[index]);
    if (flip) {
      value *= 2;
      if (value > 9) value -= 9;
    }
    sum += value;
    flip = !flip;
  }
  return sum % 10 === 0;
};

export const paymentSchema = z
  .object({
    method: z.enum(["card", "upi", "netbanking"]),
    payerName: z.string().trim().min(2, "Enter the name on the payment").max(80),
    cardNumber: z.string().optional(),
    expiry: z.string().optional(),
    cvv: z.string().optional(),
    upiId: z.string().optional(),
    bank: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.method === "card") {
      const digits = (data.cardNumber || "").replace(/\s|-/g, "");
      if (!/^\d{13,19}$/.test(digits) || !luhn(digits)) ctx.addIssue({ code: "custom", path: ["cardNumber"], message: "Enter a valid card number" });
      const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(data.expiry || "");
      const month = match ? Number(match[1]) : 0;
      const year = match ? 2000 + Number(match[2]) : 0;
      if (!match || month < 1 || month > 12 || new Date(year, month, 1).getTime() < Date.now()) ctx.addIssue({ code: "custom", path: ["expiry"], message: "Enter a valid expiry (MM/YY)" });
      if (!/^\d{3,4}$/.test(data.cvv || "")) ctx.addIssue({ code: "custom", path: ["cvv"], message: "Enter the 3 or 4 digit CVV" });
    } else if (data.method === "upi") {
      if (!/^[\w.-]{2,}@[a-z]{2,}$/i.test(data.upiId || "")) ctx.addIssue({ code: "custom", path: ["upiId"], message: "Enter a valid UPI ID, like name@bank" });
    } else if (!data.bank?.trim()) ctx.addIssue({ code: "custom", path: ["bank"], message: "Choose your bank" });
  });

type Result = { status: number; message: string; errors?: Record<string, string>; data?: unknown };

/**
 * Takes payment for an approved advert and publishes it.
 * This is a TEST gateway: it validates the details and records a payment, but no money moves.
 * Replace the marked block with Razorpay / Stripe to take real payments.
 */
export async function payForAd(user: SessionUser, adId: string, body: unknown): Promise<Result> {
  const parsed = paymentSchema.safeParse(body);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[issue.path.join(".") || "form"] = issue.message;
    return { status: 400, message: "Check the payment details", errors };
  }
  await dbConnect();
  const existing = await Ad.findOne({ _id: adId, user: user.id, status: { $ne: "deleted" } });
  if (!existing) return { status: 404, message: "Ad not found" };
  if (existing.status === "live" && existing.campaign?.paymentStatus === "paid") return { status: 409, message: "This ad is already paid and live." };
  if (existing.status !== "approved" || !existing.campaign) return { status: 409, message: "This ad is not ready for payment yet. It must be approved first." };
  const total = Number(existing.campaign.total || 0);

  // ---- TEST GATEWAY: replace with a real provider call ---------------------------------------
  const digits = (parsed.data.cardNumber || "").replace(/\s|-/g, "");
  if (parsed.data.method === "card" && digits.endsWith("0002")) {
    return { status: 402, message: "Your bank declined this test card. Try 4242 4242 4242 4242." };
  }
  // ---------------------------------------------------------------------------------------------

  const now = new Date();
  const days = Number(existing.durationDays || 30);
  const rank = Number(existing.promoRank || 0);
  // Claim the ad atomically so a double click can never charge twice.
  const claimed = await Ad.findOneAndUpdate(
    { _id: adId, user: user.id, status: "approved" },
    { $set: { status: "live", expiresAt: new Date(now.getTime() + days * 86400000), isFeatured: rank >= 1, "campaign.paymentStatus": "paid", "campaign.startsAt": now } },
    { new: true },
  );
  if (!claimed) return { status: 409, message: "This ad was already paid." };
  const invoiceNo = `INV-${claimed.adNumber}-${now.getTime().toString(36).toUpperCase()}`;
  const payment = await Payment.create({
    ad: claimed._id,
    user: user.id,
    invoiceNo,
    amount: total,
    method: parsed.data.method,
    status: "paid",
    reference: `TEST-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
    last4: parsed.data.method === "card" ? digits.slice(-4) : "",
    payerName: sanitizeText(parsed.data.payerName),
    lines: claimed.campaign?.lines || [],
    adTitle: claimed.title,
    paidAt: now,
  });
  await Ad.updateOne({ _id: claimed._id }, { $set: { "campaign.payment": payment._id } });
  bustCache();
  try {
    await sendPlainEmail(user.email, `Payment received · ${invoiceNo}`, [
      `Hello ${user.name || "there"},`,
      `We received ${money(total)} for “${claimed.title}”.`,
      `Your ad is now live and runs for ${days} days.`,
      `Invoice: ${invoiceNo}`,
    ]);
  } catch {
    // a mail problem must not undo a successful payment
  }
  return { status: 200, message: "Payment successful. Your ad is live!", data: { invoiceNo, amount: total, slug: claimed.slug, id: String(claimed._id) } };
}

/** Re-prices an ad's campaign from the live masters (used when an admin wants to double-check a quote). */
export async function requote(input: Parameters<typeof computeQuote>[0]) {
  return computeQuote(input, await loadAdMasters());
}
