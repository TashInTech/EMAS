"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { LoaderCircle, MessageCircle, Phone, RefreshCw, Trash2 } from "lucide-react";
import { normalizeWhatsappNumber } from "@/lib/marketplace/contact";

type AdminOrder = {
  _id: string;
  merchantReference: string;
  buyer: { name: string; email: string; phone: string; address: string };
  items: Array<{ title: string; quantity: number }>;
  paymentMethod: "pesapal" | "pay_on_delivery";
  paymentStatus: "pending" | "paid" | "failed";
  orderStatus: "pending" | "confirmed" | "failed" | "cancelled";
  totalUGX: number;
  createdAt: string;
};

type OrderFilter =
  | "all"
  | "pending"
  | "paid"
  | "pay_on_delivery"
  | "failed"
  | "confirmed"
  | "cancelled";

const FILTER_LABELS: Array<{ key: OrderFilter; label: string }> = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "paid", label: "Paid" },
  { key: "pay_on_delivery", label: "Pay on delivery" },
  { key: "failed", label: "Failed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "cancelled", label: "Cancelled" },
];

export function AdminOrderManagement() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [working, setWorking] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/orders", { cache: "no-store" });
      const result = (await response.json()) as { orders?: AdminOrder[]; error?: string };
      if (!response.ok) throw new Error(result.error || "Could not load orders.");
      setOrders(result.orders ?? []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function update(
    orderId: string,
    action: "mark_paid" | "mark_failed" | "confirm" | "cancel",
  ) {
    setWorking(orderId);
    setError("");
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not update order.");
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update order.");
    } finally {
      setWorking("");
    }
  }

  async function deleteOrder(orderId: string) {
    if (!window.confirm("Delete this order? This cannot be undone.")) return;
    setWorking(orderId);
    setError("");
    try {
      const response = await fetch(`/api/orders/${orderId}`, { method: "DELETE" });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not delete order.");
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete order.");
    } finally {
      setWorking("");
    }
  }

  const counts = useMemo(() => {
    const map: Record<OrderFilter, number> = {
      all: orders.length,
      pending: 0,
      paid: 0,
      pay_on_delivery: 0,
      failed: 0,
      confirmed: 0,
      cancelled: 0,
    };
    for (const order of orders) {
      if (order.paymentStatus === "pending" || order.orderStatus === "pending") map.pending += 1;
      if (order.paymentStatus === "paid") map.paid += 1;
      if (order.paymentMethod === "pay_on_delivery") map.pay_on_delivery += 1;
      if (order.paymentStatus === "failed" || order.orderStatus === "failed") map.failed += 1;
      if (order.orderStatus === "confirmed") map.confirmed += 1;
      if (order.orderStatus === "cancelled") map.cancelled += 1;
    }
    return map;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (filter === "all") return orders;
    if (filter === "pending") {
      return orders.filter(
        (order) => order.paymentStatus === "pending" || order.orderStatus === "pending",
      );
    }
    if (filter === "paid") return orders.filter((order) => order.paymentStatus === "paid");
    if (filter === "pay_on_delivery") {
      return orders.filter((order) => order.paymentMethod === "pay_on_delivery");
    }
    if (filter === "failed") {
      return orders.filter(
        (order) => order.paymentStatus === "failed" || order.orderStatus === "failed",
      );
    }
    if (filter === "confirmed") return orders.filter((order) => order.orderStatus === "confirmed");
    return orders.filter((order) => order.orderStatus === "cancelled");
  }, [filter, orders]);

  return (
    <section className="admin-panel admin-orders-panel" id="orders">
      <div className="admin-panel__heading">
        <div>
          <h2>Orders register</h2>
          <p>Paid, pay on delivery, pending, failed, confirmed and cancelled orders</p>
        </div>
        <button
          type="button"
          className="admin-orders-refresh"
          onClick={() => void load()}
          disabled={loading}
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="admin-order-filters" role="tablist" aria-label="Filter orders by status">
        {FILTER_LABELS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={filter === item.key}
            className={`admin-order-filter${filter === item.key ? " admin-order-filter--active" : ""}`}
            onClick={() => setFilter(item.key)}
          >
            {item.label} <span>{counts[item.key]}</span>
          </button>
        ))}
      </div>

      {error && (
        <p className="admin-order-error" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <p className="admin-order-empty">
          <LoaderCircle className="spin" size={17} /> Loading order records…
        </p>
      ) : filteredOrders.length === 0 ? (
        <p className="admin-order-empty">
          {orders.length === 0
            ? "New orders will appear here after customers submit checkout."
            : "No orders match this status filter."}
        </p>
      ) : (
        <div className="admin-orders-table-wrap">
          <table className="admin-orders-table">
            <thead>
              <tr>
                <th>Order / buyer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order._id}>
                  <td className="admin-orders-table__buyer" data-label="Order / buyer">
                    <b>{order.buyer.name}</b>
                    <small>
                      {order.merchantReference.slice(0, 8).toUpperCase()} ·{" "}
                      {new Date(order.createdAt).toLocaleString("en-UG", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </small>
                    <small className="admin-order-buyer-links">
                      <a href={`tel:${order.buyer.phone}`}>
                        <Phone size={11} /> {order.buyer.phone}
                      </a>
                      <a
                        href={`https://wa.me/${normalizeWhatsappNumber(order.buyer.phone)}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <MessageCircle size={11} /> WhatsApp
                      </a>
                    </small>
                    {order.buyer.email && <small>{order.buyer.email}</small>}
                    <small>{order.buyer.address}</small>
                  </td>
                  <td data-label="Items">
                    {order.items.map((item) => `${item.title} ×${item.quantity}`).join(", ")}
                  </td>
                  <td data-label="Total">
                    <strong>UGX {order.totalUGX.toLocaleString("en-UG")}</strong>
                  </td>
                  <td data-label="Payment">
                    <span
                      className={`order-payment-chip order-payment-chip--${order.paymentMethod}`}
                    >
                      {order.paymentMethod === "pesapal" ? "Pesapal" : "Pay on delivery"}
                    </span>
                    <small className={`order-payment-state order-payment-state--${order.paymentStatus}`}>
                      {order.paymentStatus}
                    </small>
                  </td>
                  <td data-label="Status">
                    <span className={`order-status-chip order-status-chip--${order.orderStatus}`}>
                      {order.orderStatus}
                    </span>
                  </td>
                  <td className="admin-orders-table__actions" data-label="Actions">
                    <div className="admin-order-actions">
                      {order.paymentStatus !== "paid" && (
                        <button
                          type="button"
                          disabled={working === order._id}
                          onClick={() => void update(order._id, "mark_paid")}
                        >
                          Mark paid
                        </button>
                      )}
                      {order.paymentStatus === "pending" && (
                        <button
                          type="button"
                          disabled={working === order._id}
                          onClick={() => void update(order._id, "mark_failed")}
                        >
                          Failed
                        </button>
                      )}
                      {order.orderStatus === "pending" && (
                        <button
                          type="button"
                          disabled={working === order._id}
                          onClick={() => void update(order._id, "confirm")}
                        >
                          Confirm
                        </button>
                      )}
                      {order.orderStatus !== "cancelled" && (
                        <button
                          type="button"
                          disabled={working === order._id}
                          onClick={() => void update(order._id, "cancel")}
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="button"
                        className="order-delete-button"
                        disabled={working === order._id}
                        onClick={() => void deleteOrder(order._id)}
                      >
                        <Trash2 size={14} aria-hidden="true" /> Delete
                      </button>
                      {working === order._id && <LoaderCircle className="spin" size={14} />}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
