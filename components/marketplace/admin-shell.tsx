"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  Boxes,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Menu,
  MessageCircle,
  PlusCircle,
  Rocket,
  ShoppingBag,
  Sparkles,
  Users,
  X,
} from "lucide-react";

type AdminShellProps = {
  totalCount: number;
  ordersCount?: number;
  userName: string;
  firstName: string;
  children: ReactNode;
};

export function AdminShell({
  totalCount,
  ordersCount,
  userName,
  firstName,
  children,
}: AdminShellProps) {
  const [navOpen, setNavOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiQuery, setAiQuery] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [listingCount, setListingCount] = useState(totalCount);
  const [ordersCountState, setOrdersCount] = useState(ordersCount ?? 0);
  const [sellersCount, setSellersCount] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadCounts = async () => {
      try {
        const response = await fetch("/api/admin/counts", { cache: "no-store" });
        const data = (await response.json()) as { listings?: number; orders?: number; sellers?: number };
        if (response.ok) {
          setListingCount(data.listings ?? totalCount);
          setOrdersCount(data.orders ?? ordersCount ?? 0);
          setSellersCount(data.sellers ?? 0);
        }
      } catch {
        setListingCount(totalCount);
        setOrdersCount(ordersCount ?? 0);
        setSellersCount(0);
      }
    };
    void loadCounts();
  }, [totalCount, ordersCount]);

  useEffect(() => {
    if (!navOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNavOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [navOpen]);

  const closeNav = () => setNavOpen(false);

  const askAi = useCallback(async (q: string) => {
    setAiLoading(true);
    setAiError("");
    setAiAnswer("");
    try {
      const response = await fetch("/api/search-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = (await response.json()) as { answer?: string; error?: string };
      if (!response.ok || !data.answer) throw new Error(data.error || "Could not get an answer.");
      setAiAnswer(data.answer);
      setAiOpen(true);
    } catch (reason) {
      setAiError(reason instanceof Error ? reason.message : "Could not get an answer.");
      setAiOpen(true);
    } finally {
      setAiLoading(false);
    }
  }, []);

  return (
    <main className={`admin-shell${navOpen ? " admin-shell--nav-open" : ""}`}>
      {navOpen && (
        <button
          type="button"
          className="admin-sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={closeNav}
        />
      )}
      <aside
        id="admin-sidebar"
        className={`admin-sidebar${navOpen ? " admin-sidebar--open" : ""}`}
        aria-label="Admin navigation"
      >
        <div className="admin-sidebar__top">
          <Link href="/" className="admin-brand" onClick={closeNav}>
            <Image src="/EMAS BADGE.png" alt="" width={72} height={72} priority />
            <span>
              <b>EMAS</b>
              <small>Admin Centre</small>
            </span>
          </Link>
          <button
            type="button"
            className="admin-sidebar-close"
            aria-label="Close navigation menu"
            onClick={closeNav}
          >
            <X size={20} />
          </button>
        </div>
        <nav aria-label="Admin navigation">
          <a className="admin-nav-link admin-nav-link--active" href="#dashboard" onClick={closeNav}>
            <LayoutDashboard size={20} />
            Dashboard
          </a>
          <Link className="admin-nav-link" href="/admin/listings" onClick={closeNav}>
            <ClipboardList size={20} />
            Manage listings
            <em>{listingCount}</em>
          </Link>
          <Link className="admin-nav-link" href="/admin/add-listing" onClick={closeNav}>
            <PlusCircle size={20} />
            Add listing
          </Link>
          <Link className="admin-nav-link" href="/admin/orders" onClick={closeNav}>
            <ShoppingBag size={20} />
            Orders
            <em>{ordersCountState}</em>
          </Link>
          <Link className="admin-nav-link" href="/admin/sellers" onClick={closeNav}>
            <Users size={20} />
            Sellers
            <em>{sellersCount}</em>
          </Link>
          <Link className="admin-nav-link" href="/admin/categories" onClick={closeNav}>
            <Boxes size={20} />
            Categories
          </Link>
          <a className="admin-nav-link" href="/admin/payments" onClick={closeNav}>
            <CreditCard size={20} />
            Payments
          </a>
          <a className="admin-nav-link" href="/listings" target="_blank" rel="noopener noreferrer" onClick={closeNav}>
            <Rocket size={20} />
            Marketplace preview
          </a>
        </nav>
        <div className="admin-sidebar-promo">
          <span>🚀</span>
          <strong>Grow your business</strong>
          <p>Bring more customers to EMAS online.</p>
          <Link href="/listings" target="_blank" rel="noopener noreferrer" onClick={closeNav}>
            View marketplace →
          </Link>
        </div>
        <small className="admin-sidebar-copy">© 2026 EMAS. All rights reserved.</small>
      </aside>

      <section className="admin-main" id="dashboard">
        <header className="admin-topbar">
          <button
            type="button"
            className="admin-menu-button"
            aria-label="Open navigation menu"
            aria-expanded={navOpen}
            aria-controls="admin-sidebar"
            onClick={() => setNavOpen(true)}
          >
            <Menu size={22} aria-hidden="true" />
          </button>
          <div className="admin-search" role="search">
            <span aria-hidden="true">⌕</span>
            <input
              ref={searchInputRef}
              aria-label="Ask AI about the marketplace"
              placeholder="Ask anything — e.g. “How many orders are paid now?”"
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  const q = aiQuery.trim();
                  if (q) askAi(q);
                }
              }}
            />
            <button
              type="button"
              className="admin-search__ask"
              onClick={() => { const q = aiQuery.trim(); if (q) askAi(q); }}
              disabled={aiLoading}
              aria-label="Ask AI"
            >
              {aiLoading ? <Sparkles size={16} className="spin" /> : <Sparkles size={16} />}
            </button>
          </div>
          <a
            href="https://wa.me/256759258767"
            className="admin-notice"
            aria-label="Contact EMAS on WhatsApp"
          >
            <MessageCircle size={20} />
          </a>
          <div className="admin-user">
            <span>{firstName.slice(0, 2).toUpperCase()}</span>
            <div>
              <b>{userName}</b>
              <small>Administrator</small>
            </div>
          </div>
        </header>

        {aiOpen && (
          <div className="admin-ai-panel" role="dialog" aria-modal="true" aria-label="AI assistant answer">
            <div className="admin-ai-panel__header">
              <div className="admin-ai-panel__title">
                <Sparkles size={18} className="spin" />
                <h3>EMAS assistant</h3>
              </div>
              <button type="button" className="admin-ai-panel__close" onClick={() => setAiOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="admin-ai-panel__body">
              <div className="admin-ai-panel__query">
                <span className="admin-ai-panel__label">You asked</span>
                <p className="admin-ai-panel__query-text">“{aiQuery}”</p>
              </div>
              <div className="admin-ai-panel__answer-wrap">
                <span className="admin-ai-panel__label">Answer</span>
                {aiError ? (
                  <p className="admin-ai-panel__error">{aiError}</p>
                ) : (
                  <p className="admin-ai-panel__answer-text">{aiAnswer}</p>
                )}
              </div>
            </div>
            <div className="admin-ai-panel__footer">
              <button type="button" className="button button--outline" onClick={() => { setAiQuery(""); setAiAnswer(""); setAiError(""); setAiOpen(false); }}>
                New question
              </button>
              <button type="button" className="button button--primary" onClick={() => setAiOpen(false)}>
                Close
              </button>
            </div>
          </div>
        )}

        {children}
      </section>
    </main>
  );
}