import { getCurrentSession } from "@/lib/auth/authorization";
import connectMONGODB from "@/lib/mongodb.js";
import { ListingModel } from "@/models/Listing";
import { OrderModel } from "@/models/Order";

export async function GET() {
  const session = await getCurrentSession();
  const role = session ? (session.user as typeof session.user & { role?: string }).role : undefined;
  if (!session || role !== "admin") {
    return Response.json({ error: "Admin access required." }, { status: 403 });
  }
  await connectMONGODB();
  const [listings, pending, orders, sellers] = await Promise.all([
    ListingModel.countDocuments({ status: "active" }).exec(),
    ListingModel.countDocuments({ status: "pending" }).exec(),
    OrderModel.countDocuments({}).exec(),
    ListingModel.distinct("sellerPhone").exec(),
  ]);
  return Response.json({ listings, pending, orders, sellers: sellers.length }, { headers: { "Cache-Control": "no-store" } });
}
