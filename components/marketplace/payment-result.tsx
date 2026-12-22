"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BadgeCheck, CircleAlert, Clock3 } from "lucide-react";

type PaymentState = { paymentStatus: "pending" | "paid" | "failed"; orderStatus: string; totalUGX: number };

export function PaymentResult({ reference }: { reference: string }) {
  const [order, setOrder] = useState<PaymentState | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!reference) return;
    const controller = new AbortController();
    let attempts = 0;
    const check = async () => {
      try {
        const response = await fetch(`/api/orders/status?reference=${encodeURIComponent(reference)}`, { signal: controller.signal, cache: "no-store" });
        const result = await response.json() as { order?: PaymentState; error?: string };
        if (!response.ok || !result.order) throw new Error(result.error || "Order could not be found.");
        setOrder(result.order);
        attempts += 1;
        if (result.order.paymentStatus === "pending" && attempts < 15) window.setTimeout(check, 4000);
      } catch (reason) {
        if (reason instanceof Error && reason.name !== "AbortError") setError(reason.message);
      }
    };
    void check();
    return () => controller.abort();
  }, [reference]);

  const total = order ? `UGX ${order.totalUGX.toLocaleString("en-UG")}` : "";
  const paid = order?.paymentStatus === "paid";
  const failed = order?.paymentStatus === "failed";

  return <main className="page-shell payment-result-page"><section className={`payment-result${paid ? " payment-result--paid" : failed ? " payment-result--failed" : ""}`}>
    <span className="payment-result__icon">{paid ? <BadgeCheck size={30} /> : failed ? <CircleAlert size={30} /> : <Clock3 size={30} />}</span>
    <p className="eyebrow">Order {paid ? "confirmed" : failed ? "not completed" : "received"}</p>
    <h1>{paid ? "Payment confirmed." : failed ? "Payment was not completed." : "Checking your payment…"}</h1>
    <p>{paid ? `Your payment of ${total} is confirmed. EMAS has your order and will contact you about delivery.` : failed ? "The payment provider reported that this transaction did not complete. You can try checkout again or contact EMAS." : "Your order is saved. Payment confirmation can take a short time to reach EMAS; this page will check for an update."}</p>
    {error && <p className="payment-result__error" role="alert">{error}</p>}
    <Link className="button button--primary" href="/listings">Return to marketplace</Link>
  </section></main>;
}
