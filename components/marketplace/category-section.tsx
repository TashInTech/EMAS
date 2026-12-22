import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ListingCard } from "@/components/marketplace/listing-card";
import type { Listing, ListingCategory } from "@/lib/marketplace/types";

export function CategorySection({
  category,
  title,
  listings,
}: {
  category: ListingCategory;
  title: string;
  listings: Listing[];
}) {
  return (
    <section className="category-section" aria-labelledby={`category-${category}`}>
      <div className="section-heading">
        <div>
          <p className="eyebrow">Explore the marketplace</p>
          <h2 id={`category-${category}`}>{title}</h2>
        </div>
        <Link className="text-link" href={`/listings/${category}`}>
          View all {title.toLowerCase()}
          <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </div>
      {listings.length > 0 ? (
        <div className="listing-grid">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : (
        <p className="loading-state">No {title.toLowerCase()} listed yet. Check back soon or list yours.</p>
      )}
    </section>
  );
}
