"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Edit2, ExternalLink, LoaderCircle, Trash2, X } from "lucide-react";
import type { Listing } from "@/lib/marketplace/types";
import { normalizeWhatsappNumber } from "@/lib/marketplace/contact";

export function AdminListingReview({ listings }: { listings: Listing[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  async function moderate(id: string, action: "approve" | "reject") {
    setBusyId(id);
    setError("");
    try {
      const response = await fetch(`/api/admin/listings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Review could not be saved.");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Review could not be saved.");
    } finally {
      setBusyId("");
    }
  }

  async function removeListing(id: string) {
    if (!window.confirm("Delete this listing? This cannot be undone.")) return;
    setBusyId(id);
    setError("");
    try {
      const response = await fetch(`/api/admin/listings/${id}`, { method: "DELETE" });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not delete listing.");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete listing.");
    } finally {
      setBusyId("");
    }
  }

  return <section className="admin-panel admin-review">
    <div className="admin-panel__heading"><div><p className="admin-kicker">Moderation</p><h2>Pending approvals <span>{listings.length}</span></h2></div><a href="#pending-listings">Review queue <ExternalLink size={14} /></a></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    {listings.length === 0 ? <p className="admin-empty">No listings are waiting for approval.</p> : <div className="review-list" id="pending-listings">
      {listings.map((listing) => <article className="review-item" key={listing.id}>
        <div className="review-item__image"><Image src={listing.image} alt={listing.imageAlt} fill sizes="72px" /></div>
        <div className="review-item__copy"><h3>{listing.title}</h3><p>{listing.sellerName} · {listing.sellerType} · UGX {listing.priceUGX?.toLocaleString("en-UG")}</p><small>{listing.summary}</small></div>
        <div className="review-item__actions">
          <Link href={`/admin/listings/${listing.id}/edit`} className="review-edit-link"><Edit2 size={14} aria-hidden="true" /> Edit</Link>
          <a href={`https://wa.me/${normalizeWhatsappNumber(listing.sellerPhone || "+256759258767")}`} target="_blank" rel="noreferrer">Contact seller</a>
          <button type="button" className="review-approve" disabled={!!busyId} onClick={() => moderate(listing.id, "approve")} aria-label={`Approve ${listing.title}`}>{busyId === listing.id ? <LoaderCircle size={16} className="spin" /> : <Check size={16} />} Approve</button>
          <button type="button" className="review-reject" disabled={!!busyId} onClick={() => moderate(listing.id, "reject")} aria-label={`Reject ${listing.title}`}><X size={16} /> Reject</button>
          <button type="button" className="review-delete" disabled={!!busyId} onClick={() => removeListing(listing.id)} aria-label={`Delete ${listing.title}`}><Trash2 size={16} /> Delete</button>
        </div>
      </article>)}
    </div>}
  </section>;
}
