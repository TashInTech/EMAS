import { model, models, Schema, type InferSchemaType } from "mongoose";
import { listingCategories } from "@/lib/marketplace/types";

const listingSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    caption: { type: String, required: true, trim: true, maxlength: 240 },
    originLabel: { type: String, trim: true, maxlength: 32, default: "" },
    category: { type: String, enum: listingCategories, required: true, index: true },
    priceUGX: { type: Number, min: 0, default: null },
    negotiable: { type: Boolean, default: false },
    damages: { type: String, trim: true, maxlength: 2000, default: "None disclosed" },
    sellerName: { type: String, required: true, trim: true, maxlength: 100 },
    sellerPhone: { type: String, required: true, trim: true, maxlength: 20 },
    sellerType: { type: String, enum: ["owner", "broker"], required: true },
    images: {
      type: [{ url: { type: String, required: true }, alt: { type: String, trim: true, maxlength: 240 } }],
      validate: [(images: unknown[]) => images.length <= 12, "A listing can have at most 12 images"],
    },
    sellerId: { type: String, required: true, index: true },
    status: { type: String, enum: ["pending", "draft", "active", "archived", "rejected"], default: "pending", index: true },
    currency: { type: String, enum: ["UGX"], default: "UGX", immutable: true },
  },
  { timestamps: true, versionKey: false },
);

listingSchema.index({ category: 1, status: 1, createdAt: -1 });
listingSchema.index({ title: "text", description: "text" });

export type ListingDocument = InferSchemaType<typeof listingSchema>;

export const ListingModel = models.Listing || model("Listing", listingSchema);
