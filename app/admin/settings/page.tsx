import Link from "next/link";
import { requireAdmin } from "@/lib/auth/authorization";
import { AdminShell } from "@/components/marketplace/admin-shell";

export const instant = false;

export default async function AdminSettingsPage() {
  const session = await requireAdmin("/admin/settings");
  const firstName = session.user.name.split(" ")[0] || "Admin";
  const user = session.user as typeof session.user & { role?: string; email?: string };

  return (
    <AdminShell totalCount={0} userName={session.user.name} firstName={firstName}>
      <div className="admin-content">
        <div className="admin-title-row">
          <div>
            <h1>Settings</h1>
            <p>Configure EMAS marketplace preferences and admin account.</p>
          </div>
          <span className="admin-date">⚙️ &nbsp; Marketplace settings</span>
        </div>

        <div className="admin-dashboard-grid">
          <section className="admin-panel">
            <div className="admin-panel__heading"><div><h2>Account</h2><p>Your admin profile details</p></div></div>
            <div className="admin-panel__fields">
              <div className="admin-setting-row"><span>Name</span><b>{user.name}</b></div>
              <div className="admin-setting-row"><span>Email</span><b>{user.email}</b></div>
              <div className="admin-setting-row"><span>Role</span><b>{user.role || "admin"}</b></div>
            </div>
          </section>

          <section className="admin-panel">
            <div className="admin-panel__heading"><div><h2>Marketplace</h2><p>EMAS configuration</p></div></div>
            <div className="admin-panel__fields">
              <div className="admin-setting-row"><span>Marketplace name</span><b>EMAS — Executive Motors &amp; Spare Parts Market</b></div>
              <div className="admin-setting-row"><span>Location</span><b>Uganda</b></div>
              <div className="admin-setting-row"><span>Currency</span><b>UGX</b></div>
              <div className="admin-setting-row"><span>Support contact</span><b>+256 759 258 767</b></div>
            </div>
          </section>

          <section className="admin-panel">
            <div className="admin-panel__heading"><div><h2>Notifications</h2><p>Contact preferences</p></div></div>
            <div className="admin-panel__fields">
              <label className="admin-setting-toggle">
                <input type="checkbox" defaultChecked />
                Email alerts for new seller submissions
              </label>
              <label className="admin-setting-toggle">
                <input type="checkbox" defaultChecked />
                WhatsApp alerts for pending approvals
              </label>
              <label className="admin-setting-toggle">
                <input type="checkbox" />
                Daily marketplace summary
              </label>
            </div>
          </section>

          <section className="admin-panel">
            <div className="admin-panel__heading"><div><h2>Security</h2><p>Admin session and access</p></div></div>
            <div className="admin-panel__fields">
              <div className="admin-setting-row"><span>Session</span><b>Active</b></div>
              <div className="admin-setting-row"><span>Last sign-in</span><b>Just now</b></div>
              <Link href="/api/auth/sign-out" className="button button--destructive" style={{ marginTop: 10 }}>Sign out</Link>
            </div>
          </section>
        </div>
      </div>
    </AdminShell>
  );
}