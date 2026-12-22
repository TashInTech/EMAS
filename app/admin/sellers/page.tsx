import Link from "next/link";
import { requireAdmin } from "@/lib/auth/authorization";
import { AdminShell } from "@/components/marketplace/admin-shell";
import connectMONGODB from "@/lib/mongodb.js";
import { ListingModel } from "@/models/Listing";

type SellerRecord = {
  sellerName: string;
  sellerPhone: string;
  sellerType: string;
  itemsForApproval: number;
  totalItems: number;
  lastListing: string | null;
};

export const instant = false;

export const metadata: { title: string } = { title: "Sellers | EMAS Admin" };

export default async function AdminSellersPage() {
  const session = await requireAdmin("/admin/sellers");
  const firstName = session.user.name.split(" ")[0] || "Admin";

  await connectMONGODB();
  const listings = await ListingModel.find({}).sort({ createdAt: -1 }).lean().exec();

  const bySeller = new Map<string, SellerRecord>();
  for (const doc of listings as Array<{
    sellerName: string;
    sellerPhone: string;
    sellerType: string;
    status: string;
    createdAt: Date;
  }>) {
    const key = doc.sellerPhone || "unknown";
    const existing = bySeller.get(key);
    const record: SellerRecord = {
      sellerName: doc.sellerName || "EMAS seller",
      sellerPhone: key,
      sellerType: doc.sellerType || "owner",
      itemsForApproval: existing ? existing.itemsForApproval : 0,
      totalItems: existing ? existing.totalItems : 0,
      lastListing: existing ? existing.lastListing : null,
    };
    record.totalItems += 1;
    if (doc.status === "pending") record.itemsForApproval += 1;
    if (!record.lastListing || doc.createdAt > new Date(record.lastListing)) record.lastListing = doc.createdAt.toISOString();
    bySeller.set(key, record);
  }

  const sellers = Array.from(bySeller.values()).sort((a, b) => b.itemsForApproval - a.itemsForApproval || b.totalItems - a.totalItems);

  return (
    <AdminShell totalCount={0} userName={session.user.name} firstName={firstName}>
      <div className="admin-content">
        <div className="admin-title-row">
          <div>
            <h1>Sellers</h1>
            <p>Seller contacts, items pending approval and items for review.</p>
          </div>
          <Link href="/admin/add-listing" className="button button--primary">
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>+ Add listing</span>
          </Link>
        </div>

        <section className="admin-panel">
          <div className="admin-panel__heading"><div><h2>Seller directory</h2><p>{sellers.length} seller{sellers.length === 1 ? "" : "s"} across the marketplace.</p></div></div>
          <div className="admin-sellers-wrap">
            <table className="admin-sellers-table">
              <thead>
                <tr>
                  <th>Seller</th>
                  <th>Type</th>
                  <th>Items total</th>
                  <th>Items for approval</th>
                  <th>Last listing</th>
                  <th>Contact</th>
                </tr>
              </thead>
              <tbody>
                {sellers.map((seller) => (
                  <tr key={seller.sellerPhone}>
                    <td className="admin-sellers-table__name">
                      <b>{seller.sellerName}</b>
                    </td>
                    <td>
                      <span className={`seller-type-chip seller-type-chip--${seller.sellerType}`}>{seller.sellerType}</span>
                    </td>
                    <td>{seller.totalItems}</td>
                    <td className={seller.itemsForApproval > 0 ? "seller-approval-count seller-approval-count--pending" : "seller-approval-count"}>
                      {seller.itemsForApproval}
                    </td>
                    <td>{seller.lastListing ? new Date(seller.lastListing).toLocaleDateString("en-UG") : "—"}</td>
                    <td>
                      <a href={`https://wa.me/${seller.sellerPhone.replace(/\s/g, "")}`} target="_blank" rel="noreferrer" className="seller-whatsapp">
                        {seller.sellerPhone}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
