import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/authorization";
import { AdminShell } from "@/components/marketplace/admin-shell";
import { AdminAddListingForm } from "@/components/marketplace/admin-add-listing-form";

export const instant = false;

export const metadata: Metadata = { title: "Add product | EMAS Admin" };

export default async function AdminAddListingPage() {
  const session = await requireAdmin("/admin/add-listing");
  const firstName = session.user.name.split(" ")[0] || "Admin";
  const seller = session.user as typeof session.user & { sellerName?: string; sellerPhone?: string };

  return (
    <AdminShell totalCount={0} userName={session.user.name} firstName={firstName}>
      <div className="admin-content">
        <div className="admin-title-row">
          <div>
            <h1>Add product</h1>
            <p>Add a motor, vehicle or spare part directly to the EMAS catalogue.</p>
          </div>
          <span className="admin-date">◷ &nbsp;Catalogue management</span>
        </div>

        <div className="admin-add-layout">
          <AdminAddListingForm
            sellerName={seller.sellerName || "EMAS Motors Uganda"}
            sellerPhone={seller.sellerPhone || "+256759258767"}
          />
          <aside className="admin-add-aside">
            <div className="admin-panel">
              <div className="admin-panel__heading"><div><h2><span className="admin-kicker">Tip</span>How publishing works</h2></div></div>
              <ul className="admin-add-list">
                <li><b>Active</b> — publishes immediately and appears on the home page and category pages.</li>
                <li><b>Pending</b> — saves to the review queue; approve it in the dashboard to go live.</li>
                <li><b>Draft / Archived</b> — hidden from buyers until changed.</li>
              </ul>
            </div>
            <div className="admin-panel admin-add-aside__contact">
              <p className="admin-kicker">EMAS marketplace</p>
              <h2>Buy · Sell · Grow</h2>
              <p>Vehicles and spare parts from sellers across Uganda.</p>
              <a href="https://wa.me/256759258767">WhatsApp us</a>
              <a href="tel:+256759258767">Call 0759 258 767</a>
            </div>
          </aside>
        </div>
      </div>
    </AdminShell>
  );
}