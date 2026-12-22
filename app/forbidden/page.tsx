import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Access restricted" };

export default function ForbiddenPage() {
  return (
    <main className="auth-page">
      <section className="auth-card auth-card--notice">
        <p className="eyebrow">Access restricted</p>
        <h1>This area is not available to your account</h1>
        <p className="auth-intro">Your account does not have permission to view this page. If you think this is an error, contact the EMAS owner through the official support channel.</p>
        <Link className="button button--primary auth-submit" href="/">Return to the marketplace</Link>
      </section>
    </main>
  );
}
