import { model, models, Schema, type InferSchemaType } from "mongoose";

const cartItemSchema = new Schema(
  {
    listingId: { type: String, required: true, index: true },
    quantity: { type: Number, required: true, min: 1, max: 99 },
    addedAt: { type: Date, default: () => new Date() },
  },
);

const cartSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    items: { type: [cartItemSchema], default: [] },
  },
  { timestamps: true, versionKey: false },
);

export type CartItemDocument = InferSchemaType<typeof cartItemSchema>;
export type CartDocument = InferSchemaType<typeof cartSchema>;

export const CartModel = models.Cart || model("Cart", cartSchema);