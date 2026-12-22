import Link from "next/link";
import { Activity, BarChart3, Bike, Boxes, CarFront, ClipboardList, MessageCircle, ShieldCheck, ShoppingBag, Users, Wrench } from "lucide-react";
import { requireAdmin } from "@/lib/auth/authorization";
import { getApprovedListings, getPendingListings } from "@/lib/marketplace/database";
import { categoryLabels, listingCategories } from "@/lib/marketplace/types";
import { AdminListingReview } from "@/components/marketplace/admin-listing-review";
import { AdminOrderManagement } from "@/components/marketplace/admin-order-management";
import { AdminShell } from "@/components/marketplace/admin-shell";
import connectMONGODB from "@/lib/mongodb.js";
import { OrderModel } from "@/models/Order";

export const instant = false;

export default async function AdminDashboardPage() {
  const session = await requireAdmin();
  const [inventory, pending] = await Promise.all([getApprovedListings(), getPendingListings()]);
  const totalCount = inventory.length + pending.length;
  const ordersCount = await (async () => {
    try {
      await connectMONGODB();
      return await OrderModel.countDocuments({}).exec();
    } catch {
      return 0;
    }
  })();
  const categoryCounts = listingCategories.map((category) => ({
    category,
    label: categoryLabels[category],
    count: inventory.filter((listing) => listing.category === category).length,
  }));
  const sellerCount = new Set(inventory.map((listing) => listing.sellerPhone).filter(Boolean)).size;
  const firstName = session.user.name.split(" ")[0] || "Admin";

  return (
    <AdminShell totalCount={totalCount} ordersCount={ordersCount} userName={session.user.name} firstName={firstName}>
      <div className="admin-content">
        <div className="admin-title-row"><div><h1>Admin Dashboard</h1><p>Welcome back, {firstName}! Here&apos;s what&apos;s happening with EMAS today.</p></div><span className="admin-date">◷ &nbsp; Marketplace overview</span></div>

        <section className="admin-stats" aria-label="Marketplace summary">
          <article className="admin-stat"><span className="admin-stat__icon admin-stat__icon--blue"><ShoppingBag size={23} /></span><div><b>{inventory.length.toLocaleString()}</b><small>Active Listings</small></div><strong>Live</strong></article>
          <article className="admin-stat"><span className="admin-stat__icon admin-stat__icon--green"><ClipboardList size={23} /></span><div><b>{pending.length.toLocaleString()}</b><small>Awaiting Approval</small></div><strong className="admin-stat__pending">Review</strong></article>
          <article className="admin-stat"><span className="admin-stat__icon admin-stat__icon--purple"><Users size={23} /></span><div><b>{sellerCount.toLocaleString()}</b><small>Seller Contacts</small></div><strong>Direct</strong></article>
          <article className="admin-stat"><span className="admin-stat__icon admin-stat__icon--cyan"><Boxes size={23} /></span><div><b>{listingCategories.length}</b><small>Product Categories</small></div><strong>Open</strong></article>
        </section>

        <div className="admin-dashboard-grid">
          <section className="admin-panel admin-chart" id="overview"><div className="admin-panel__heading"><div><h2><BarChart3 size={18} /> Marketplace inventory</h2><p>Approved listings by product category</p></div><span className="admin-select">Current inventory⌄</span></div>
            <div className="admin-bars">{categoryCounts.map(({ category, label, count }) => <div className="admin-bar-row" key={category}><span>{label}</span><div><i style={{ width: `${Math.max(4, Math.round((count / Math.max(1, inventory.length)) * 100))}%` }} /></div><b>{count}</b></div>)}</div>
            <p className="admin-chart-note"><Activity size={14} /> Listings become public only after you approve them.</p>
          </section>
          <section className="admin-panel admin-quick" id="activity"><div className="admin-panel__heading"><div><h2><Activity size={18} /> Quick actions</h2><p>Tools for running the marketplace</p></div></div>
            <Link href="#pending-listings"><span className="quick-icon quick-icon--green"><ShieldCheck size={17} /></span><span><b>Review pending listings</b><small>{pending.length} awaiting your decision</small></span><i>→</i></Link>
            <Link href="/listings"><span className="quick-icon quick-icon--blue"><CarFront size={17} /></span><span><b>Browse marketplace</b><small>See live products as buyers do</small></span><i>→</i></Link>
            <a href="https://wa.me/256759258767"><span className="quick-icon quick-icon--purple"><MessageCircle size={17} /></span><span><b>Contact shop support</b><small>Call or WhatsApp 0759 258 767</small></span><i>→</i></a>
          </section>
        </div>

        <AdminListingReview listings={pending} />

        <AdminOrderManagement />

        <div className="admin-bottom-grid">
          <section className="admin-panel" id="categories"><div className="admin-panel__heading"><div><h2><Boxes size={18} /> Top categories</h2><p>Live inventory distribution</p></div><Link href="/listings">View all →</Link></div>
            {categoryCounts.map(({ category, label, count }, index) => <div className="admin-category" key={category}><span className={`category-icon category-icon--${index}`}><CategoryIcon category={category} /></span><b>{label}</b><i><span style={{ width: `${Math.max(3, (count / Math.max(1, inventory.length)) * 100)}%` }} /></i><small>{count}</small></div>)}
          </section>
          <section className="admin-panel admin-contact-panel" id="contact"><div><p className="admin-kicker">EMAS marketplace</p><h2>Buy · Sell · Grow</h2><p>Vehicles and spare parts from sellers across Uganda.</p><div><a href="https://wa.me/256759258767">WhatsApp us</a><a href="tel:+256759258767">Call 0759 258 767</a></div></div><span className="admin-contact-art"><Bike size={84} /><Wrench size={48} /></span></section>
        </div>
      </div>
    </AdminShell>
  );
}

function CategoryIcon({ category }: { category: (typeof listingCategories)[number] }) {
  if (category === "cars") return <CarFront size={18} />;
  if (category === "motorcycles") return <Bike size={18} />;
  if (category === "spareparts") return <Wrench size={18} />;
  return <Boxes size={18} />;
}
