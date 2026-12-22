"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CreditCard, LoaderCircle, Minus, Plus, ShieldCheck, ShoppingBag, Trash2, Truck } from "lucide-react";
import { useCart } from "@/components/marketplace/cart-provider";
import { useSession } from "@/lib/auth/auth-client";

type BuyerFields = { name: string; email: string; phone: string; address: string };

export function CheckoutCart() {
  const { data: session } = useSession();
  const { lines, count, remove, setQuantity, clear } = useCart();
  const [buyer, setBuyer] = useState<BuyerFields>({ name: "", email: "", phone: "", address: "" });
  const [paymentMethod, setPaymentMethod] = useState<"pesapal" | "pay_on_delivery">("pesapal");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState("");
  const [complete, setComplete] = useState(false);
  const autoFilled = useRef(false);

  useEffect(() => {
    if (session?.user && !autoFilled.current) {
      autoFilled.current = true;
      setBuyer((prev) => ({
        ...prev,
        name: prev.name || session.user.name || "",
        email: prev.email || session.user.email || "",
      }));
    }
  }, [session]);

  const total = lines.reduce((sum, line) => sum + (typeof line.listing.priceUGX === "number" ? line.listing.priceUGX : 0) * line.quantity, 0);
  const missingPrice = lines.some((line) => line.listing.priceUGX === null);
  const invalidPrice = lines.some((line) => typeof line.listing.priceUGX !== "number" || !Number.isFinite(line.listing.priceUGX) || line.listing.priceUGX < 0);
  const formatMoney = (value: number) => `UGX ${value.toLocaleString("en-UG")}`;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      let currentOrderId = orderId;
      if (!currentOrderId) {
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: lines.map(({ listing, quantity }) => ({ listingId: listing.id, quantity })),
            buyer,
            paymentMethod,
          }),
        });
        const result = await response.json() as { orderId?: string; error?: string };
        if (!response.ok || !result.orderId) throw new Error(result.error || "Could not submit your order.");
        currentOrderId = result.orderId;
        setOrderId(currentOrderId);
      }

      if (paymentMethod === "pesapal") {
        const response = await fetch("/api/payments/pesapal", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: currentOrderId }),
        });
        const result = await response.json() as { redirectUrl?: string; error?: string };
        if (!response.ok || !result.redirectUrl) throw new Error(result.error || "Could not open the payment page.");
        clear();
        window.location.assign(result.redirectUrl);
        return;
      }

      clear();
      setComplete(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not submit your order.");
    } finally {
      setBusy(false);
    }
  }

  if (complete) return <section className="checkout-complete" role="status">
    <span><ShoppingBag size={27} /></span><p className="eyebrow">Order sent to EMAS</p><h2>Thanks, {buyer.name.split(/\s+/)[0] || "there"}.</h2>
    <p>Your pay-on-delivery order is recorded. The EMAS team will contact you to confirm delivery and payment details.</p><Link className="button button--primary" href="/listings">Continue browsing <ArrowRight size={16} /></Link>
  </section>;

  if (lines.length === 0) return <div className="cart-empty-card"><ShoppingBag size={32} /><h2>Your cart is waiting for a find.</h2><p>Add a vehicle or part to review your order here.</p><Link className="button button--primary" href="/listings">Explore marketplace</Link></div>;

  if (invalidPrice) return <div className="cart-empty-card"><ShoppingBag size={32} /><h2>Cart has an invalid price.</h2><p>One or more items have a damaged price in the database. Remove that item from your cart and try again, or contact EMAS support.</p><Link className="button button--primary" href="/listings">Explore marketplace</Link></div>;

  return <div className="checkout-layout">
    <section className="checkout-card" aria-labelledby="cart-items-heading">
      <div className="checkout-card__heading"><div><p className="eyebrow">Review your selection</p><h2 id="cart-items-heading">Your items <span>{count}</span></h2></div><Link href="/listings">Keep browsing</Link></div>
      <div className="cart-table-wrap"><table className="cart-table"><thead><tr><th>Product</th><th>Unit price</th><th>Quantity</th><th>Total</th><th><span className="sr-only">Remove</span></th></tr></thead><tbody>
        {lines.map(({ listing, quantity }) => <tr key={listing.id}>
          <td className="cart-table__product-cell" data-label="Product"><div className="cart-product"><Link href={`/products/${listing.id}`} className="cart-product__image"><Image src={listing.image} alt={listing.imageAlt} fill sizes="74px" /></Link><div><Link href={`/products/${listing.id}`}><strong>{listing.title}</strong></Link><small>{listing.category}</small></div></div></td>
          <td data-label="Unit price">{typeof listing.priceUGX === "number" ? formatMoney(listing.priceUGX) : "Price unavailable"}</td>
          <td data-label="Quantity"><div className="quantity-stepper"><button type="button" aria-label={`Decrease ${listing.title} quantity`} disabled={quantity <= 1} onClick={() => setQuantity(listing.id, quantity - 1)}><Minus size={14} /></button><span>{quantity}</span><button type="button" aria-label={`Increase ${listing.title} quantity`} disabled={quantity >= 99} onClick={() => setQuantity(listing.id, quantity + 1)}><Plus size={14} /></button></div></td>
          <td data-label="Line total"><strong>{listing.priceUGX === null ? "—" : formatMoney(listing.priceUGX * quantity)}</strong></td>
          <td className="cart-table__action-cell"><button className="cart-remove-button" type="button" onClick={() => remove(listing.id)} aria-label={`Remove ${listing.title}`}><Trash2 size={17} /></button></td>
        </tr>)}
      </tbody></table></div>
      {missingPrice && <p className="cart-price-note">Some items need a seller-confirmed price and can’t be included in this checkout. Contact those sellers from their listing page.</p>}
    </section>

    <aside className="order-summary">
      <p className="eyebrow">Secure order</p><h2>Delivery &amp; payment</h2>
      <form className="checkout-form" onSubmit={submit}>
        <label>Full name<input required maxLength={120} value={buyer.name} onChange={(event) => setBuyer({ ...buyer, name: event.target.value })} autoComplete="name" /></label>
        <label>Email <span>(optional)</span><input type="email" maxLength={254} value={buyer.email} onChange={(event) => setBuyer({ ...buyer, email: event.target.value })} autoComplete="email" /></label>
        <label>Phone number<input required type="tel" maxLength={20} placeholder="+256 7XX XXX XXX" value={buyer.phone} onChange={(event) => setBuyer({ ...buyer, phone: event.target.value })} autoComplete="tel" /></label>
        <label>Delivery address<textarea required maxLength={500} rows={3} placeholder="District, town and delivery details" value={buyer.address} onChange={(event) => setBuyer({ ...buyer, address: event.target.value })} autoComplete="street-address" /></label>
        <fieldset className="payment-options"><legend>Choose payment</legend>
          <label className={paymentMethod === "pesapal" ? "payment-option payment-option--pesapal payment-option--selected" : "payment-option payment-option--pesapal"}><input type="radio" name="paymentMethod" value="pesapal" checked={paymentMethod === "pesapal"} onChange={() => { setPaymentMethod("pesapal"); setOrderId(""); }} /><CreditCard className="payment-option__icon" size={18} aria-hidden="true" /><span><b>Pay with Pesapal</b><small>Mobile money &amp; card via secure checkout</small></span><i className="payment-option__mark" /></label>
          <label className={paymentMethod === "pay_on_delivery" ? "payment-option payment-option--cod payment-option--selected" : "payment-option payment-option--cod"}><input type="radio" name="paymentMethod" value="pay_on_delivery" checked={paymentMethod === "pay_on_delivery"} onChange={() => { setPaymentMethod("pay_on_delivery"); setOrderId(""); }} /><Truck className="payment-option__icon" size={18} aria-hidden="true" /><span><b>Pay on delivery</b><small>EMAS confirms &amp; collects on delivery</small></span><i className="payment-option__mark" /></label>
        </fieldset>
        <div className="order-summary__totals">
          <div className="order-summary__total"><span>Items ({count})</span><strong>{formatMoney(total)}</strong></div>
          <div className="order-summary__total"><span>Delivery</span><strong className="order-summary__delivery">Confirmed by EMAS</strong></div>
          <div className="order-summary__total order-summary__total--final"><span>Total payable</span><strong>{formatMoney(total)}</strong></div>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className={`button checkout-submit${paymentMethod === "pesapal" ? " checkout-submit--pesapal" : " checkout-submit--cod"}`} type="submit" disabled={busy || missingPrice || total <= 0}>{busy ? <><LoaderCircle className="spin" size={17} /> Sending order…</> : paymentMethod === "pesapal" ? <><CreditCard size={17} /> Pay with Pesapal <ArrowRight size={16} /></> : <><Truck size={17} /> Place pay-on-delivery order <ArrowRight size={16} /></>}</button>
        <p className="checkout-note"><ShieldCheck size={13} aria-hidden="true" /> Total is verified from live MongoDB listing prices before saving.</p>
      </form>
    </aside>
  </div>;
}
