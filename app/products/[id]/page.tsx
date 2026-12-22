import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { getApprovedListing } from "@/lib/marketplace/database";
import { categoryLabels } from "@/lib/marketplace/types";
import { AddToCartButton } from "@/components/marketplace/cart-actions";
import { normalizeWhatsappNumber } from "@/lib/marketplace/contact";

type PageProps = {
  params: Promise<{ id: string }>;
};

export const instant = false;

export default async function ProductPage({ params }: PageProps) {
  const { id } = await params;
  const listing = await getApprovedListing(id);
  if (!listing) notFound();
  const sellerPhone = listing.sellerPhone || "+256759258767";
  const whatsappNumber = normalizeWhatsappNumber(sellerPhone);
  const sellerLabel = listing.sellerName || "EMAS marketplace seller";

  return (
    <main className="page-shell product-page">
      <Link href={`/listings/${listing.category}`} className="back-link">
        <ArrowLeft aria-hidden="true" size={16} /> Back to {categoryLabels[listing.category]}
      </Link>
      <div className="product-detail">
        <div className="product-detail__image">
          <Image src={listing.image} alt={listing.imageAlt} fill priority sizes="(max-width: 800px) 100vw, 58vw" />
        </div>
        <div className="product-detail__copy">
          <p className="eyebrow">{categoryLabels[listing.category]}</p>
          <h1>{listing.title}</h1>
          <p className="product-detail__price">
            {listing.priceUGX === null ? "Contact seller for price" : `UGX ${listing.priceUGX.toLocaleString("en-UG")}`}
          </p>
          <p>{listing.summary}</p>
          <div className="product-facts">
            {listing.originLabel && <p><b>Origin / label</b><span>{listing.originLabel}</span></p>}
            <p><b>Seller</b><span>{sellerLabel} · {listing.sellerType || "owner"}</span></p>
            <p><b>Price</b><span>{listing.negotiable ? "Negotiable" : "Asking price"}</span></p>
            <p><b>Previous damages</b><span>{listing.damages || "None disclosed"}</span></p>
          </div>
          <div className="product-actions">
            <AddToCartButton listing={listing} />
            <a className="button button--whatsapp" href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hello ${sellerLabel}, I am interested in your ${listing.title} listing on EMAS.`)}`} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Talk to seller on WhatsApp</a>
            <a className="button button--outline" href={`tel:${sellerPhone}`}><Phone size={16} /> Call {sellerPhone}</a>
          </div>
          <div className="notice-box"><ShieldCheck size={18} /><span>Contact the seller directly to inspect the item, confirm its condition and arrange payment. Never send money before verifying the seller and product.</span></div>
        </div>
      </div>
    </main>
  );
}
