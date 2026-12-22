import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { GuestRegisterLink, SessionAction } from "@/components/auth/session-action";
import { categoryLabels, listingCategories } from "@/lib/marketplace/types";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__main">
        <div className="footer-brand-block">
          <Link href="/" className="brand brand--footer">
            <Image className="brand__badge" src="/EMAS BADGE.png" alt="" width={52} height={52} />
            <span className="brand__text">
              <strong>EMAS</strong>
              <small>Executive Motors &amp; Spare Parts Market</small>
            </span>
          </Link>
          <p>A Ugandan marketplace for mobility, parts and everyday journeys.</p>
        </div>
        <div>
          <h2>Explore</h2>
          <ul>
            <li><Link href="/listings">All listings</Link></li>
            {listingCategories.map((category) => (
              <li key={category}>
                <Link href={`/listings/${category}`}>{categoryLabels[category]}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>EMAS</h2>
          <ul>
            <li><SessionAction className="footer-session-action" /></li>
            <li><GuestRegisterLink className="footer-session-join">Create an account</GuestRegisterLink></li>
            <li><a href="tel:+256759258767">Call 0759 258 767</a></li>
            <li><a href="https://wa.me/256759258767">WhatsApp EMAS</a></li>
          </ul>
        </div>
      </div>
      <div className="site-footer__bottom">
        <span>© 2026 EMAS. All rights reserved.</span>
        <span className="footer-powered">
          Powered by <a href="https://www.portfolio.prestontash.com" target="_blank" rel="noopener noreferrer">TashInTech</a>
        </span>
        <a href="#top" className="footer-top-link">
          Back to top <ArrowUpRight aria-hidden="true" size={14} />
        </a>
      </div>
    </footer>
  );
}
