"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  FiArrowUpRight,
  FiBookOpen,
  FiCamera,
  FiHome,
  FiMonitor,
  FiPackage,
  FiShoppingBag,
  FiWatch,
} from "react-icons/fi";
import { apiRequest } from "@/lib/api";
import { formatBDT } from "@/lib/format";

const categoryIcons = [FiMonitor, FiHome, FiShoppingBag, FiBookOpen, FiCamera, FiWatch, FiPackage, FiShoppingBag];
const categoryTints = [
  "bg-[#e6eee8] text-[#174b3e]",
  "bg-[#f6ead7] text-[#9b641a]",
  "bg-[#f1e7e4] text-[#8b5548]",
  "bg-[#e6ebf0] text-[#496179]",
  "bg-[#e7ece5] text-[#536c49]",
  "bg-[#f4e7d9] text-[#9b5b2b]",
  "bg-[#eee6ed] text-[#765b77]",
  "bg-[#e9ede0] text-[#637142]",
];
const reasons = [
  { title: "Verified Sellers", text: "Seller accounts are reviewed and approved before they can start trading." },
  { title: "Moderated Listings", text: "Marketplace listings are checked by admins before they become public." },
  { title: "Secure Payments", text: "Stripe checkout and server-side payment verification protect transactions." },
  { title: "Community Reviews", text: "Buyers leave reviews after delivered, paid orders." },
  { title: "AI Shopping Assistant", text: "Find matching listings and get answers about buying and selling." },
];
const steps = [
  { number: "01", title: "Find a good thing", text: "Search the marketplace or explore categories." },
  { number: "02", title: "Check the details", text: "Review condition, location, photos, and price." },
  { number: "03", title: "Buy securely", text: "Place an order and complete checkout through Stripe." },
  { number: "04", title: "Pass it on", text: "Sellers ship the item; buyers confirm delivery and can leave a review." },
];

function SectionHeading({ eyebrow, title, copy, inverse = false }) {
  return (
    <div className="max-w-2xl">
      <p className={`text-xs font-bold uppercase tracking-[0.18em] ${inverse ? "text-white/70" : "text-secondary"}`}>{eyebrow}</p>
      <h2 className={`mt-3 font-heading text-3xl font-semibold sm:text-4xl ${inverse ? "text-primary-content" : ""}`}>{title}</h2>
      {copy && <p className={`mt-3 text-sm leading-6 ${inverse ? "text-white/70" : "text-base-content/65"}`}>{copy}</p>}
    </div>
  );
}

function Reveal({ children, className = "", delay = 0, reducedMotion }) {
  return (
    <motion.div
      className={className}
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: reducedMotion ? 0.01 : 0.42, delay: reducedMotion ? 0 : delay }}
    >
      {children}
    </motion.div>
  );
}

function FeaturedSkeletons() {
  return Array.from({ length: 4 }, (_, index) => (
    <div key={index} className="overflow-hidden rounded-2xl border border-base-300 bg-base-100">
      <div className="skeleton h-48 rounded-none" />
      <div className="space-y-3 p-4"><div className="skeleton h-4 w-3/4" /><div className="skeleton h-4 w-1/3" /></div>
    </div>
  ));
}

