import connectMONGODB from "@/lib/mongodb.js";
import { OrderModel } from "@/models/Order";

import { getCurrentSession } from "@/lib/auth/authorization";

export async function GET(request: Request) {
  const session = await getCurrentSession();
  const { searchParams } = new URL(request.url);
  const email = String(searchParams.get("email") ?? "").trim().toLowerCase();
  const phone = String(searchParams.get("phone") ?? "").trim();
  if (!email && !phone && !session) return Response.json({ error: "Provide an email or phone number." }, { status: 400 });
  await connectMONGODB();
  const userId = session ? String((session.user as { id?: string }).id ?? "") : "";
  const or: Record<string, unknown>[] = [];
  if (userId) or.push({ "buyer.userId": userId });
  if (email) or.push({ "buyer.email": email.toLowerCase() });
  if (phone) or.push({ "buyer.phone": phone });
  const query = or.length > 1 ? { $or: or } : (or[0] ?? {});
  const orders = await OrderModel.find(query).sort({ createdAt: -1 }).limit(200).lean().exec();
  return Response.json({ orders }, { headers: { "Cache-Control": "no-store" } });
}
