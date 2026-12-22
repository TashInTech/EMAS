"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, BadgeCheck, CarFront, Wrench } from "lucide-react";
import { CategorySection } from "@/components/marketplace/category-section";
import { categoryLabels, listingCategories, type Listing } from "@/lib/marketplace/types";

const heroImages = [
  { src: "/listingImages/cars/Toyota%20Hilux%20Double%20Cabin.jpeg", alt: "Toyota Hilux double-cabin pickup truck", label: "Cars" },
  { src: "/listingImages/motocycles/Bajaj%20Boxer.jpeg", alt: "Black commuter motorcycle", label: "Motorcycles" },
  { src: "/listingImages/bicycles/Mountain%20Bikes.jpeg", alt: "Black mountain bicycle", label: "Bicycles" },
  { src: "/listingImages/tuktuk/Piaggio%20Ape.jpeg", alt: "Three-wheeled passenger vehicle", label: "Tuk-tuks" },
  { src: "/listingImages/spareparts/Alloy%20Wheels%20and%20Tyres.jpeg", alt: "Alloy wheel and tyre", label: "Spare parts" },
];

export function HomeMarketplace() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/listings", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load marketplace listings");
        const result = (await response.json()) as { listings: Listing[] };
        setListings(result.listings);
      })
      .catch((fetchError: unknown) => {
        if (fetchError instanceof Error && fetchError.name === "AbortError") return;
        setError(true);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  return (
    <>
      <section className="hero" id="top">
        <div className="hero__copy">
          <p className="eyebrow eyebrow--light">Made for the road ahead</p>
          <h1 className="hero__brand-word">EMAS</h1>
          <h2 className="hero__headline">Find your next move.</h2>
          <p className="hero__lead">
            A better place to discover vehicles and the parts that keep you moving, right here in Uganda.
          </p>
          <div className="hero__actions">
            <Link href="/listings" className="button button--lime">
              Explore marketplace <ArrowRight aria-hidden="true" size={17} />
            </Link>
            <Link href="/seller/new" className="hero__sell-link button button--glow">
              Sell your item here <ArrowRight size={17} />
            </Link>
          </div>
          <div className="hero__trust">
            <span><BadgeCheck aria-hidden="true" size={17} /> Browse freely</span>
            <span><Wrench aria-hidden="true" size={17} /> Five useful categories</span>
          </div>
        </div>
        <div className="hero-gallery" aria-label="Explore five EMAS marketplace categories">
          {heroImages.map((item, index) => (
            <div className={`hero-gallery__tile${index === heroImages.length - 1 ? " hero-gallery__tile--wide" : ""}`} key={item.label}>
              <Image src={item.src} alt={item.alt} fill priority={index === 0} sizes="(max-width: 640px) 92vw, (max-width: 900px) 45vw, 24vw" className="hero-gallery__image" />
              <span>{item.label}</span>
            </div>
          ))}
          <span className="hero-gallery__caption"><ArrowDown aria-hidden="true" size={14} /> Local finds, one marketplace</span>
        </div>
      </section>

      <section className="value-strip" aria-label="Marketplace highlights">
        <div><CarFront aria-hidden="true" /><strong>Vehicles for every journey</strong><span>Cars, bikes and tuk-tuks</span></div>
        <div><Wrench aria-hidden="true" /><strong>Parts for the work ahead</strong><span>Explore useful spares</span></div>
        <div><BadgeCheck aria-hidden="true" /><strong>Built around choice</strong><span>Individual and business sellers</span></div>
      </section>

      <main className="home-content">
        <div className="market-intro">
          <div>
            <p className="eyebrow">The EMAS marketplace</p>
            <h2>Good things are<br />on the move.</h2>
          </div>
          <p>Explore vehicles, motorcycles, bicycles, tuk-tuks and the parts that keep you moving.</p>
        </div>
        {loading && <div className="loading-state" role="status">Loading EMAS listings…</div>}
        {error && <div className="error-state" role="alert">Listings could not be loaded. Please refresh to try again.</div>}
        {!loading && !error && listingCategories.map((category) => (
          <CategorySection
            key={category}
            category={category}
            title={categoryLabels[category]}
            listings={listings.filter((listing) => listing.category === category).slice(0, 4)}
          />
        ))}
      </main>
    </>
  );
}
