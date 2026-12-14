import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const ReviewSchema = new Schema(
  {
    ad: { type: Schema.Types.ObjectId, ref: "Ad", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    /** Copied when the review is written, so lists never need a user lookup. */
    reviewerName: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: "", trim: true },
    status: { type: String, enum: ["visible", "hidden"], default: "visible" },
  },
  { timestamps: true },
);

ReviewSchema.index({ ad: 1, user: 1 }, { unique: true });
ReviewSchema.index({ ad: 1, status: 1, createdAt: -1 });
ReviewSchema.index({ status: 1, createdAt: -1 });
ReviewSchema.index({ rating: 1, createdAt: -1 });

export type ReviewDoc = InferSchemaType<typeof ReviewSchema> & { _id: mongoose.Types.ObjectId };
export const Review: Model<ReviewDoc> = mongoose.models.Review || mongoose.model("Review", ReviewSchema);
