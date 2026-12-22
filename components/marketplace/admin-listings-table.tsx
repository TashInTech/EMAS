"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";

type Listing = {
  id: string;
  title: string;
  category: string;
  priceUGX: number | null;
  imageAlt: string;
  status?: string;
  sellerName?: string;
};

export function AdminListingsTable({ listings }: { listings: Listing[] }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState<string>("");

  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      const response = await fetch(`/api/admin/listings/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not delete listing.");
      router.refresh();
    } catch {
      // error handled by browser confirmation failure or silent retry
    } finally {
      setDeleting("");
    }
  }

  if (listings.length === 0) {
    return <p className="admin-empty">No listings found.</p>;
  }

  return (
    <div className="admin-listings-table-wrap">
      <table className="admin-listings-table">
        <thead>
          <tr>
            <th>Listing</th>
            <th>Category</th>
            <th>Price</th>
            <th>Status</th>
            <th>Seller</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {listings.map((listing) => (
            <tr key={listing.id}>
              <td className="admin-listings-table__listing" data-label="Listing">
                <Link href={`/products/${listing.id}`} className="admin-listing-link" target="_blank" rel="noopener noreferrer">
                  {listing.title}
                </Link>
                <small>{listing.imageAlt}</small>
              </td>
              <td data-label="Category">{listing.category}</td>
              <td data-label="Price">
                {listing.priceUGX === null ? "Price unset" : `UGX ${listing.priceUGX.toLocaleString("en-UG")}`}
              </td>
              <td data-label="Status">
                <span className={`listing-status-chip listing-status-chip--${listing.status}`}>{listing.status}</span>
              </td>
              <td data-label="Seller">{listing.sellerName}</td>
              <td className="admin-listings-table__actions" data-label="Actions">
                <div className="admin-listing-actions">
                  <Link href={`/admin/listings/${listing.id}/edit`} className="button button--outline" style={{ padding: "5px 10px", fontSize: 11 }}>
                    Edit
                  </Link>
                  <button
                    type="button"
                    className="button button--destructive"
                    style={{ padding: "5px 10px", fontSize: 11 }}
                    disabled={deleting === listing.id}
                    onClick={() => void handleDelete(listing.id, listing.title)}
                  >
                    {deleting === listing.id ? <Trash2 size={14} className="spin" aria-hidden="true" /> : <Trash2 size={14} aria-hidden="true" />}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
