import { getCurrentSession } from "@/lib/auth/authorization";
import { uploadListingPhoto } from "@/lib/marketplace/r2";
import { listingCategories } from "@/lib/marketplace/types";
import connectMONGODB from "@/lib/mongodb.js";
import { ListingModel } from "@/models/Listing";

const ALLOWED_STATUSES = ["active", "pending", "draft", "rejected", "archived"] as const;
type ListingStatus = (typeof ALLOWED_STATUSES)[number];

async function requireAdminApi() {
  const session = await getCurrentSession();
  const role = session ? (session.user as typeof session.user & { role?: string }).role : undefined;
  if (!session || role !== "admin") return null;
  return session;
}

export async function GET(request: Request) {
  if (!(await requireAdminApi())) {
    return Response.json({ error: "Admin access required." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const statusParam = searchParams.get("status")?.trim();
  const query: Record<string, unknown> = {};
  if (statusParam && statusParam !== "all") {
    if (!ALLOWED_STATUSES.includes(statusParam as ListingStatus)) {
      return Response.json({ error: "Invalid status filter." }, { status: 400 });
    }
    query.status = statusParam;
  }

  await connectMONGODB();
  const documents = await ListingModel.find(query)
    .sort({ createdAt: -1 })
    .limit(500)
    .lean()
    .exec();

  const listings = documents.map((doc) => {
    const raw = doc as unknown as Record<string, unknown> & {
      _id: { toString(): string };
      createdAt?: Date;
      updatedAt?: Date;
      images?: Array<{ url: string; alt?: string }>;
    };
    return {
      id: raw._id.toString(),
      title: String(raw.title ?? ""),
      caption: String(raw.caption ?? ""),
      description: String(raw.description ?? ""),
      originLabel: String(raw.originLabel ?? ""),
      category: String(raw.category ?? "cars"),
      priceUGX: typeof raw.priceUGX === "number" ? raw.priceUGX : null,
      negotiable: Boolean(raw.negotiable),
      damages: String(raw.damages ?? "None disclosed"),
      sellerName: String(raw.sellerName ?? ""),
      sellerPhone: String(raw.sellerPhone ?? ""),
      sellerType: raw.sellerType === "broker" ? "broker" : "owner",
      status: String(raw.status ?? "pending"),
      images: Array.isArray(raw.images)
        ? raw.images.map((img) => ({ url: img.url, alt: img.alt ?? "" }))
        : [],
      createdAt: raw.createdAt ? new Date(raw.createdAt).toISOString() : null,
      updatedAt: raw.updatedAt ? new Date(raw.updatedAt).toISOString() : null,
    };
  });

  return Response.json({ listings }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const session = await requireAdminApi();
  if (!session) {
    return Response.json({ error: "Admin access required." }, { status: 403 });
  }

  const form = await request.formData();
  const title = String(form.get("title") ?? "").trim();
  const caption = String(form.get("caption") ?? "").trim();
  const description = String(form.get("description") ?? "").trim();
  const originLabel = String(form.get("originLabel") ?? "").trim();
  const category = String(form.get("category") ?? "");
  const sellerName = String(form.get("sellerName") ?? "").trim();
  const sellerPhone = String(form.get("sellerPhone") ?? "").trim();
  const sellerType = String(form.get("sellerType") ?? "owner");
  const damages = String(form.get("damages") ?? "None disclosed").trim();
  const statusRaw = String(form.get("status") ?? "active");
  const priceUGX = Number(form.get("priceUGX"));
  const negotiable = form.get("negotiable") === "on" || form.get("negotiable") === "true";
  const photos = form
    .getAll("photos")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);
  const imageUrlFallback = String(form.get("imageUrl") ?? "").trim();

  if (!title || title.length > 140 || !caption || caption.length > 240 || !description || description.length > 5000) {
    return Response.json({ error: "Add a title, caption and description within the stated limits." }, { status: 400 });
  }
  if (originLabel.length > 32) {
    return Response.json({ error: "Keep the origin/badge label within 32 characters." }, { status: 400 });
  }
  if (!listingCategories.includes(category as (typeof listingCategories)[number])) {
    return Response.json({ error: "Choose a valid category." }, { status: 400 });
  }
  if (!ALLOWED_STATUSES.includes(statusRaw as ListingStatus)) {
    return Response.json({ error: "Choose a valid status." }, { status: 400 });
  }
  if (!sellerName || sellerName.length > 100 || !/^\+?[\d\s()-]{9,20}$/.test(sellerPhone)) {
    return Response.json({ error: "Enter a seller name and valid phone number." }, { status: 400 });
  }
  if (sellerType !== "owner" && sellerType !== "broker") {
    return Response.json({ error: "Choose owner or broker." }, { status: 400 });
  }
  if (!Number.isSafeInteger(priceUGX) || priceUGX <= 0) {
    return Response.json({ error: "Enter a positive asking price in UGX." }, { status: 400 });
  }
  if (photos.length > 8) {
    return Response.json({ error: "Upload at most 8 photos at a time." }, { status: 400 });
  }
  if (photos.length === 0 && !imageUrlFallback) {
    return Response.json({ error: "Upload at least 1 photo (or provide an image URL or /listingImages/ path)." }, { status: 400 });
  }
  if (photos.length === 0 && imageUrlFallback) {
    const isLocalListingImage = imageUrlFallback.startsWith("/listingImages/");
    if (!isLocalListingImage) {
      try {
        const parsed = new URL(imageUrlFallback);
        if (parsed.protocol !== "https:") throw new Error("Only HTTPS URLs are allowed.");
      } catch {
        return Response.json({ error: "Image URL must be a valid https:// URL or a /listingImages/ path." }, { status: 400 });
      }
    }
  }

  try {
    const images =
      photos.length > 0
        ? await Promise.all(
            photos.map(async (photo) => {
              const uploaded = await uploadListingPhoto(photo);
              return { url: uploaded.url, alt: `${title} product photo` };
            }),
          )
        : [{ url: imageUrlFallback, alt: `${title} product photo` }];

    await connectMONGODB();
    const userId = (session.user as typeof session.user & { id: string }).id;
    const created = await ListingModel.create({
      title,
      caption,
      description,
      originLabel,
      category,
      priceUGX,
      negotiable,
      damages: damages || "None disclosed",
      sellerName,
      sellerPhone,
      sellerType,
      images,
      sellerId: userId,
      status: statusRaw,
    });

    return Response.json(
      { id: created.id, status: created.status, message: "Listing created." },
      { status: 201 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create listing.";
    return Response.json({ error: message }, { status: 503 });
  }
}
