import "server-only";

import connectMONGODB from "@/lib/mongodb.js";
import { ListingModel } from "@/models/Listing";
import type { Listing, ListingCategory } from "@/lib/marketplace/types";

function mapDocument(document: Record<string, unknown> & { _id: { toString(): string } }): Listing {
  const images = Array.isArray(document.images) ? document.images as Array<{ url: string; alt?: string }> : [];
  const firstImage = images[0];
  return {
    id: document._id.toString(),
    title: String(document.title ?? ""),
    category: document.category as ListingCategory,
    image: firstImage?.url ?? "/EMAS BADGE.png",
    imageAlt: firstImage?.alt || String(document.title ?? "Marketplace listing"),
    summary: String(document.caption ?? document.summary ?? document.description ?? ""),
    priceUGX: typeof document.priceUGX === "number" ? document.priceUGX : null,
    originLabel: String(document.originLabel ?? "") || undefined,
    sellerName: String(document.sellerName ?? "EMAS seller"),
    sellerPhone: String(document.sellerPhone ?? ""),
    sellerType: document.sellerType === "broker" ? "broker" : "owner",
    negotiable: Boolean(document.negotiable),
    damages: String(document.damages ?? "None disclosed"),
  };
}

export async function getPendingListings(): Promise<Listing[]> {
  try {
    await connectMONGODB();
    const documents = await ListingModel.find({ status: "pending" }).sort({ createdAt: -1 }).limit(12).lean().exec();
    return documents.map((document) => mapDocument(document as unknown as Record<string, unknown> & { _id: { toString(): string } }));
  } catch {
    return [];
  }
}

export async function getApprovedListings(category?: ListingCategory): Promise<Listing[]> {
  try {
    await connectMONGODB();
    const query = category ? { status: "active", category } : { status: "active" };
    const documents = await ListingModel.find(query).sort({ createdAt: -1 }).lean().exec();
    return documents.map((document) => mapDocument(document as unknown as Record<string, unknown> & { _id: { toString(): string } }));
  } catch {
    return [];
  }
}

export async function getApprovedListing(id: string): Promise<Listing | undefined> {
  try {
    await connectMONGODB();
    if (!/^[a-f\d]{24}$/i.test(id)) return undefined;
    const document = await ListingModel.findOne({ _id: id, status: "active" }).lean().exec();
    return document ? mapDocument(document as unknown as Record<string, unknown> & { _id: { toString(): string } }) : undefined;
  } catch {
    return undefined;
  }
}

export async function getAllListings(): Promise<Listing[]> {
  try {
    await connectMONGODB();
    const documents = await ListingModel.find({}).sort({ createdAt: -1 }).lean().exec();
    return documents.map((document) => mapDocument(document as unknown as Record<string, unknown> & { _id: { toString(): string } }));
  } catch {
    return [];
  }
}

export async function getListingById(id: string): Promise<Listing | undefined> {
  try {
    await connectMONGODB();
    if (!/^[a-f\d]{24}$/i.test(id)) return undefined;
    const document = await ListingModel.findById(id).lean().exec();
    return document ? mapDocument(document as unknown as Record<string, unknown> & { _id: { toString(): string } }) : undefined;
  } catch {
    return undefined;
  }
}
