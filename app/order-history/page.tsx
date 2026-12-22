"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Phone, Search, LoaderCircle } from "lucide-react";
import { useSession } from "@/lib/auth/auth-client";

type Order = {
  _id: string;
  merchantReference: string;
  buyer: { name: string; email: string; phone: string; address: string };
  items: Array<{ title: string; quantity: number; image: string; imageAlt: string; sellerName: string; sellerPhone: string; unitPriceUGX: number }>;
  paymentMethod: "pesapal" | "pay_on_delivery";
  paymentStatus: "pending" | "paid" | "failed";
  orderStatus: "pending" | "confirmed" | "failed" | "cancelled";
  totalUGX: number;
  createdAt: string;
};

export default function OrderHistoryPage() {
  const { data: session, isPending: sessionLoading } = useSession();
  const userEmail = session?.user?.email ?? "";
  const [email, setEmail] = useState(userEmail);
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"auto" | "lookup">("lookup");
  const hasSearched = useRef(false);

  useEffect(() => {
    if (userEmail && mode !== "auto" && !hasSearched.current) {
      setMode("auto");
      setEmail(userEmail);
    }
  }, [userEmail]);

  const formatMoney = (value: number) => `UGX ${value.toLocaleString("en-UG")}`;
  const paymentLabel = { pesapal: "Pesapal", pay_on_delivery: "Pay on delivery" };
  const statusLabel: Record<string, string> = {
    pending: "Pending",
    paid: "Paid",
    failed: "Failed",
    confirmed: "Confirmed",
    cancelled: "Cancelled",
  };

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (email.trim()) params.set("email", email.trim());
      if (phone.trim()) params.set("phone", phone.trim());
      if (!email.trim() && !phone.trim()) {
        setError("Provide an email or phone number.");
        setLoading(false);
        return;
      }
      const response = await fetch(`/api/orders/mine?${params.toString()}`, { cache: "no-store" });
      const result = (await response.json()) as { orders?: Order[]; error?: string };
      if (!response.ok || result.error) throw new Error(result.error || "Could not load orders.");
      setOrders(result.orders ?? []);
      hasSearched.current = true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load orders.");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [email, phone]);

  useEffect(() => {
    if (mode === "auto" && userEmail && !hasSearched.current) {
      void fetchOrders();
    }
  }, [mode, userEmail, fetchOrders]);

  async function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMode("lookup");
    await fetchOrders();
  }

  const isSignedIn = Boolean(userEmail);

  if (sessionLoading) {
    return (
      <main className="page-shell order-history-page">
        <div className="page-heading">
          <p className="eyebrow">Order history</p>
          <h1>Your orders</h1>
          <p>Loading your account…</p>
        </div>
        <div className="admin-panel order-lookup-card">
          <div style={{ padding: 20, textAlign: "center" }}><LoaderCircle className="spin" size={32} /></div>
        </div>
      </main>
    );
  }

  if (!isSignedIn) {
    return (
      <main className="page-shell order-history-page">
        <div className="page-heading">
          <p className="eyebrow">Order history</p>
          <h1>Your orders</h1>
          <p>Sign in to view the orders you placed on EMAS.</p>
        </div>
        <section className="admin-panel order-lookup-card">
          <p style={{ marginTop: 12 }}><Link href="/login?next=/order-history" className="button button--primary">Sign in</Link></p>
        </section>
      </main>
    );
  }

  return (
    <main className="page-shell order-history-page">
      <div className="page-heading">
        <p className="eyebrow">Order history</p>
        <h1>Your orders</h1>
        <p>Orders placed under {email}.</p>
      </div>

      {loading ? (
        <div className="admin-panel order-lookup-card">
          <div className="admin-panel__heading"><div><h2>Loading your orders…</h2></div></div>
          <div style={{ padding: 20, textAlign: "center" }}><LoaderCircle className="spin" size={32} /></div>
        </div>
      ) : error ? (
        <div className="admin-panel order-lookup-card">
          <div className="admin-panel__heading"><div><h2>Look up orders</h2><p>Search by email or phone number</p></div></div>
          <form className="order-lookup-form" onSubmit={handleSearch}>
            <div className="order-lookup-fields">
              <label>
                Email address
                <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
              </label>
              <label>
                Phone number
                <input type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+256 7XX XXX XXX" />
              </label>
            </div>
            <button className="button button--primary" type="submit" disabled={loading}>
              {loading ? (<><LoaderCircle className="spin" size={17} /> Searching…</>) : (<><Search size={17} aria-hidden="true" /> Search orders</>)}
            </button>
            {error && <p className="form-error" role="alert">{error}</p>}
          </form>
        </div>
      ) : orders.length === 0 ? (
        <div className="admin-panel order-lookup-card">
          <div className="admin-panel__heading"><div><h2>No orders yet</h2><p>You haven’t placed any orders on EMAS yet.</p></div></div>
          <p style={{ marginTop: 12 }}><Link href="/listings">Start shopping</Link></p>
        </div>
      ) : (
        <section className="order-history-list">
          {orders.map((order) => (
            <article key={order._id} className="order-history-card">
              <div className="order-history-card__header">
                <div>
                  <b>#{order.merchantReference.slice(0, 8).toUpperCase()}</b>
                  <small>{new Date(order.createdAt).toLocaleString("en-UG", { dateStyle: "medium", timeStyle: "short" })}</small>
                </div>
                <div className="order-history-card__badges">
                  <span className={`order-chip order-chip--status order-chip--${order.orderStatus}`}>{statusLabel[order.orderStatus]}</span>
                  <span className={`order-chip order-chip--payment order-chip--${order.paymentMethod}`}>{paymentLabel[order.paymentMethod]}</span>
                </div>
              </div>
              <div className="order-history-card__buyer">
                <span><b>Name:</b> {order.buyer.name}</span>
                <span><Phone size={13} aria-hidden="true" /> {order.buyer.phone}</span>
                <span>{order.buyer.email}</span>
                <span>{order.buyer.address}</span>
              </div>
              <div className="order-history-card__items">
                <h3>Items</h3>
                <div className="order-items-grid">
                  {order.items.map((item) => (
                    <div key={item.title} className="order-item-card">
                      <div className="order-item__image">
                        <Image src={item.image} alt={item.imageAlt} fill sizes="70px" />
                      </div>
                      <div className="order-item__copy">
                        <div className="order-item__title">{item.title}</div>
                        <div className="order-item__meta">{item.sellerName} · Qty {item.quantity}</div>
                        <div className="order-item__price">{formatMoney(item.unitPriceUGX * item.quantity)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="order-history-card__footer">
                <div>
                  <strong>Total</strong>
                  <div>{formatMoney(order.totalUGX)}</div>
                </div>
                <div>
                  <strong>Payment</strong>
                  <div>{paymentLabel[order.paymentMethod]} · {statusLabel[order.paymentStatus]}</div>
                </div>
                <div>
                  <strong>Delivery address</strong>
                  <div>{order.buyer.address}</div>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
