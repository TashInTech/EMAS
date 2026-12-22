import Link from "next/link";
import { requireAdmin } from "@/lib/auth/authorization";
import { getListingById } from "@/lib/marketplace/database";
import { AdminShell } from "@/components/marketplace/admin-shell";
import { EditListingForm } from "@/components/marketplace/edit-listing-form";

export const instant = false;

export default async function AdminEditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireAdmin("/admin/listings");
  const listing = await getListingById(id);
  const firstName = session.user.name.split(" ")[0] || "Admin";

  if (!listing) {
    return (
    <AdminShell totalCount={0} userName={session.user.name} firstName={firstName}>
        <div className="admin-content">
          <div className="admin-title-row"><div><h1>Listing not found</h1><p>The listing you are looking for does not exist.</p></div></div>
          <Link href="/admin/listings" className="button button--primary">Back to listings</Link>
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell totalCount={0} userName={session.user.name} firstName={firstName}>
      <div className="admin-content">
        <div className="admin-title-row">
          <div>
            <h1>Edit listing</h1>
            <p>Update details for “{listing.title}”.</p>
          </div>
          <Link href="/admin/listings" className="button button--outline">Back to listings</Link>
        </div>

        <EditListingForm listing={listing} />
      </div>
    </AdminShell>
  );
}
