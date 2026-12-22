"use client";

import Image from "next/image";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  LoaderCircle,
  PlusCircle,
  ShieldCheck,
} from "lucide-react";
import { categoryLabels, listingCategories } from "@/lib/marketplace/types";

type AdminAddListingFormProps = {
  sellerName: string;
  sellerPhone: string;
};

export function AdminAddListingForm({ sellerName = "EMAS Motors Uganda", sellerPhone = "+256759258767" }: AdminAddListingFormProps) {
  const errorRef = useRef<HTMLParagraphElement>(null);
  const successRef = useRef<HTMLParagraphElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ id: string; status: string; message: string } | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [photoCount, setPhotoCount] = useState(0);
  const [values, setValues] = useState({
    title: "",
    category: "",
    price: "",
    originLabel: "",
    caption: "",
    description: "",
    damages: "",
    sellerName: sellerName.trim(),
    sellerPhone: sellerPhone.trim(),
    sellerType: "owner",
    status: "active",
  });

  const setField = useCallback((name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  const formValid = useMemo(() => {
    const { title, category, price, originLabel, caption, description, sellerName, sellerPhone, sellerType, status } = values;
    const priceNum = Number(price);
    return Boolean(
      title &&
      title.length <= 140 &&
      category &&
      listingCategories.includes(category as (typeof listingCategories)[number]) &&
      Number.isSafeInteger(priceNum) && priceNum > 0 &&
      originLabel.length <= 32 &&
      caption &&
      caption.length <= 240 &&
      description &&
      description.length <= 5000 &&
      sellerName &&
      sellerName.length <= 100 &&
      sellerPhone &&
      /^\+?[\d\s()-]{9,20}$/.test(sellerPhone) &&
      (sellerType === "owner" || sellerType === "broker") &&
      Boolean(status)
    );
  }, [values]);

  const isValidPrice = useMemo(() => {
    const priceNum = Number(values.price);
    return Boolean(values.price) && Number.isSafeInteger(priceNum) && priceNum > 0;
  }, [values.price]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("/api/admin/listings", { method: "POST", body: formData });
      const data = (await response.json()) as { id?: string; status?: string; message?: string; error?: string };
      if (!response.ok || !data.id) throw new Error(data.error || "Could not create listing.");
      setResult({ id: data.id, status: data.status ?? "active", message: data.message || "Listing created." });
      if (successRef.current) successRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Could not create listing.";
      setError(message);
      if (errorRef.current) errorRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="admin-add-form" onSubmit={submit} noValidate>
      <div className="admin-add-form__intro">
        <div><p className="admin-kicker">Catalogue</p><h2>Add a product</h2></div>
        <p>Add a motor, vehicle or spare part directly to EMAS. Choose status to publish now or hold for review.</p>
      </div>

      <div className="admin-add-form__grid">
        <section className="admin-add-form__section">
          <div className="admin-add-form__section-heading"><span>01</span><div><h3>Product details</h3><p>What is being sold and for how much.</p></div></div>
          <div className="admin-add-form__fields">
            <label>Title<input name="title" maxLength={140} required placeholder="e.g. Toyota Hilux Double Cabin 2018" value={values.title} onChange={(e) => setField("title", e.target.value)} /></label>
            <label>Category<select name="category" required value={values.category} onChange={(e) => setField("category", e.target.value)}><option value="" disabled>Select category</option>{listingCategories.map((category) => <option key={category} value={category}>{categoryLabels[category]}</option>)}</select></label>
            <label>Asking price (UGX)<input name="priceUGX" type="number" min="1" step="1000" required placeholder="e.g. 28000000" value={values.price} onChange={(e) => setField("price", e.target.value)} /></label>
            <p className={`price-hint${isValidPrice ? "" : " price-hint--invalid"}`}>{isValidPrice ? "Valid price" : "Price must be a whole number greater than zero"}</p>
            <label>Origin / badge<input name="originLabel" maxLength={32} placeholder="e.g. Japan, New, Popular" value={values.originLabel} onChange={(e) => setField("originLabel", e.target.value)} /></label>
            <label className="admin-add-form__wide">Short caption<input name="caption" maxLength={240} required placeholder="A short summary buyers will see" value={values.caption} onChange={(e) => setField("caption", e.target.value)} /></label>
            <label className="admin-add-form__wide">Full description<textarea name="description" rows={5} maxLength={5000} required placeholder="Year, mileage, specifications, location and other useful details." value={values.description} onChange={(e) => setField("description", e.target.value)} /></label>
            <label className="admin-add-form__wide">Previous damages<textarea name="damages" rows={2} maxLength={2000} placeholder="Describe any previous damage, or leave as None disclosed." value={values.damages} onChange={(e) => setField("damages", e.target.value)} /></label>
            <label className="admin-add-form__checkbox"><input name="negotiable" type="checkbox" /> Price is negotiable</label>
          </div>
        </section>

        <section className="admin-add-form__section">
          <div className="admin-add-form__section-heading"><span>02</span><div><h3>Photos</h3><p>Upload 1–8 photos, or reuse an existing marketplace image.</p></div></div>
          <label className="photo-upload">
            <ImageIcon size={24} aria-hidden="true" />
            <span className="photo-upload__title">Choose product photos</span>
            <span className="photo-upload__hint">1–8 images · up to 8 MB each</span>
            <input name="photos" type="file" accept="image/*" multiple required onChange={(event) => { setPhotoCount(event.currentTarget.files?.length ?? 0); const file = event.currentTarget.files?.[0]; if (file) setPreview(URL.createObjectURL(file)); }} />
            <span className="photo-upload__button">Browse photos</span>
            {photoCount > 0 && <span className="photo-upload__count" role="status">{photoCount} {photoCount === 1 ? "photo" : "photos"} selected</span>}
          </label>
          {preview && <div className="admin-add-form__preview"><Image src={preview} alt="Selected photo preview" fill sizes="200px" /></div>}
          <label className="admin-add-form__url">Existing image URL <span>(optional)</span><input name="imageUrl" type="url" placeholder="https://… or /listingImages/cars/…jpeg" /></label>
          <div className="admin-add-form__existing">
            <span className="admin-add-form__existing-label">Or pick a public image</span>
            <div className="admin-add-form__existing-grid">
              {[
                "/listingImages/cars/Toyota%20Hilux%20Double%20Cabin.jpeg",
                "/listingImages/cars/Toyota%20Landcruiser%20prado.jpeg",
                "/listingImages/motocycles/Bajaj%20Boxer.jpeg",
                "/listingImages/bicycles/Mountain%20Bikes.jpeg",
                "/listingImages/tuktuk/Piaggio%20Ape.jpeg",
                "/listingImages/spareparts/Complete%20Car%20ENGINE.jpeg",
              ].map((src) => (
                <button key={src} type="button" onClick={() => { const input = document.querySelector<HTMLInputElement>('input[name="imageUrl"]'); if (input) input.value = src; }} aria-label={`Use image ${src}`}>
                  <Image src={src} alt="" fill sizes="80px" />
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="admin-add-form__section">
          <div className="admin-add-form__section-heading"><span>03</span><div><h3>Seller &amp; visibility</h3><p>Who is listed and how the item appears.</p></div></div>
          <div className="admin-add-form__fields">
            <label>Seller name<input name="sellerName" maxLength={100} required value={values.sellerName} onChange={(e) => setField("sellerName", e.target.value)} /></label>
            <label>Phone / WhatsApp<input name="sellerPhone" type="tel" required value={values.sellerPhone} onChange={(e) => setField("sellerPhone", e.target.value)} /></label>
            <label>Seller type<select name="sellerType" required value={values.sellerType} onChange={(e) => setField("sellerType", e.target.value)}><option value="owner">Owner</option><option value="broker">Broker</option></select></label>
            <label>Status<select name="status" value={values.status} onChange={(e) => setField("status", e.target.value)}><option value="active">Active — publish now</option><option value="pending">Pending — review queue</option><option value="draft">Draft</option><option value="archived">Archived</option></select></label>
          </div>
        </section>
      </div>

      <div className="admin-add-form__footer">
        <p><ShieldCheck size={16} aria-hidden="true" /> Listings publish immediately when status is Active. Photos are stored in Cloudflare R2.</p>
        {error && <p ref={errorRef} className="form-error" role="alert">{error}</p>}
        {result && <p ref={successRef} className="form-success" role="status">{result.message}</p>}
        <button className="button button--primary" type="submit" disabled={busy || !formValid}>
          {busy ? <><LoaderCircle className="spin" size={17} /> Saving…</> : <><PlusCircle size={17} /> Save listing</>}
        </button>
      </div>
    </form>
  );
}
