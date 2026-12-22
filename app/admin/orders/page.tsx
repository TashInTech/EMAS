import Link from "next/link";
import { requireAdmin } from "@/lib/auth/authorization";
import { AdminShell } from "@/components/marketplace/admin-shell";
import { AdminOrderManagement } from "@/components/marketplace/admin-order-management";

export const instant = false;

export const metadata: { title: string } = { title: "Orders | EMAS Admin" };

export default async function AdminOrdersPage() {
  const session = await requireAdmin("/admin/orders");
  const firstName = session.user.name.split(" ")[0] || "Admin";

  return (
    <AdminShell totalCount={0} userName={session.user.name} firstName={firstName}>
      <div className="admin-content">
        <div className="admin-title-row">
          <div>
            <h1>Orders register</h1>
            <p>Paid, pay on delivery, pending, failed, confirmed and cancelled orders</p>
          </div>
          <Link href="/admin/add-listing" className="button button--primary">
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>+ Add listing</span>
          </Link>
        </div>
        <AdminOrderManagement />
      </div>
    </AdminShell>
  );
}
