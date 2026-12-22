"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Edit2, LoaderCircle, Trash2 } from "lucide-react";
import { categoryLabels, listingCategories } from "@/lib/marketplace/types";

type Listing = {
  id: string;
  title: string;
  category: string;
  priceUGX: number | null;
  image: string;
  imageAlt: string;
  summary: string;
  originLabel?: string;
  sellerName?: string;
  sellerPhone?: string;
  sellerType?: "owner" | "broker";
  negotiable?: boolean;
  damages?: string;
  status?: string;
};

export function EditListingForm({ listing }: { listing: Listing }) {
  const router = useRouter();
  const errorRef = useRef<HTMLParagraphElement>(null);
  const successRef = useRef<HTMLParagraphElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [values, setValues] = useState({
    title: listing.title,
    category: listing.category,
    price: String(listing.priceUGX ?? ""),
    originLabel: listing.originLabel ?? "",
    caption: listing.summary,
    description: listing.summary,
    damages: listing.damages ?? "None disclosed",
    sellerName: listing.sellerName ?? "",
    sellerPhone: listing.sellerPhone ?? "",
    sellerType: listing.sellerType || "owner",
    status: listing.status || "active",
    negotiable: listing.negotiable === true,
  });

  const setField = useCallback((name: string, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  const setNegotiable = useCallback((checked: boolean) => {
    setValues((prev) => ({ ...prev, negotiable: checked }));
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
      const response = await fetch(`/api/admin/listings/${listing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: String(formData.get("title") ?? "").trim(),
          category: String(formData.get("category") ?? ""),
          priceUGX: Number(formData.get("priceUGX")),
          originLabel: String(formData.get("originLabel") ?? "").trim(),
          caption: String(formData.get("caption") ?? "").trim(),
          description: String(formData.get("description") ?? "").trim(),
          damages: String(formData.get("damages") ?? "None disclosed").trim(),
          sellerName: String(formData.get("sellerName") ?? "").trim(),
          sellerPhone: String(formData.get("sellerPhone") ?? "").trim(),
          sellerType: String(formData.get("sellerType") ?? "owner"),
          negotiable: formData.get("negotiable") === "on" || formData.get("negotiable") === "true",
          status: String(formData.get("status") ?? "active"),
        }),
      });
      const data = await response.json() as { error?: string; message?: string };
      if (!response.ok) throw new Error(data.error || "Could not update listing.");
      setSaved(true);
      if (successRef.current) successRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : "Could not update listing.";
      setError(message);
      if (errorRef.current) errorRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    } finally {
      setBusy(false);
    }
  }

  async function removeListing() {
    if (!window.confirm(`Delete "${listing.title}"? This cannot be undone.`)) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/listings/${listing.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Could not delete listing.");
      router.push("/admin/listings");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not delete listing.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="admin-add-form" onSubmit={submit} noValidate>
      <div className="admin-add-form__intro">
        <div><p className="admin-kicker">Catalogue</p><h2>Edit product</h2></div>
        <p>Changes are saved immediately to the listing record.</p>
      </div>

      <div className="admin-add-form__grid">
        <section className="admin-add-form__section">
          <div className="admin-add-form__section-heading"><span>01</span><div><h3>Product details</h3><p>What is being sold and for how much.</p></div></div>
          <div className="admin-add-form__fields">
            <label>Title<input name="title" maxLength={140} required value={values.title} onChange={(e) => setField("title", e.target.value)} /></label>
            <label>Category<select name="category" required value={values.category} onChange={(e) => setField("category", e.target.value)}>{listingCategories.map((category) => <option key={category} value={category}>{categoryLabels[category]}</option>)}</select></label>
            <label>Asking price (UGX)<input name="priceUGX" type="number" min="1" step="1000" required value={values.price} onChange={(e) => setField("price", e.target.value)} /></label>
            <p className={`price-hint${isValidPrice ? "" : " price-hint--invalid"}`}>{isValidPrice ? "Valid price" : "Price must be a whole number greater than zero"}</p>
            <label>Origin / badge<input name="originLabel" maxLength={32} value={values.originLabel} onChange={(e) => setField("originLabel", e.target.value)} /></label>
            <label className="admin-add-form__wide">Short caption<input name="caption" maxLength={240} required value={values.caption} onChange={(e) => setField("caption", e.target.value)} /></label>
            <label className="admin-add-form__wide">Full description<textarea name="description" rows={5} maxLength={5000} required value={values.description} onChange={(e) => setField("description", e.target.value)} /></label>
            <label className="admin-add-form__wide">Previous damages<textarea name="damages" rows={2} maxLength={2000} value={values.damages} onChange={(e) => setField("damages", e.target.value)} /></label>
            <label className="admin-add-form__checkbox"><input name="negotiable" type="checkbox" checked={values.negotiable} onChange={(e) => setNegotiable(e.target.checked)} /> Price is negotiable</label>
          </div>
        </section>

        <section className="admin-add-form__section">
          <div className="admin-add-form__section-heading"><span>02</span><div><h3>Seller &amp; visibility</h3><p>Who is listed and how the item appears.</p></div></div>
          <div className="admin-add-form__fields">
            <label>Seller name<input name="sellerName" maxLength={100} required value={values.sellerName} onChange={(e) => setField("sellerName", e.target.value)} /></label>
            <label>Phone / WhatsApp<input name="sellerPhone" type="tel" required value={values.sellerPhone} onChange={(e) => setField("sellerPhone", e.target.value)} /></label>
            <label>Seller type<select name="sellerType" required value={values.sellerType} onChange={(e) => setField("sellerType", e.target.value)}><option value="owner">Owner</option><option value="broker">Broker</option></select></label>
            <label>Status<select name="status" value={values.status} onChange={(e) => setField("status", e.target.value)}><option value="active">Active — publish now</option><option value="pending">Pending — review queue</option><option value="draft">Draft</option><option value="archived">Archived</option></select></label>
          </div>
        </section>
      </div>

      <div className="admin-add-form__footer">
        <p>Changes save to the listing record immediately.</p>
        {error && <p ref={errorRef} className="form-error" role="alert">{error}</p>}
        {saved && <p ref={successRef} className="form-success" role="status">Changes saved to the listing record.</p>}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button type="button" className="button button--outline" onClick={() => router.push("/admin/listings")}>Cancel</button>
          <button
            type="button"
            className="button button--destructive"
            disabled={busy || !formValid}
            onClick={removeListing}
          >
            {busy ? (<> <LoaderCircle className="spin" size={16} /> Deleting…</>) : (<> <Trash2 size={16} aria-hidden="true" /> Delete listing</>)}
          </button>
          <button className="button button--primary" type="submit" disabled={busy || !formValid}>
            {busy ? (<><LoaderCircle className="spin" size={17} /> Saving…</>) : (<><Edit2 size={17} aria-hidden="true" /> Save changes</>)}
          </button>
        </div>
      </div>
    </form>
  );
}
