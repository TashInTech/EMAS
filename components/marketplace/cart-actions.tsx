"use client";

import { useRouter } from "next/navigation";
import { Check, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/components/marketplace/cart-provider";
import type { Listing } from "@/lib/marketplace/types";

export function AddToCartButton({ listing, compact = false }: { listing: Listing; compact?: boolean }) {
  const { add, isSignedIn, sessionPending } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);

  function handleClick() {
    if (sessionPending) return;
    if (!isSignedIn) {
      router.push("/login?next=/cart");
      return;
    }
    void add(listing);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  }

  return (
    <button className={`cart-add${compact ? " cart-add--compact" : ""}`} type="button" onClick={handleClick} disabled={sessionPending}>
      {added ? <Check size={16} aria-hidden="true" /> : <ShoppingCart size={16} aria-hidden="true" />}
      {added ? "Added" : "Add to cart"}
      {!isSignedIn && <span className="cart-add__signin" style={{ fontSize: 11, marginLeft: 6, opacity: 0.85 }}>Sign in</span>}
    </button>
  );
}

export function CartLink() {
  const { count, isSignedIn } = useCart();
  const router = useRouter();
  function handleClick() {
    if (!isSignedIn) {
      router.push("/login?next=/cart");
      return;
    }
    router.push("/cart");
  }
  return (
    <button type="button" className="cart-link" onClick={handleClick} aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}>
      <ShoppingCart size={19} aria-hidden="true" />
      <span className="cart-link__label">Cart</span>
      <span className="cart-count">{count}</span>
    </button>
  );
}