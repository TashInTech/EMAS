import { getApprovedListings } from "@/lib/marketplace/database";
import { listingCategories } from "@/lib/marketplace/types";
import { getCurrentSession } from "@/lib/auth/authorization";
import connectMONGODB from "@/lib/mongodb.js";
import { ListingModel } from "@/models/Listing";
import { uploadListingPhoto } from "@/lib/marketplace/r2";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const query = searchParams.get("q")?.trim().toLocaleLowerCase("en-US").slice(0, 100);

  if (category && !listingCategories.includes(category as (typeof listingCategories)[number])) {
    return Response.json({ error: "Invalid listing category" }, { status: 400 });
  }

  let listings = await getApprovedListings(category as (typeof listingCategories)[number] | undefined);
  if (query) {
    listings = listings.filter((listing) =>
      `${listing.title} ${listing.summary}`.toLocaleLowerCase("en-US").includes(query),
    );
  }

  return Response.json({ listings }, {
    headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" },
  });
}

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session) return Response.json({ error: "Sign in to submit a listing." }, { status: 401 });

  const form = await request.formData();
  const title = String(form.get("title") ?? "").trim();
  const caption = String(form.get("caption") ?? "").trim();
  const originLabel = String(form.get("originLabel") ?? "").trim();
  const category = String(form.get("category") ?? "");
  const sellerName = String(form.get("sellerName") ?? "").trim();
  const sellerPhone = String(form.get("sellerPhone") ?? "").trim();
  const sellerType = String(form.get("sellerType") ?? "");
  const damages = String(form.get("damages") ?? "None disclosed").trim();
  const priceUGX = Number(form.get("priceUGX"));
  const negotiable = form.get("negotiable") === "on";
  const description = String(form.get("description") ?? "").trim();
  const photos = form.getAll("photos").filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (!title || title.length > 140 || !caption || caption.length > 240 || !description || description.length > 5000) {
    return Response.json({ error: "Add a title, short caption and description within the stated limits." }, { status: 400 });
  }
  if (originLabel.length > 32) return Response.json({ error: "Keep the origin or badge label within 32 characters." }, { status: 400 });
  if (!listingCategories.includes(category as (typeof listingCategories)[number])) return Response.json({ error: "Choose a valid category." }, { status: 400 });
  if (!sellerName || sellerName.length > 100 || !/^\+?[\d\s()-]{9,18}$/.test(sellerPhone)) return Response.json({ error: "Enter your name and a valid phone number, including country code." }, { status: 400 });
  if (sellerType !== "owner" && sellerType !== "broker") return Response.json({ error: "Choose owner or broker." }, { status: 400 });
  if (!Number.isSafeInteger(priceUGX) || priceUGX <= 0) return Response.json({ error: "Enter an asking price in UGX." }, { status: 400 });
  if (photos.length < 1 || photos.length > 8) return Response.json({ error: "Upload between 1 and 8 product photos." }, { status: 400 });

  try {
    const images = await Promise.all(photos.map(async (photo) => {
      const uploaded = await uploadListingPhoto(photo);
      return { url: uploaded.url, alt: `${title} product photo` };
    }));
    await connectMONGODB();
    const user = session.user as typeof session.user & { id: string; role?: string };
    const isAdmin = user.role === "admin";
    const publishImmediately = isAdmin && form.get("publishNow") === "on";
    const status = publishImmediately ? "active" : "pending";
    const listing = await ListingModel.create({
      title, description, caption, originLabel, category, priceUGX, negotiable, damages: damages || "None disclosed",
      sellerName, sellerPhone, sellerType, images, sellerId: user.id, status,
    });
    return Response.json({
      id: listing.id,
      status,
      message: publishImmediately
        ? "Listing uploaded to Cloudflare R2 and published live to EMAS."
        : "Your listing has been sent for EMAS approval.",
    }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Listing submission failed.";
    return Response.json({ error: message }, { status: 503 });
  }
}
