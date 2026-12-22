import Link from "next/link";
import { SearchX } from "lucide-react";
import { ListingCard } from "@/components/marketplace/listing-card";
import { getApprovedListings } from "@/lib/marketplace/database";
import { categoryLabels, listingCategories } from "@/lib/marketplace/types";

export const instant = false;

type PageProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function ListingsPage({ searchParams }: PageProps) {
  const { q = "" } = await searchParams;
  const query = q.trim().slice(0, 100).toLocaleLowerCase("en-US");
  const listings = await getApprovedListings();
  const results = query
    ? listings.filter((listing) => `${listing.title} ${listing.summary}`.toLocaleLowerCase("en-US").includes(query))
    : listings;

  return (
    <main className="page-shell">
      <div className="page-heading listings-page-heading">
        <p className="eyebrow">Marketplace</p>
        <h1>{query ? `Results for “${q.trim()}”` : "Browse all listings"}</h1>
        <p>Explore vehicles and parts across the EMAS marketplace.</p>
      </div>
      <nav className="category-pills" aria-label="Filter by category">
        <Link href="/listings">All listings</Link>
        {listingCategories.map((category) => (
          <Link href={`/listings/${category}`} key={category}>{categoryLabels[category]}</Link>
        ))}
      </nav>
      {results.length ? (
        <div className="listing-grid listing-grid--page">
          {results.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
        </div>
      ) : (
        <div className="empty-state">
          <SearchX aria-hidden="true" size={32} />
          <h2>No matches yet</h2>
          <p>Try a different search term or browse one of the categories above.</p>
        </div>
      )}
    </main>
  );
}
