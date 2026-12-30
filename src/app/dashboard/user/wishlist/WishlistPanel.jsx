"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { formatBDT } from "@/lib/format";
import { apiRequest } from "@/lib/api";

export default function WishlistPanel() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest("/api/wishlist");
      setListings(data.listings || []);
    } catch (error) {
      toast.error(error?.message || "Could not load your wishlist.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const remove = async (listing) => {
    try {
      await apiRequest(`/api/wishlist/${encodeURIComponent(listing._id)}`, { method: "DELETE" });
      setListings((current) => current.filter((item) => item._id !== listing._id));
      toast.success("Removed from wishlist.");
    } catch (error) {
      toast.error(error?.message || "Could not remove this listing.");
    }
  };

  if (loading) {
    return <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">{[1, 2, 3].map((item) => <div key={item} className="skeleton aspect-[4/5] rounded-3xl" />)}</div>;
  }
  if (listings.length === 0) {
    return (
      <div className="mt-8 rounded-3xl border border-dashed border-base-300 bg-base-100 px-6 py-14 text-center">
        <h2 className="font-heading text-2xl font-semibold">Your wishlist is empty.</h2>
        <p className="mt-2 text-sm text-base-content/60">Save a listing to keep it close while you decide.</p>
        <Link href="/listings" className="btn btn-primary mt-6 rounded-full px-6">Explore listings</Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((listing) => (
        <article key={listing._id} className="overflow-hidden rounded-3xl border border-base-300 bg-base-100">
          <Link href={`/listings/${listing._id}`} prefetch={false} className="block">
            <div className="aspect-[4/3] overflow-hidden bg-base-200">
              {listing.images?.[0] && <img src={listing.images[0]} alt={listing.title} className="h-full w-full object-cover" />}
            </div>
            <div className="p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-secondary">{listing.categorySlug.replaceAll("-", " ")}</p>
              <h2 className="mt-2 line-clamp-2 font-heading text-lg font-semibold">{listing.title}</h2>
              <p className="mt-3 font-heading text-xl font-bold text-primary">{formatBDT(listing.price)}</p>
            </div>
          </Link>
          <div className="px-5 pb-5">
            <button type="button" className="btn btn-outline btn-sm rounded-full" onClick={() => remove(listing)}>Remove</button>
          </div>
        </article>
      ))}
    </div>
  );
}
