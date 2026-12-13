import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

/** A place an advert can run: a website slot, a flex spot or a billboard. Created by admin. */
const AdPlaceSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    kind: { type: String, enum: ["site", "flex", "billboard"], required: true, index: true },
    locationName: { type: String, default: "", trim: true },
    city: { type: String, default: "", trim: true },
    image: { type: String, default: "" },
    description: { type: String, default: "" },
    ratePerDay: { type: Number, default: 0, min: 0 },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

/** A flex / billboard size with its own price. A size may be tied to one place, or offered everywhere. */
const FlexSizeSchema = new Schema(
  {
    label: { type: String, required: true, trim: true },
    kind: { type: String, enum: ["flex", "billboard"], required: true },
    widthFt: { type: Number, default: 0, min: 0 },
    heightFt: { type: Number, default: 0, min: 0 },
    ratePerDay: { type: Number, default: 0, min: 0 },
    printCost: { type: Number, default: 0, min: 0 },
    place: { type: Schema.Types.ObjectId, ref: "AdPlace", default: null },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

/** How long an advert runs ("time"), with an optional discount for longer runs. */
const AdDurationSchema = new Schema(
  {
    label: { type: String, required: true, trim: true },
    days: { type: Number, required: true, min: 1 },
    discountPercent: { type: Number, default: 0, min: 0, max: 90 },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

/** Standard / Featured / Promoted / Top spotlight. rank 0 = no promotion, higher ranks are shown first. */
const PromotionPlanSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    tagline: { type: String, default: "" },
    price: { type: Number, default: 0, min: 0 },
    pricePerDay: { type: Number, default: 0, min: 0 },
    rank: { type: Number, default: 0, min: 0, max: 3 },
    perks: { type: [String], default: [] },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

/** One completed (or failed) payment for an advert. Card numbers are never stored. */
const PaymentSchema = new Schema(
  {
    ad: { type: Schema.Types.ObjectId, ref: "Ad", required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    invoiceNo: { type: String, required: true, unique: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "INR" },
    method: { type: String, enum: ["card", "upi", "netbanking"], default: "card" },
    status: { type: String, enum: ["paid", "failed"], default: "paid", index: true },
    reference: { type: String, default: "" },
    last4: { type: String, default: "" },
    payerName: { type: String, default: "" },
    lines: { type: Schema.Types.Mixed, default: [] },
    adTitle: { type: String, default: "" },
    paidAt: { type: Date },
  },
  { timestamps: true },
);
PaymentSchema.index({ createdAt: -1 });
PaymentSchema.index({ status: 1, createdAt: -1 });
PaymentSchema.index({ user: 1, createdAt: -1 });

export type AdPlaceDoc = InferSchemaType<typeof AdPlaceSchema> & { _id: mongoose.Types.ObjectId };
export type FlexSizeDoc = InferSchemaType<typeof FlexSizeSchema> & { _id: mongoose.Types.ObjectId };
export type AdDurationDoc = InferSchemaType<typeof AdDurationSchema> & { _id: mongoose.Types.ObjectId };
export type PromotionPlanDoc = InferSchemaType<typeof PromotionPlanSchema> & { _id: mongoose.Types.ObjectId };
export type PaymentDoc = InferSchemaType<typeof PaymentSchema> & { _id: mongoose.Types.ObjectId };

AdPlaceSchema.index({ isActive: 1, kind: 1, order: 1 });
FlexSizeSchema.index({ isActive: 1, kind: 1, order: 1 });
AdDurationSchema.index({ isActive: 1, order: 1 });
PromotionPlanSchema.index({ isActive: 1, order: 1 });

export const AdPlace: Model<AdPlaceDoc> = mongoose.models.AdPlace || mongoose.model("AdPlace", AdPlaceSchema);
export const FlexSize: Model<FlexSizeDoc> = mongoose.models.FlexSize || mongoose.model("FlexSize", FlexSizeSchema);
export const AdDuration: Model<AdDurationDoc> = mongoose.models.AdDuration || mongoose.model("AdDuration", AdDurationSchema);
export const PromotionPlan: Model<PromotionPlanDoc> = mongoose.models.PromotionPlan || mongoose.model("PromotionPlan", PromotionPlanSchema);
export const Payment: Model<PaymentDoc> = mongoose.models.Payment || mongoose.model("Payment", PaymentSchema);
