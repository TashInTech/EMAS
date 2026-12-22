import connectMONGODB from "@/lib/mongodb.js";
import { getPesapalBaseUrl, getPesapalIpnId, getPesapalToken } from "@/lib/marketplace/pesapal";
import { OrderModel } from "@/models/Order";

export async function POST(request: Request) {
  const { orderId } = await request.json() as { orderId?: string };
  if (!orderId || !/^[a-f\d]{24}$/i.test(orderId)) return Response.json({ error: "Invalid order." }, { status: 400 });
  await connectMONGODB();
  const order = await OrderModel.findOne({ _id: orderId, paymentMethod: "pesapal", paymentStatus: "pending" }).exec();
  if (!order) return Response.json({ error: "Pending payment order not found." }, { status: 404 });

  try {
    const token = await getPesapalToken();
    const notificationId = await getPesapalIpnId(token);
    const appUrl = process.env.APP_URL?.replace(/\/$/, "");
    if (!appUrl?.startsWith("https://") && process.env.NODE_ENV === "production") throw new Error("Set APP_URL to your public HTTPS site URL.");
    const siteUrl = appUrl || new URL(request.url).origin;
    const response = await fetch(`${getPesapalBaseUrl()}/api/Transactions/SubmitOrderRequest`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        id: order.merchantReference,
        currency: process.env.PESAPAL_CURRENCY || order.currency,
        amount: order.totalUGX,
        description: order.paymentDescription,
        callback_url: `${siteUrl}/checkout/complete?reference=${encodeURIComponent(order.merchantReference)}`,
        notification_id: notificationId,
        billing_address: {
          email_address: order.buyer.email,
          phone_number: order.buyer.phone,
          country_code: process.env.PESAPAL_COUNTRY_CODE || "UG",
          first_name: order.buyer.name.split(/\s+/)[0],
          last_name: order.buyer.name.split(/\s+/).slice(1).join(" "),
          line_1: order.buyer.address,
        },
      }),
      cache: "no-store",
    });
    const data = await response.json() as { redirect_url?: string; order_tracking_id?: string; error?: string; message?: string };
    if (!response.ok || !data.redirect_url) throw new Error(data.message || data.error || "Could not start payment.");
    if (data.order_tracking_id) order.pesapalTrackingId = data.order_tracking_id;
    await order.save();
    return Response.json({ redirectUrl: data.redirect_url });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not start payment.";
    return Response.json({ error: message }, { status: 502 });
  }
}
