import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AddToCartButton } from "@/components/marketplace/cart-actions";
import type { Listing } from "@/lib/marketplace/types";

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <article className="listing-card group">
      <Link
        href={`/products/${listing.id}`}
        className="listing-card__image-link"
        aria-label={`View ${listing.title}`}
      >
        <Image
          src={listing.image}
          alt={listing.imageAlt}
          fill
          sizes="(max-width: 640px) 75vw, (max-width: 1024px) 42vw, 23vw"
          className="listing-card__image"
        />
        <span className="listing-card__badge">{listing.originLabel || "New"}</span>
      </Link>
      <div className="listing-card__body">
        <div>
          <h3 className="listing-card__title">
            <Link href={`/products/${listing.id}`}>{listing.title}</Link>
          </h3>
          <p className="listing-card__summary">{listing.summary}</p>
        </div>
        <div className="listing-card__bottom">
          <p className="listing-card__price">
            {listing.priceUGX === null
              ? "Price on request"
              : `UGX ${listing.priceUGX.toLocaleString("en-UG")}`}
          </p>
          <Link
            href={`/products/${listing.id}`}
            className="listing-card__arrow"
            aria-label={`View details for ${listing.title}`}
          >
            <ArrowUpRight aria-hidden="true" size={18} />
          </Link>
        </div>
        <AddToCartButton listing={listing} compact />
      </div>
    </article>
  );
}
