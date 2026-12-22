import { requireUser } from "@/lib/auth/authorization";
import { loadCart } from "@/lib/marketplace/cart";
import connectMONGODB from "@/lib/mongodb.js";
import { CartModel } from "@/models/Cart";
import { getApprovedListing } from "@/lib/marketplace/database";

export async function GET() {
  const session = await requireUser("/cart");
  const user = session.user as { id: string };
  return Response.json(await loadCart(user.id));
}

export async function POST(request: Request) {
  const session = await requireUser("/cart");
  const user = session.user as { id: string };
  const body = (await request.json().catch(() => null)) as { listingId?: string } | null;
  const listingId = String(body?.listingId ?? "").trim();
  if (!/^[a-f\d]{24}$/i.test(listingId)) {
    return Response.json({ error: "Invalid listing." }, { status: 400 });
  }

  const listing = await getApprovedListing(listingId);
  if (!listing) return Response.json({ error: "Listing not available." }, { status: 404 });

  await connectMONGODB();
  let cart = await CartModel.findOne({ userId: user.id }).exec();
  if (!cart) cart = await CartModel.create({ userId: user.id, items: [] });
  const existing = (cart.items as { listingId: string; quantity: number }[]).find((item) => item.listingId === listingId);
  if (existing) {
    existing.quantity = Math.min(existing.quantity + 1, 99);
  } else {
    cart.items.push({ listingId, quantity: 1 });
  }
  await cart.save();

  return Response.json(await loadCart(user.id), { status: 201 });
}

export async function DELETE() {
  const session = await requireUser("/cart");
  const user = session.user as { id: string };

  await connectMONGODB();
  await CartModel.findOneAndUpdate({ userId: user.id }, { items: [] }).exec();

  return Response.json(await loadCart(user.id));
}