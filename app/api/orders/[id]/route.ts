import { getCurrentSession } from "@/lib/auth/authorization";
import connectMONGODB from "@/lib/mongodb.js";
import { OrderModel } from "@/models/Order";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[a-f\d]{24}$/i.test(id)) return Response.json({ error: "Order not found." }, { status: 404 });
  const session = await getCurrentSession();
  const role = session ? (session.user as typeof session.user & { role?: string }).role : undefined;
  if (!session || role !== "admin") return Response.json({ error: "Admin access required." }, { status: 403 });
  await connectMONGODB();
  const order = await OrderModel.findById(id).lean().exec();
  if (!order) return Response.json({ error: "Order not found." }, { status: 404 });
  return Response.json({ order }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[a-f\d]{24}$/i.test(id)) return Response.json({ error: "Order not found." }, { status: 404 });
  const session = await getCurrentSession();
  const role = session ? (session.user as typeof session.user & { role?: string }).role : undefined;
  if (!session || role !== "admin") return Response.json({ error: "Admin access required." }, { status: 403 });
  const { action } = await request.json() as { action?: string };
  const updates: Record<string, string> = {};
  if (action === "mark_paid") updates.paymentStatus = "paid";
  else if (action === "mark_failed") updates.paymentStatus = "failed";
  else if (action === "confirm") updates.orderStatus = "confirmed";
  else if (action === "cancel") updates.orderStatus = "cancelled";
  else return Response.json({ error: "Unknown order action." }, { status: 400 });

  await connectMONGODB();
  const order = await OrderModel.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean().exec();
  if (!order) return Response.json({ error: "Order not found." }, { status: 404 });
  return Response.json({ paymentStatus: order.paymentStatus, orderStatus: order.orderStatus });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!/^[a-f\d]{24}$/i.test(id)) return Response.json({ error: "Order not found." }, { status: 404 });
  const session = await getCurrentSession();
  const role = session ? (session.user as typeof session.user & { role?: string }).role : undefined;
  if (!session || role !== "admin") return Response.json({ error: "Admin access required." }, { status: 403 });
  await connectMONGODB();
  const deleted = await OrderModel.findByIdAndDelete(id).lean().exec();
  if (!deleted) return Response.json({ error: "Order not found." }, { status: 404 });
  return Response.json({ deleted: true, id });
}
