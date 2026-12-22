export const listingCategories = [
  "cars",
  "motorcycles",
  "bicycles",
  "tuktuks",
  "spareparts",
] as const;

export type ListingCategory = (typeof listingCategories)[number];

export type Listing = {
  id: string;
  title: string;
  category: ListingCategory;
  image: string;
  imageAlt: string;
  summary: string;
  priceUGX: number | null;
  originLabel?: string;
  sellerName?: string;
  sellerPhone?: string;
  sellerType?: "owner" | "broker";
  negotiable?: boolean;
  damages?: string;
  status?: string;
};

export const categoryLabels: Record<ListingCategory, string> = {
  cars: "Cars",
  motorcycles: "Motorcycles",
  bicycles: "Bicycles",
  tuktuks: "Tuk-tuks",
  spareparts: "Spare parts",
};
