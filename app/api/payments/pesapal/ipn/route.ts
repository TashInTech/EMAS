import connectMONGODB from "@/lib/mongodb.js";
import { getPesapalBaseUrl, getPesapalToken } from "@/lib/marketplace/pesapal";
import { OrderModel } from "@/models/Order";

async function checkNotification(request: Request) {
  const params = new URL(request.url).searchParams;
  const trackingId = params.get("OrderTrackingId") || params.get("orderTrackingId");
  const merchantReference = params.get("OrderMerchantReference") || params.get("orderMerchantReference");
  if (!trackingId || !merchantReference) return Response.json({ error: "Missing payment reference." }, { status: 400 });

  await connectMONGODB();
  const order = await OrderModel.findOne({ merchantReference, paymentMethod: "pesapal" }).exec();
  if (!order) return Response.json({ error: "Payment order not found." }, { status: 404 });

  try {
    const token = await getPesapalToken();
    const statusUrl = new URL(`${getPesapalBaseUrl()}/api/Transactions/GetTransactionStatus`);
    statusUrl.searchParams.set("orderTrackingId", trackingId);
    statusUrl.searchParams.set("orderMerchantReference", merchantReference);
    const response = await fetch(statusUrl, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" }, cache: "no-store" });
    const result = await response.json() as { status_code?: number; payment_status_description?: string; message?: string };
    if (!response.ok) return Response.json({ error: result.message || "Could not verify payment." }, { status: 502 });

    const statusCode = Number(result.status_code);
    order.pesapalTrackingId = trackingId;
    if (statusCode === 1) {
      order.paymentStatus = "paid";
      order.orderStatus = "confirmed";
    } else if (statusCode === 2 || statusCode === 3) {
      order.paymentStatus = "failed";
      order.orderStatus = "failed";
    }
    await order.save();
    return Response.json({ orderNotificationType: "IPNCHANGE", orderTrackingId: trackingId, orderMerchantReference: merchantReference, status: 200 });
  } catch {
    return Response.json({ error: "Payment status check failed." }, { status: 502 });
  }
}

export async function GET(request: Request) {
  return checkNotification(request);
}
