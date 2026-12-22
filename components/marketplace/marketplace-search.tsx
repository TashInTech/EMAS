"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, LoaderCircle, MessageCircle, Phone, Search, Sparkles } from "lucide-react";
import { normalizeWhatsappNumber } from "@/lib/marketplace/contact";
import { categoryLabels, type Listing, type ListingCategory } from "@/lib/marketplace/types";

type SearchContact = { name: string; phone: string };
type SearchData = { listings: Listing[]; categories: ListingCategory[]; contacts: SearchContact[] };

export function MarketplaceSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchData>({ listings: [], categories: [], contacts: [] });
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch(`/api/search-assist?q=${encodeURIComponent(query)}`, { signal: controller.signal })
        .then(async (response) => {
          if (!response.ok) throw new Error("Search is temporarily unavailable.");
          setResults(await response.json() as SearchData);
          setOpen(true);
        })
        .catch((reason: unknown) => {
          if (!(reason instanceof Error) || reason.name !== "AbortError") setError("Could not load matching listings.");
        });
    }, 220);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!query.trim()) return;
    setOpen(false);
    router.push(`/listings?q=${encodeURIComponent(query.trim())}`);
  }

  async function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question.trim()) return;
    setBusy(true);
    setError("");
    setAnswer("");
    try {
      const response = await fetch("/api/search-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const result = await response.json() as { answer?: string; error?: string };
      if (!response.ok) throw new Error(result.error || "Could not get a reply.");
      setAnswer(result.answer || "I couldn't find an answer in the current listings.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not get a reply.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="market-search-wrap">
    <form action="/listings" className="header-search" role="search" onSubmit={search}>
      <Search aria-hidden="true" size={18} />
      <label className="sr-only" htmlFor="header-search">Search vehicles, parts and sellers</label>
      <input id="header-search" name="q" type="search" value={query} onChange={(event) => { setQuery(event.target.value); setResults({ listings: [], categories: [], contacts: [] }); setError(""); }} onFocus={() => query && setOpen(true)} placeholder="Search vehicles, parts and sellers" autoComplete="off" />
      <button type="submit">Search</button>
    </form>
    {open && query.trim() && <div className="market-search-popover">
        <div className="market-search-popover__top"><strong>Matching listings</strong><button type="button" onClick={() => setAsking((value) => !value)}><Sparkles size={14} /> Ask EMAS</button></div>
        {error && <p className="market-search-error">{error}</p>}
        {!error && results.categories.map((category) => <Link className="market-search-category" href={`/listings/${category}`} key={category}>{categoryLabels[category]}<ArrowRight size={14} /></Link>)}
        {!error && results.listings.map((listing) => <Link className="market-search-result" href={`/products/${listing.id}`} key={listing.id} onClick={() => setOpen(false)}>
          <span><b>{listing.title}</b><small>{categoryLabels[listing.category]} · {listing.priceUGX === null ? "Contact for price" : `UGX ${listing.priceUGX.toLocaleString("en-UG")}`}</small>{listing.sellerName && <small>{listing.sellerName}{listing.sellerPhone ? ` · ${listing.sellerPhone}` : ""}</small>}</span><ArrowRight size={15} />
        </Link>)}
        {!error && results.contacts.length > 0 && <div className="market-search-contacts"><strong>Contacts</strong><div>{results.contacts.map((contact) => <div className="market-search-contact" key={contact.phone}><span><b>{contact.name}</b><small>{contact.phone}</small></span><div><a href={`tel:${contact.phone}`}><Phone size={12} /> Call</a><a href={`https://wa.me/${normalizeWhatsappNumber(contact.phone)}`} target="_blank" rel="noreferrer"><MessageCircle size={12} /> WhatsApp</a></div></div>)}</div></div>}
        {!error && results.listings.length === 0 && results.categories.length === 0 && results.contacts.length === 0 && <p className="market-search-empty">No matching listing yet. You can ask a question or try another search.</p>}
        {asking && <div className="market-search-ask"><div><MessageCircle size={15} /><strong>Ask a marketplace question</strong></div><form onSubmit={ask}><input value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={600} placeholder="e.g. Which cars are under UGX 50m?" aria-label="Your question" /><button type="submit" disabled={busy}>{busy ? <LoaderCircle className="spin" size={16} /> : "Ask"}</button></form>{answer && <p role="status">{answer}</p>}{error && <p className="market-search-error" role="alert">{error}</p>}</div>}
        <button className="market-search-dismiss" type="button" onClick={() => setOpen(false)}>Close</button>
      </div>}
    {open && <button className="market-search-backdrop" aria-label="Close search suggestions" type="button" onClick={() => setOpen(false)} />}
  </div>;
}
