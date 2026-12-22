import Image from "next/image";
import Link from "next/link";
import { CartLink } from "@/components/marketplace/cart-actions";
import { MarketplaceSearch } from "@/components/marketplace/marketplace-search";
import { SessionAction } from "@/components/auth/session-action";
import { categoryLabels, listingCategories } from "@/lib/marketplace/types";
import { LayoutGrid, CarFront, Bike, Truck, Save } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header__top">
        <Link href="/" className="brand" aria-label="EMAS home">
          <Image className="brand__badge" src="/EMAS BADGE.png" alt="" width={60} height={60} priority />
          <span className="brand__text">
            <strong>EMAS</strong>
            <small>Executive Motors &amp; Spare Parts Market</small>
          </span>
        </Link>
        <MarketplaceSearch />
        <div className="header-tools">
          <CartLink />
          <SessionAction className="header-account" />
        </div>
      </div>
      <nav className="site-nav" aria-label="Marketplace categories">
        <div className="site-nav__inner">
          <Link href="/listings"><LayoutGrid size={16} aria-hidden="true" /><span className="nav-link-label">Browse all</span></Link>
          {listingCategories.map((category) => {
            let icon;
            if (category === "cars") icon = <CarFront size={16} aria-hidden="true" />;
            else if (category === "motorcycles") icon = <Bike size={16} aria-hidden="true" />;
            else if (category === "bicycles") icon = <Bike size={16} aria-hidden="true" />;
            else if (category === "tuktuks") icon = <Truck size={16} aria-hidden="true" />;
            else icon = <Save size={16} aria-hidden="true" />;
            return (
              <Link key={category} href={`/listings/${category}`}>{icon}<span className="nav-link-label">{categoryLabels[category]}</span></Link>
            );
          })}
          <Link className="site-nav__sell button button--glow" href="/seller/new">Sell your item here</Link>
        </div>
      </nav>
    </header>
  );
}
