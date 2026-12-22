import Link from "next/link";
import { requireAdmin } from "@/lib/auth/authorization";
import { AdminShell } from "@/components/marketplace/admin-shell";

export const instant = false;

export const metadata: { title: string } = { title: "Payments | EMAS Admin" };

export default async function AdminPaymentsPage() {
  const session = await requireAdmin("/admin/payments");
  const firstName = session.user.name.split(" ")[0] || "Admin";

  return (
    <AdminShell totalCount={0} userName={session.user.name} firstName={firstName}>
      <div className="admin-content">
        <div className="admin-title-row">
          <div>
            <h1>Payments</h1>
            <p>Pesapal and pay on delivery payment records.</p>
          </div>
          <Link href="/admin/orders" className="button button--primary">
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>View orders</span>
          </Link>
        </div>
        <section className="admin-panel">
          <div className="admin-panel__heading"><div><h2>Payment settings</h2><p>Configure how customers pay on EMAS.</p></div></div>
          <div className="admin-add-form__fields">
            <label>Pesapal integration<input type="text" placeholder="Pesapal merchant ID" /></label>
            <label>Pay on delivery<input type="text" placeholder="Delivery terms" /></label>
          </div>
          <p className="form-error">No payment gateway configured yet. Orders default to pay on delivery.</p>
        </section>
      </div>
    </AdminShell>
  );
}
