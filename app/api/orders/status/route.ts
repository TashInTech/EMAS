import connectMONGODB from "@/lib/mongodb.js";
import { OrderModel } from "@/models/Order";

export async function GET(request: Request) {
  const reference = new URL(request.url).searchParams.get("reference") ?? "";
  if (!/^[a-f\d-]{36}$/i.test(reference)) return Response.json({ error: "Order not found." }, { status: 404 });
  await connectMONGODB();
  const order = await OrderModel.findOne({ merchantReference: reference }).select("paymentMethod paymentStatus orderStatus totalUGX currency").lean().exec();
  if (!order) return Response.json({ error: "Order not found." }, { status: 404 });
  return Response.json({ order }, { headers: { "Cache-Control": "private, no-store" } });
}
