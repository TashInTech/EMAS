import Link from "next/link";
import { requireAdmin } from "@/lib/auth/authorization";
import { getAllListings } from "@/lib/marketplace/database";
import { AdminShell } from "@/components/marketplace/admin-shell";
import { AdminListingsTable } from "@/components/marketplace/admin-listings-table";

export const instant = false;

export default async function AdminListingsPage() {
  const session = await requireAdmin("/admin/listings");
  const listings = await getAllListings();
  const firstName = session.user.name.split(" ")[0] || "Admin";

  return (
    <AdminShell totalCount={listings.length} userName={session.user.name} firstName={firstName}>
      <div className="admin-content">
        <div className="admin-title-row">
          <div>
            <h1>All listings</h1>
            <p>Edit, update or delete any listing on the EMAS marketplace.</p>
          </div>
          <Link href="/admin/add-listing" className="button button--primary">
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>+ Add listing</span>
          </Link>
        </div>

        <section className="admin-panel">
          <div className="admin-panel__heading"><div><h2>Listing catalogue</h2><p>{listings.length} listings across all statuses</p></div></div>
          <AdminListingsTable listings={listings} />
        </section>
      </div>
    </AdminShell>
  );
}