export default function HomeExperience() {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [categoryError, setCategoryError] = useState(false);
  const [featuredError, setFeaturedError] = useState(false);
  const [reviewError, setReviewError] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      apiRequest("/api/categories/popular", { auth: false }),
      apiRequest("/api/listings?featured=true&sort=popular&page=1&limit=8", { auth: false }),
      apiRequest("/api/reviews/featured", { auth: false }),
    ]).then(([categoryResult, listingResult, reviewResult]) => {
      if (!active) return;
      if (categoryResult.status === "fulfilled") setCategories(categoryResult.value.categories || []);
      else setCategoryError(true);
      if (listingResult.status === "fulfilled") setFeatured(listingResult.value.listings || []);
      else setFeaturedError(true);
      if (reviewResult.status === "fulfilled") setReviews(reviewResult.value.reviews || []);
      else setReviewError(true);
      setLoadingCategories(false);
      setLoadingFeatured(false);
    });
    return () => { active = false; };
  }, []);

  return (
    <div>
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <SectionHeading eyebrow="Start somewhere good" title="Find your kind of thing." copy="From a useful everyday upgrade to an unexpected little treasure, browse by what you love." />
          <Link href="/categories" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">All categories <FiArrowUpRight aria-hidden="true" /></Link>
        </div>
        {loadingCategories ? (
          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Loading popular categories">{Array.from({ length: 8 }, (_, index) => <div key={index} className="skeleton h-[76px] rounded-2xl" />)}</div>
        ) : categoryError ? <p className="mt-8 rounded-2xl border border-error/30 bg-error/5 p-5 text-sm">Popular categories couldn’t be loaded. Please try again later.</p> : categories.length ? (
          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category, index) => {
              const Icon = categoryIcons[index % categoryIcons.length];
              return (
                <Reveal key={category._id} delay={index * 0.035} reducedMotion={reducedMotion}>
                  <Link href={`/listings?category=${encodeURIComponent(category.slug)}`} className="group flex h-full items-center gap-4 rounded-2xl border border-base-300/80 bg-base-100 p-4 transition hover:-translate-y-1 hover:border-primary/25 hover:shadow-lg hover:shadow-primary/5">
                    {category.image ? (
                      <img src={category.image} alt="" className="h-12 w-12 shrink-0 rounded-2xl object-cover" />
                    ) : (
                      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${categoryTints[index % categoryTints.length]}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
                    )}
                    <span className="min-w-0"><span className="block font-heading text-sm font-semibold">{category.name}</span><span className="mt-1 block text-xs text-base-content/55">{category.description || "Browse local finds"}</span></span>
                    <FiArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-base-content/35 transition group-hover:text-primary" aria-hidden="true" />
                  </Link>
                </Reveal>
              );
            })}
          </div>
        ) : <p className="mt-8 rounded-2xl border border-base-300 bg-base-100 p-5 text-sm text-base-content/65">Categories are temporarily unavailable. Browse all <Link href="/listings" className="font-semibold text-primary underline">current listings</Link>.</p>}
      </section>

      <section className="border-y border-base-300 bg-[#f0eee4]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <SectionHeading eyebrow="Picked for another go" title="Featured finds." copy="A changing selection of listings featured by the Bechedaw team." />
            <Link href="/listings" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">Browse everything <FiArrowUpRight aria-hidden="true" /></Link>
          </div>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {loadingFeatured ? <FeaturedSkeletons /> : featuredError ? <p className="col-span-full rounded-2xl border border-error/30 bg-error/5 p-5 text-sm">Featured listings couldn’t be loaded. Please try again later.</p> : featured.length ? featured.map((listing, index) => {
              const image = listing.images?.[0];
              return (
                <Reveal key={listing._id} delay={index * 0.04} reducedMotion={reducedMotion}>
                  <Link href={`/listings/${listing._id}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 transition hover:-translate-y-1 hover:shadow-lg">
                    <div className="aspect-[4/3] overflow-hidden bg-base-200">
                      {image ? <img src={image} alt={listing.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-sm text-base-content/45">Image unavailable</div>}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <p className="text-[11px] font-bold uppercase tracking-widest text-secondary">{listing.categorySlug?.replaceAll("-", " ")}</p>
                      <p className="truncate font-heading font-semibold">{listing.title}</p>
                      <p className="mt-2 font-semibold text-primary">{formatBDT(listing.price)}</p>
                      {listing.description && <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-base-content/60">{listing.description}</p>}
                      <p className="mt-2 text-xs capitalize text-base-content/55">{listing.condition} · {listing.location}</p>
                      <span className="btn btn-outline btn-xs mt-4 rounded-full">View details</span>
                    </div>
                  </Link>
                </Reveal>
              );
            }) : <p className="col-span-full rounded-2xl border border-dashed border-base-300 bg-base-100 p-8 text-center text-sm text-base-content/60">No listings have been featured yet. Check back soon or browse the marketplace.</p>}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <SectionHeading eyebrow="A few simple steps" title="How Bechedaw works." copy="A straightforward way to find something useful or give a good item a new home." />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => <Reveal key={step.number} delay={index * 0.05} reducedMotion={reducedMotion}><article className="h-full border-t border-primary/25 pt-5"><p className="font-heading text-sm font-bold text-accent">{step.number}</p><h3 className="mt-3 font-heading text-xl font-semibold">{step.title}</h3><p className="mt-2 text-sm leading-6 text-base-content/65">{step.text}</p></article></Reveal>)}
        </div>
      </section>

      <section className="border-y border-base-300 bg-primary text-primary-content">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <SectionHeading eyebrow="Why Bechedaw" title="A marketplace with a little more meaning." copy="Local finds, clear details, and a second life for things that still have plenty to give." inverse />
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {reasons.map((reason, index) => <Reveal key={reason.title} delay={index * 0.05} reducedMotion={reducedMotion}><article className="h-full border-t border-white/25 pt-5"><p className="font-heading text-sm font-bold text-accent">0{index + 1}</p><h3 className="mt-4 font-heading text-xl font-semibold">{reason.title}</h3><p className="mt-2 max-w-xs text-sm leading-6 text-white/70">{reason.text}</p></article></Reveal>)}
          </div>
        </div>
      </section>

      {!reviewError && reviews.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <SectionHeading eyebrow="From the community" title="Real notes from real orders." copy="Reviews are shared by buyers after an order is delivered." />
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {reviews.map((review, index) => <Reveal key={review._id} delay={index * 0.05} reducedMotion={reducedMotion}><figure className="h-full rounded-2xl border border-base-300 bg-base-100 p-5"><p className="text-sm leading-6">“{review.comment}”</p><figcaption className="mt-5 border-t border-base-300 pt-4"><p className="font-semibold">{review.buyerName}</p><p className="mt-1 text-xs text-base-content/55">{review.rating}/5 · {review.listingTitle}</p></figcaption></figure></Reveal>)}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
        <div className="flex flex-col items-start justify-between gap-8 rounded-[2rem] bg-[#e6ede7] p-7 sm:p-10 md:flex-row md:items-center lg:p-14">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Have something good?</p>
            <h2 className="mt-3 font-heading text-3xl font-semibold sm:text-4xl">Someone else might be looking for it.</h2>
            <p className="mt-3 text-sm leading-6 text-base-content/65">Give your well-loved things a new home and make somebody’s day.</p>
          </div>
          <Link href="/become-seller" className="btn btn-primary rounded-full px-6">Start selling <FiArrowUpRight aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  );
}
