import Link from "next/link";
import { requireAdmin } from "@/lib/auth/authorization";
import { AdminShell } from "@/components/marketplace/admin-shell";

export const instant = false;

export default async function AdminSupportPage() {
  const session = await requireAdmin("/admin/support");
  const firstName = session.user.name.split(" ")[0] || "Admin";

  return (
    <AdminShell totalCount={0} userName={session.user.name} firstName={firstName}>
      <div className="admin-content">
        <div className="admin-title-row">
          <div>
            <h1>Support &amp; Help</h1>
            <p>Get help running EMAS and contact marketplace support.</p>
          </div>
          <span className="admin-date">❓ &nbsp; Support centre</span>
        </div>

        <div className="admin-dashboard-grid">
          <section className="admin-panel">
            <div className="admin-panel__heading"><div><h2>Contact EMAS</h2><p>Reach the EMAS team directly</p></div></div>
            <div className="admin-panel__fields">
              <a href="https://wa.me/256759258767" className="button button--primary" style={{ width: "fit-content", marginBottom: 10 }}>
                WhatsApp support
              </a>
              <a href="tel:+256759258767" className="button button--outline" style={{ width: "fit-content" }}>
                Call +256 759 258 767
              </a>
            </div>
          </section>

          <section className="admin-panel">
            <div className="admin-panel__heading"><div><h2>How approvals work</h2><p>Reviewing seller submissions</p></div></div>
            <ul className="admin-help-list">
              <li><b>Pending</b> — A seller has submitted a listing. It is hidden from buyers until you approve it.</li>
              <li><b>Approve</b> — Click “Approve” on a pending listing to publish it live on the marketplace.</li>
              <li><b>Reject</b> — Click “Reject” to remove a submission from the review queue.</li>
              <li><b>Add listing</b> — As admin, use “Add listing” to add items directly (they publish immediately if set to Active).</li>
            </ul>
          </section>

          <section className="admin-panel">
            <div className="admin-panel__heading"><div><h2>AI assistant</h2><p>Ask questions about your marketplace</p></div></div>
            <div className="admin-panel__fields">
              <p>Use the search bar at the top of the admin dashboard. Type a sentence like “How many orders are paid now?” or “Which category has the most listings?” and EMAS assistant will answer using live data.</p>
              <a href="#dashboard" className="button button--outline" style={{ width: "fit-content" }}>
                Open AI assistant
              </a>
            </div>
          </section>

          <section className="admin-panel">
            <div className="admin-panel__heading"><div><h2>Resources</h2><p>Useful links</p></div></div>
            <div className="admin-panel__fields">
              <Link href="/listings" target="_blank" rel="noopener noreferrer" className="button button--outline" style={{ width: "fit-content", marginBottom: 10 }}>
                View marketplace
              </Link>
              <Link href="/admin/add-listing" className="button button--outline" style={{ width: "fit-content" }}>
                Add a listing
              </Link>
            </div>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}