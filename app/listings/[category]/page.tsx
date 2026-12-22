import { notFound } from "next/navigation";
import { ListingCard } from "@/components/marketplace/listing-card";
import { getApprovedListings } from "@/lib/marketplace/database";
import { categoryLabels, listingCategories } from "@/lib/marketplace/types";

type PageProps = {
  params: Promise<{ category: string }>;
};

export const instant = false;

export default async function CategoryPage({ params }: PageProps) {
  const { category: categoryParam } = await params;
  if (!listingCategories.includes(categoryParam as (typeof listingCategories)[number])) notFound();
  const category = categoryParam as (typeof listingCategories)[number];
  const listings = await getApprovedListings(category);

  return (
    <main className="page-shell">
      <div className="page-heading">
        <p className="eyebrow">Browse category</p>
        <h1>{categoryLabels[category]}</h1>
        <p>Explore {categoryLabels[category].toLowerCase()} available on the EMAS marketplace.</p>
      </div>
      <div className="listing-grid listing-grid--page">
        {listings.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
      </div>
    </main>
  );
}
