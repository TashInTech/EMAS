import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Password help" };

export default function ForgotPasswordPage() {
  return (
    <main className="auth-page">
      <section className="auth-card auth-card--notice">
        <Link href="/" className="auth-brand"><span className="brand__mark">E</span><strong>EMAS</strong></Link>
        <p className="eyebrow">Account support</p>
        <h1>Password reset setup pending</h1>
        <p className="auth-intro">A secure reset email sender has not been configured and tested yet. Password reset is unavailable for now; we will not pretend a reset email has been sent.</p>
        <Link className="button button--primary auth-submit" href="/login">Return to sign in</Link>
      </section>
    </main>
  );
}
