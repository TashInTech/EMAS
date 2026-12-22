import { model, models, Schema, type InferSchemaType } from "mongoose";
import { listingCategories } from "@/lib/marketplace/types";

const orderSchema = new Schema(
  {
    items: {
      type: [{
        listingId: { type: String, required: true },
        title: { type: String, required: true },
        category: { type: String, enum: listingCategories, required: true },
        image: { type: String, required: true },
        imageAlt: { type: String, required: true },
        sellerName: { type: String, default: "" },
        sellerPhone: { type: String, default: "" },
        quantity: { type: Number, required: true, min: 1, max: 99 },
        unitPriceUGX: { type: Number, required: true, min: 1 },
      }],
      required: true,
      validate: [(items: unknown[]) => items.length > 0 && items.length <= 30, "Orders require 1 to 30 unique products"],
    },
    buyer: {
      userId: { type: String, default: "", index: true },
      name: { type: String, required: true, trim: true, maxlength: 120 },
      email: { type: String, trim: true, maxlength: 254, default: "" },
      phone: { type: String, required: true, trim: true, maxlength: 20 },
      address: { type: String, required: true, trim: true, maxlength: 500 },
    },
    paymentMethod: { type: String, enum: ["pesapal", "pay_on_delivery"], required: true },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed"], default: "pending", index: true },
    orderStatus: { type: String, enum: ["pending", "confirmed", "failed", "cancelled"], default: "pending", index: true },
    totalUGX: { type: Number, required: true, min: 1 },
    currency: { type: String, enum: ["UGX"], default: "UGX", immutable: true },
    pesapalTrackingId: { type: String, default: "", index: true },
    merchantReference: { type: String, required: true, unique: true },
    paymentDescription: { type: String, default: "" },
  },
  { timestamps: true, versionKey: false },
);

orderSchema.index({ createdAt: -1 });

export type OrderDocument = InferSchemaType<typeof orderSchema>;

export const OrderModel = models.Order || model("Order", orderSchema);
