import { randomUUID } from "node:crypto";
import { getCurrentSession } from "@/lib/auth/authorization";
import connectMONGODB from "@/lib/mongodb.js";
import { ListingModel } from "@/models/Listing";
import { OrderModel } from "@/models/Order";
import { listingCategories } from "@/lib/marketplace/types";

type RequestedItem = { listingId?: string; quantity?: number };

export async function POST(request: Request) {
  const session = await getCurrentSession();
  const payload = await request.json() as {
    items?: RequestedItem[];
    buyer?: { name?: string; email?: string; phone?: string; address?: string };
    paymentMethod?: string;
  };
  const buyer = payload.buyer ?? {};
  const name = String(buyer.name ?? session?.user.name ?? "").trim();
  const email = String(buyer.email ?? session?.user.email ?? "").trim().toLowerCase();
  const phone = String(buyer.phone ?? "").trim();
  const address = String(buyer.address ?? "").trim();
  const userId = session ? String((session.user as { id?: string }).id ?? "") : "";
  const items = Array.isArray(payload.items) ? payload.items : [];
  const paymentMethod = payload.paymentMethod;

  if (!name || name.length > 120 || !/^\+?[\d\s()-]{9,20}$/.test(phone) || !address || address.length > 500) {
    return Response.json({ error: "Enter your name, a valid phone number, and delivery address." }, { status: 400 });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  if (!Array.isArray(payload.items) || items.length < 1 || items.length > 30) return Response.json({ error: "Your cart must contain between 1 and 30 different products." }, { status: 400 });
  if (paymentMethod !== "pesapal" && paymentMethod !== "pay_on_delivery") return Response.json({ error: "Choose a payment option." }, { status: 400 });

  const normalized = new Map<string, number>();
  for (const item of items) {
    const id = String(item.listingId ?? "");
    const quantity = Number(item.quantity);
    if (!/^[a-f\d]{24}$/i.test(id) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return Response.json({ error: "A cart item is invalid. Refresh your cart and try again." }, { status: 400 });
    }
    normalized.set(id, (normalized.get(id) ?? 0) + quantity);
    if ((normalized.get(id) ?? 0) > 99) return Response.json({ error: "Maximum quantity per item is 99." }, { status: 400 });
  }

  await connectMONGODB();
  const listings = await ListingModel.find({ _id: { $in: [...normalized.keys()] }, status: "active" }).lean().exec();
  if (listings.length !== normalized.size) return Response.json({ error: "Some items are no longer available. Refresh your cart and try again." }, { status: 409 });
  if (listings.some((listing) => !listing.priceUGX || !Number.isSafeInteger(listing.priceUGX) || !listingCategories.includes(listing.category as (typeof listingCategories)[number]))) {
    return Response.json({ error: "An item has no valid price and cannot be checked out online. Contact the seller." }, { status: 400 });
  }

  const orderItems = listings.map((listing) => ({
    listingId: listing._id.toString(),
    title: listing.title,
    category: listing.category,
    image: listing.images?.[0]?.url ?? "/EMAS BADGE.png",
    imageAlt: listing.images?.[0]?.alt || listing.title,
    sellerName: listing.sellerName,
    sellerPhone: listing.sellerPhone,
    quantity: normalized.get(listing._id.toString())!,
    unitPriceUGX: listing.priceUGX!,
  }));
  const totalUGX = orderItems.reduce((sum, item) => sum + item.unitPriceUGX * item.quantity, 0);
  if (!Number.isSafeInteger(totalUGX) || totalUGX <= 0) return Response.json({ error: "Order total is invalid." }, { status: 400 });

  const order = await OrderModel.create({
    items: orderItems,
    buyer: { userId, name, email, phone, address },
    paymentMethod,
    paymentStatus: "pending",
    orderStatus: "pending",
    totalUGX,
    merchantReference: randomUUID(),
    paymentDescription: "EMAS marketplace order",
  });
  return Response.json({ orderId: order._id.toString(), merchantReference: order.merchantReference, totalUGX }, { status: 201 });
}

export async function GET() {
  const session = await getCurrentSession();
  const role = session ? (session.user as typeof session.user & { role?: string }).role : undefined;
  if (!session || role !== "admin") return Response.json({ error: "Admin access required." }, { status: 403 });
  await connectMONGODB();
  const orders = await OrderModel.find({}).sort({ createdAt: -1 }).limit(200).lean().exec();
  return Response.json({ orders }, { headers: { "Cache-Control": "no-store" } });
}
