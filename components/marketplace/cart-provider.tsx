"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useSession } from "@/lib/auth/auth-client";
import type { Listing } from "@/lib/marketplace/types";

type CartLine = { listing: Listing; quantity: number };
type CartApiItem = { listingId: string; quantity: number; listing: Listing };

type CartContextValue = {
  lines: CartLine[];
  count: number;
  loading: boolean;
  add: (listing: Listing) => Promise<void>;
  setQuantity: (id: string, quantity: number) => Promise<void>;
  remove: (id: string) => Promise<void>;
  clear: () => Promise<void>;
  isSignedIn: boolean;
  sessionPending: boolean;
  error: string;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending: sessionPending } = useSession();
  const isSignedIn = !!session;
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef<Map<string, Promise<unknown>>>(new Map());

  const applyCart = useCallback((items: CartApiItem[]) => {
    setLines(items.map((item) => ({ listing: item.listing, quantity: item.quantity })));
  }, []);

  const refresh = useCallback(async () => {
    await Promise.resolve();
    if (sessionPending) return;
    if (!isSignedIn) {
      setLines([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/cart", { cache: "no-store" });
      if (response.status === 401) {
        setLines([]);
        return;
      }
      if (!response.ok) throw new Error("Could not load your cart.");
      applyCart((await response.json() as { items: CartApiItem[] }).items);
      setError("");
    } catch {
      setError("Could not load your cart from our servers. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [applyCart, isSignedIn, sessionPending]);

  useEffect(() => {
    if (sessionPending) return;
    void (async () => {
      await Promise.resolve();
      await refresh();
    })();
  }, [refresh, sessionPending]);

  const add = useCallback(async (listing: Listing) => {
    if (!isSignedIn) return;
    const pending = inFlight.current.get(`add:${listing.id}`);
    if (pending) {
      await pending;
      return;
    }
    const request = (async () => {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: listing.id }),
        cache: "no-store",
      });
      const payload = (await response.json().catch(() => null)) as { items?: CartApiItem[]; error?: string } | null;
      if (!response.ok) throw new Error(payload?.error || "Could not add this item to your cart.");
      if (payload?.items) applyCart(payload.items);
    })();
    inFlight.current.set(`add:${listing.id}`, request);
    try {
      await request;
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not add this item to your cart.");
    } finally {
      inFlight.current.delete(`add:${listing.id}`);
    }
  }, [applyCart, isSignedIn]);

  const setQuantity = useCallback(async (id: string, quantity: number) => {
    if (!isSignedIn) return;
    if (quantity < 1 || quantity > 99) return;
    const response = await fetch(`/api/cart/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
      cache: "no-store",
    });
    const payload = (await response.json().catch(() => null)) as { items?: CartApiItem[]; error?: string } | null;
    if (!response.ok) {
      setError(payload?.error || "Could not update quantity.");
      return;
    }
    if (payload?.items) applyCart(payload.items);
  }, [applyCart, isSignedIn]);

  const remove = useCallback(async (id: string) => {
    if (!isSignedIn) return;
    const response = await fetch(`/api/cart/${id}`, { method: "DELETE", cache: "no-store" });
    const payload = (await response.json().catch(() => null)) as { items?: CartApiItem[]; error?: string } | null;
    if (!response.ok) {
      setError(payload?.error || "Could not remove this item.");
      return;
    }
    if (payload?.items) applyCart(payload.items);
  }, [applyCart, isSignedIn]);

  const clear = useCallback(async () => {
    if (!isSignedIn) return;
    const response = await fetch("/api/cart", { method: "DELETE", cache: "no-store" });
    const payload = (await response.json().catch(() => null)) as { items?: CartApiItem[]; error?: string } | null;
    if (!response.ok) {
      setError(payload?.error || "Could not clear your cart.");
      return;
    }
    if (payload?.items) applyCart(payload.items);
  }, [applyCart, isSignedIn]);

  const value = useMemo(
    () => ({ lines, count: lines.reduce((total, line) => total + line.quantity, 0), loading, add, setQuantity, remove, clear, isSignedIn, sessionPending, error }),
    [lines, loading, add, setQuantity, remove, clear, isSignedIn, sessionPending, error],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider");
  return value;
}