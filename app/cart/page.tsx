"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth/auth-client";
import { CheckoutCart } from "@/components/marketplace/checkout-cart";

export default function CartPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !session) router.replace("/login?next=/cart");
  }, [isPending, session, router]);

  if (isPending || !session) {
    return <main className="page-shell cart-page"><div className="cart-empty-card"><h2>Loading your cart…</h2><p>One moment while we fetch your items from our servers.</p></div></main>;
  }

  return <main className="page-shell cart-page">
    <div className="cart-page__hero">
      <p className="eyebrow">A better way to buy</p>
      <h1>Your order, all in one place.</h1>
      <p>Review your items, adjust quantities and choose how you want to pay.</p>
    </div>
    <CheckoutCart />
  </main>;
}