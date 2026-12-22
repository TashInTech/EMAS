import connectMONGODB from "@/lib/mongodb.js";
import { CartModel } from "@/models/Cart";
import { getApprovedListing } from "@/lib/marketplace/database";
import type { Listing } from "@/lib/marketplace/types";

export type CartItem = {
  listingId: string;
  quantity: number;
  addedAt: string;
  listing: Listing;
};

export type CartResponse = {
  items: CartItem[];
  count: number;
  subtotal: number;
};

export async function loadCart(userId: string): Promise<CartResponse> {
  await connectMONGODB();
  const cart = await CartModel.findOne({ userId }).lean().exec();
  const items: CartItem[] = [];

  for (const entry of cart?.items ?? []) {
    const listing = await getApprovedListing(String(entry.listingId));
    if (!listing) continue;
    items.push({
      listingId: String(entry.listingId),
      quantity: Number(entry.quantity),
      addedAt: entry.addedAt ? new Date(entry.addedAt).toISOString() : new Date().toISOString(),
      listing,
    });
  }

  return {
    items,
    count: items.reduce((total, item) => total + item.quantity, 0),
    subtotal: items.reduce((total, item) => total + (item.listing.priceUGX ?? 0) * item.quantity, 0),
  };
}