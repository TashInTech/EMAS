import { requireUser } from "@/lib/auth/authorization";
import { SellerListingForm } from "@/components/marketplace/seller-listing-form";
import { ArrowRight, BadgeCheck, Camera, MessageCircle } from "lucide-react";

export const instant = false;

export default async function NewSellerListingPage() {
  const session = await requireUser("/seller/new");
  const isAdmin = (session.user as typeof session.user & { role?: string }).role === "admin";
  return <main className="page-shell seller-page">
    <div className="seller-page__heading">
      <div className="seller-page__copy">
        <p className="eyebrow">Sell through EMAS</p>
        <h1>Put your motor<br />in motion.</h1>
        <p>Reach buyers across Uganda. Share your vehicle, motorcycle or spare parts with a marketplace built for the road.</p>
      </div>
      <div className="seller-page__steps" aria-label="How selling works">
        <div><span>01</span><div><b>Share the details</b><small>Tell buyers what makes it right.</small></div><ArrowRight size={16} aria-hidden="true" /></div>
        <div><span>02</span><div><b>Add clear photos</b><small>Help your listing stand out.</small></div><Camera size={17} aria-hidden="true" /></div>
        <div><span>03</span><div><b>Get buyer enquiries</b><small>Connect directly after review.</small></div><MessageCircle size={17} aria-hidden="true" /></div>
      </div>
    </div>
    <div className="seller-page__notice"><BadgeCheck size={18} aria-hidden="true" /><p><strong>Every listing is reviewed.</strong> Your item only appears in the marketplace after approval by the EMAS team.</p></div>
    <SellerListingForm sellerName={session.user.name} isAdmin={isAdmin} />
  </main>;
}
