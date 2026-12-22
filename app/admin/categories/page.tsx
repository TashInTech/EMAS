import Link from "next/link";
import { requireAdmin } from "@/lib/auth/authorization";
import { AdminShell } from "@/components/marketplace/admin-shell";
import { categoryLabels, listingCategories } from "@/lib/marketplace/types";
import connectMONGODB from "@/lib/mongodb.js";
import { ListingModel } from "@/models/Listing";

type CategoryCount = {
  category: (typeof listingCategories)[number];
  label: string;
  total: number;
  active: number;
  pending: number;
};

export const instant = false;

export const metadata: { title: string } = { title: "Categories | EMAS Admin" };

export default async function AdminCategoriesPage() {
  const session = await requireAdmin("/admin/categories");
  const firstName = session.user.name.split(" ")[0] || "Admin";

  await connectMONGODB();
  const counts = await ListingModel.aggregate([
    { $group: { _id: "$category", total: { $sum: 1 }, active: { $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] } }, pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } } } },
  ]);

  const byCategory = new Map<string, CategoryCount>();
  for (const c of listingCategories) {
    byCategory.set(c, { category: c, label: categoryLabels[c], total: 0, active: 0, pending: 0 });
  }
  for (const row of counts) {
    const cat = row._id as string;
    if (byCategory.has(cat)) {
      byCategory.get(cat)!.total = row.total;
      byCategory.get(cat)!.active = row.active;
      byCategory.get(cat)!.pending = row.pending;
    }
  }

  return (
    <AdminShell totalCount={0} userName={session.user.name} firstName={firstName}>
      <div className="admin-content">
        <div className="admin-title-row">
          <div>
            <h1>Categories</h1>
            <p>Categories available in the EMAS marketplace.</p>
          </div>
          <Link href="/admin/add-listing" className="button button--primary">
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>+ Add listing</span>
          </Link>
        </div>

        <section className="admin-panel">
          <div className="admin-panel__heading"><div><h2>Category directory</h2><p>{listingCategories.length} product categories.</p></div></div>
          <div className="admin-categories-wrap">
            <table className="admin-categories-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Total listings</th>
                  <th>Active</th>
                  <th>Pending approval</th>
                  <th>View on marketplace</th>
                </tr>
              </thead>
              <tbody>
                {Array.from(byCategory.values()).map((cat) => (
                  <tr key={cat.category}>
                    <td className="admin-categories-table__name"><b>{cat.label}</b></td>
                    <td>{cat.total}</td>
                    <td>{cat.active}</td>
                    <td className={cat.pending > 0 ? "category-pending" : ""}>{cat.pending}</td>
                    <td>
                      <Link href={`/listings/${cat.category}`} className="button button--outline button--small">View</Link>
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
