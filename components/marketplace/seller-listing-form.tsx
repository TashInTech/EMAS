"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { CheckCircle2, ImagePlus, LoaderCircle, ShieldCheck } from "lucide-react";
import { categoryLabels, listingCategories } from "@/lib/marketplace/types";

export function SellerListingForm({ sellerName = "", isAdmin = false }: { sellerName?: string; isAdmin?: boolean }) {
  const errorRef = useRef<HTMLParagraphElement>(null);
  const successRef = useRef<HTMLParagraphElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submittedMessage, setSubmittedMessage] = useState("");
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
    sellerPhone: "",
    sellerType: "",
    negotiable: false,
    publishNow: isAdmin,
  });

  const setField = useCallback((name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  const setNegotiable = useCallback((checked: boolean) => {
    setValues((prev) => ({ ...prev, negotiable: checked }));
  }, []);

  const setPublishNow = useCallback((checked: boolean) => {
    setValues((prev) => ({ ...prev, publishNow: checked }));
  }, []);

  const isValidPrice = useMemo(() => {
    const priceNum = Number(values.price);
    return Boolean(values.price) && Number.isSafeInteger(priceNum) && priceNum > 0;
  }, [values.price]);

  const formValid = useMemo(() => {
    const { title, category, price, originLabel, caption, description, damages, sellerName, sellerPhone, sellerType } = values;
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
      damages.length <= 2000 &&
      sellerName &&
      sellerName.length <= 100 &&
      sellerPhone &&
      /^\+?[\d\s()-]{9,20}$/.test(sellerPhone) &&
      (sellerType === "owner" || sellerType === "broker")
    );
  }, [values]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("/api/listings", { method: "POST", body: formData });
      const result = await response.json() as { error?: string; message?: string };
      if (!response.ok) throw new Error(result.error || "Could not submit listing.");
      setSubmittedMessage(result.message || "Your listing has been sent for EMAS approval.");
      if (successRef.current) successRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Could not submit listing.";
      setError(message);
      if (errorRef.current) errorRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    } finally {
      setBusy(false);
    }
  }

  return <form className="seller-form" onSubmit={submit} noValidate>
    <div className="seller-form__intro">
      <div><p className="eyebrow">Your seller workspace</p><h2>Build your listing</h2></div>
      <p>Share clear details and photos so buyers can make a confident enquiry.</p>
    </div>

    <div className="seller-form__grid">
      <section className="seller-form__section seller-form__wide">
        <div className="seller-form__section-heading"><span>01</span><div><h3>What are you selling?</h3><p>Start with the item and its asking price.</p></div></div>
        <div className="seller-form__section-fields">
          <label>Listing title<input name="title" maxLength={140} required placeholder="e.g. Toyota Hilux Double Cabin 2018" value={values.title} onChange={(e) => setField("title", e.target.value)} /></label>
          <label>Category<select name="category" required value={values.category} onChange={(e) => setField("category", e.target.value)}><option value="" disabled>Select category</option>{listingCategories.map((category) => <option key={category} value={category}>{categoryLabels[category]}</option>)}</select></label>
          <label>Asking price (UGX)<input name="priceUGX" type="number" min="1" step="1000" required placeholder="e.g. 28000000" value={values.price} onChange={(e) => setField("price", e.target.value)} /></label>
          <p className={`price-hint${isValidPrice ? "" : " price-hint--invalid"}`}>{isValidPrice ? "Valid price" : "Price must be a whole number greater than zero"}</p>
          <label>Country of origin or badge<input name="originLabel" maxLength={32} placeholder="e.g. Japan, New, Popular" value={values.originLabel} onChange={(e) => setField("originLabel", e.target.value)} /><small>Appears on the corner of your listing photo.</small></label>
          <label className="seller-form__wide">Short caption<input name="caption" maxLength={240} required placeholder="A short summary buyers will see on the listing" value={values.caption} onChange={(e) => setField("caption", e.target.value)} /></label>
          <label className="seller-form__wide">Full description<textarea name="description" rows={5} maxLength={5000} required placeholder="Include year, mileage, specifications, location and other useful details." value={values.description} onChange={(e) => setField("description", e.target.value)} /></label>
          <label className="seller-form__wide">Previous damages<textarea name="damages" rows={3} maxLength={2000} placeholder="Describe any previous damage and repairs, or write None disclosed." value={values.damages} onChange={(e) => setField("damages", e.target.value)} /></label>
          <label className="seller-form__checkbox"><input name="negotiable" type="checkbox" checked={values.negotiable} onChange={(e) => setNegotiable(e.target.checked)} /> Price is negotiable</label>
          {isAdmin && <label className="seller-form__checkbox"><input name="publishNow" type="checkbox" checked={values.publishNow} onChange={(e) => setPublishNow(e.target.checked)} /> Publish immediately to marketplace</label>}
        </div>
      </section>
      <section className="seller-form__section seller-form__wide">
        <div className="seller-form__section-heading"><span>02</span><div><h3>Add photos</h3><p>Use bright, clear photos from several angles.</p></div></div>
        <label className="photo-upload"><ImagePlus size={24} aria-hidden="true" /><span className="photo-upload__title">Choose photos of your item</span><span className="photo-upload__hint">1–8 images · up to 8 MB each</span><input name="photos" type="file" accept="image/*" multiple required onChange={(event) => setPhotoCount(event.currentTarget.files?.length ?? 0)} /><span className="photo-upload__button">Browse photos</span>
          {photoCount > 0 && <span className="photo-upload__count" role="status">{photoCount} {photoCount === 1 ? "photo" : "photos"} selected</span>}
        </label>
      </section>
      <section className="seller-form__section seller-form__wide">
        <div className="seller-form__section-heading"><span>03</span><div><h3>How can buyers reach you?</h3><p>We use these details to connect interested buyers.</p></div></div>
        <div className="seller-form__section-fields">
          <label>Seller name<input name="sellerName" maxLength={100} required value={values.sellerName} onChange={(e) => setField("sellerName", e.target.value)} /></label>
          <label>WhatsApp / call number<input name="sellerPhone" type="tel" required placeholder="e.g. +256 7XX XXX XXX" value={values.sellerPhone} onChange={(e) => setField("sellerPhone", e.target.value)} /></label>
          <label>Are you the owner or a broker?<select name="sellerType" required value={values.sellerType} onChange={(e) => setField("sellerType", e.target.value)}><option value="" disabled>Select one</option><option value="owner">Owner</option><option value="broker">Broker</option></select></label>
        </div>
      </section>
    </div>
    <div className="seller-form__footer">
      {error && <p ref={errorRef} className="form-error" role="alert">{error}</p>}
      {submittedMessage && <p ref={successRef} className="form-success" role="status"><CheckCircle2 size={16} /> {submittedMessage}</p>}
      <button className="button button--primary" type="submit" disabled={busy || !formValid}>{busy ? <><LoaderCircle className="spin" size={17} /> Sending…</> : "Submit listing for review"}</button>
    </div>
  </form>;
}
