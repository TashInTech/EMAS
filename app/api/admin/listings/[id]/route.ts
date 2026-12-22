import { getCurrentSession } from "@/lib/auth/authorization";
import { deleteListingPhoto, uploadListingPhoto } from "@/lib/marketplace/r2";
import { listingCategories } from "@/lib/marketplace/types";
import connectMONGODB from "@/lib/mongodb.js";
import { ListingModel } from "@/models/Listing";

const ALLOWED_STATUSES = ["active", "pending", "draft", "rejected", "archived"] as const;
type ListingStatus = (typeof ALLOWED_STATUSES)[number];

async function isAdmin() {
  const session = await getCurrentSession();
  const role = session ? (session.user as { role?: string }).role : undefined;
  return Boolean(session && role === "admin");
}

export async function PATCH(request: Request, context: RouteContext<"/api/admin/listings/[id]">) {
  if (!(await isAdmin())) {
    return Response.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await context.params;
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return Response.json({ error: "Invalid listing id." }, { status: 400 });
  }

  const contentType = request.headers.get("content-type") || "";
  await connectMONGODB();

  if (contentType.includes("multipart/form-data")) {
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
    const keepExisting = form.get("keepExistingImages") !== "false";

    if (!title || title.length > 140 || !caption || caption.length > 240 || !description || description.length > 5000) {
      return Response.json({ error: "Title, caption and description are required within their limits." }, { status: 400 });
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
      return Response.json({ error: "Enter a valid seller name and phone number." }, { status: 400 });
    }
    if (sellerType !== "owner" && sellerType !== "broker") {
      return Response.json({ error: "Choose owner or broker." }, { status: 400 });
    }
    if (!Number.isSafeInteger(priceUGX) || priceUGX <= 0) {
      return Response.json({ error: "Enter a positive asking price in UGX." }, { status: 400 });
    }
    if (photos.length > 8) {
      return Response.json({ error: "Upload at most 8 new photos at once." }, { status: 400 });
    }

    const existing = await ListingModel.findById(id).exec();
    if (!existing) return Response.json({ error: "Listing not found." }, { status: 404 });

    let images = existing.images ?? [];
    if (photos.length > 0) {
      try {
        const uploaded = await Promise.all(
          photos.map(async (photo) => {
            const result = await uploadListingPhoto(photo);
            return { url: result.url, alt: `${title} product photo` };
          }),
        );
        images = keepExisting ? [...images, ...uploaded].slice(0, 12) : uploaded;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Photo upload failed.";
        return Response.json({ error: message }, { status: 503 });
      }
    }

    existing.set({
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
      status: statusRaw,
      images,
    });
    await existing.save();

    return Response.json({ id: existing.id, status: existing.status, message: "Listing updated." });
  }

  const body = (await request.json()) as {
    action?: string;
    status?: string;
    title?: string;
    caption?: string;
    description?: string;
    originLabel?: string;
    category?: string;
    priceUGX?: number;
    negotiable?: boolean;
    damages?: string;
    sellerName?: string;
    sellerPhone?: string;
    sellerType?: string;
  };

  if (body.action === "approve" || body.action === "reject") {
    const listing = await ListingModel.findOneAndUpdate(
      { _id: id, status: "pending" },
      { $set: { status: body.action === "approve" ? "active" : "rejected" } },
      { new: true },
    );
    if (!listing) return Response.json({ error: "Pending listing not found." }, { status: 404 });
    return Response.json({ status: listing.status });
  }

  const updates: Record<string, unknown> = {};
  if (body.status !== undefined) {
    if (!ALLOWED_STATUSES.includes(body.status as ListingStatus)) {
      return Response.json({ error: "Choose a valid status." }, { status: 400 });
    }
    updates.status = body.status;
  }
  if (body.title !== undefined) updates.title = String(body.title).trim().slice(0, 140);
  if (body.caption !== undefined) updates.caption = String(body.caption).trim().slice(0, 240);
  if (body.description !== undefined) updates.description = String(body.description).trim().slice(0, 5000);
  if (body.originLabel !== undefined) updates.originLabel = String(body.originLabel).trim().slice(0, 32);
  if (body.category !== undefined) {
    if (!listingCategories.includes(body.category as (typeof listingCategories)[number])) {
      return Response.json({ error: "Choose a valid category." }, { status: 400 });
    }
    updates.category = body.category;
  }
  if (body.priceUGX !== undefined) {
    const price = Number(body.priceUGX);
    if (!Number.isSafeInteger(price) || price <= 0) {
      return Response.json({ error: "Enter a positive asking price in UGX." }, { status: 400 });
    }
    updates.priceUGX = price;
  }
  if (body.negotiable !== undefined) updates.negotiable = Boolean(body.negotiable);
  if (body.damages !== undefined) updates.damages = String(body.damages).trim().slice(0, 2000) || "None disclosed";
  if (body.sellerName !== undefined) updates.sellerName = String(body.sellerName).trim().slice(0, 100);
  if (body.sellerPhone !== undefined) {
    const phone = String(body.sellerPhone).trim();
    if (!/^\+?[\d\s()-]{9,20}$/.test(phone)) {
      return Response.json({ error: "Enter a valid phone number." }, { status: 400 });
    }
    updates.sellerPhone = phone;
  }
  if (body.sellerType !== undefined) {
    if (body.sellerType !== "owner" && body.sellerType !== "broker") {
      return Response.json({ error: "Choose owner or broker." }, { status: 400 });
    }
    updates.sellerType = body.sellerType;
  }

  if (Object.keys(updates).length === 0) {
    return Response.json({ error: "No valid fields to update." }, { status: 400 });
  }

  const updated = await ListingModel.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean().exec();
  if (!updated) return Response.json({ error: "Listing not found." }, { status: 404 });
  return Response.json({ status: updated.status, message: "Listing updated." });
}

export async function DELETE(_request: Request, context: RouteContext<"/api/admin/listings/[id]">) {
  if (!(await isAdmin())) {
    return Response.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await context.params;
  if (!/^[a-f\d]{24}$/i.test(id)) {
    return Response.json({ error: "Invalid listing id." }, { status: 400 });
  }

  await connectMONGODB();
  const deleted = await ListingModel.findByIdAndDelete(id).lean().exec();
  if (!deleted) return Response.json({ error: "Listing not found." }, { status: 404 });

  const images = Array.isArray(deleted.images) ? (deleted.images as Array<{ url?: string }>) : [];
  await Promise.all(images.map((img) => (img.url ? deleteListingPhoto(img.url) : Promise.resolve())));

  return Response.json({ deleted: true, id });
}
