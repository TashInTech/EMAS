import { requireUser } from "@/lib/auth/authorization";
import { loadCart } from "@/lib/marketplace/cart";
import connectMONGODB from "@/lib/mongodb.js";
import { CartModel } from "@/models/Cart";

type CartEntry = { listingId: string; quantity: number };

type Params = { params: Promise<{ listingId: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const session = await requireUser("/cart");
  const user = session.user as { id: string };
  const { listingId } = await params;
  const body = (await request.json().catch(() => null)) as { quantity?: number } | null;
  const quantity = Number(body?.quantity ?? 0);

  if (!/^[a-f\d]{24}$/i.test(listingId)) {
    return Response.json({ error: "Invalid listing." }, { status: 400 });
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    return Response.json({ error: "Quantity must be between 1 and 99." }, { status: 400 });
  }

  await connectMONGODB();
  const cart = await CartModel.findOne({ userId: user.id }).exec();
  if (!cart) return Response.json({ error: "Cart is empty." }, { status: 404 });

  const existing = (cart.items as CartEntry[]).find((item) => item.listingId === listingId);
  if (!existing) return Response.json({ error: "Item not in cart." }, { status: 404 });
  existing.quantity = quantity;
  await cart.save();

  return Response.json(await loadCart(user.id));
}

export async function DELETE(_request: Request, { params }: Params) {
  const session = await requireUser("/cart");
  const user = session.user as { id: string };
  const { listingId } = await params;

  if (!/^[a-f\d]{24}$/i.test(listingId)) {
    return Response.json({ error: "Invalid listing." }, { status: 400 });
  }

  await connectMONGODB();
  const cart = await CartModel.findOne({ userId: user.id }).exec();
  if (!cart) return Response.json({ error: "Cart is empty." }, { status: 404 });

  cart.items = (cart.items as CartEntry[]).filter((item) => item.listingId !== listingId);
  await cart.save();

  return Response.json(await loadCart(user.id));
}