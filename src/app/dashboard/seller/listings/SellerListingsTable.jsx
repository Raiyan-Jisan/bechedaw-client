"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { formatBDT, formatDate } from "@/lib/format";
import { apiRequest } from "@/lib/api";

const statusClass = {
  approved: "badge-success",
  active: "badge-success",
  pending: "badge-warning",
  rejected: "badge-error",
  sold: "badge-ghost",
};

export default function SellerListingsTable() {
  const [listings, setListings] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState("");

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest(`/api/listings/mine?page=${page}&limit=8`);
      setListings(data.listings || []);
      setTotalPages(data.totalPages || 0);
    } catch (error) {
      toast.error(error?.message || "Could not load your listings.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const removeListing = async (listing) => {
    if (!window.confirm(`Delete “${listing.title}”? Listings with orders will be archived to preserve order history.`)) return;
    setWorkingId(listing._id);
    try {
      const result = await apiRequest(`/api/listings/${encodeURIComponent(listing._id)}`, { method: "DELETE" });
      toast.success(result.message || "Listing deleted.");
      await loadListings();
    } catch (error) {
      toast.error(error?.message || "Could not delete this listing.");
    } finally {
      setWorkingId("");
    }
  };

  if (loading) {
    return <div className="mt-8 space-y-3" aria-busy="true">{[1, 2, 3].map((item) => <div key={item} className="skeleton h-32 rounded-2xl" />)}</div>;
  }

  return (
    <div className="mt-8">
      {listings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-base-300 bg-base-100 px-6 py-14 text-center">
          <h2 className="font-heading text-2xl font-semibold">Your shop is ready for its first listing.</h2>
          <p className="mt-2 text-sm text-base-content/60">Add a good find and we’ll review it before it appears in Browse.</p>
          <Link href="/dashboard/seller/listings/create" className="btn btn-primary mt-6 rounded-full px-6">Create a listing</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {listings.map((listing) => (
            <article key={listing._id} className="flex flex-col gap-4 rounded-2xl border border-base-300 bg-base-100 p-4 sm:flex-row sm:items-center sm:p-5">
              <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-base-200 sm:w-32">
                {listing.images?.[0] && <img src={listing.images[0]} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate font-heading text-lg font-semibold">{listing.title}</h2>
                  <span className={`badge ${statusClass[listing.status] || "badge-ghost"} capitalize`}>{listing.status}</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-primary">{formatBDT(listing.price)}</p>
                <p className="mt-1 text-xs text-base-content/55">{listing.categorySlug.replaceAll("-", " ")} · {listing.views || 0} views · Created {formatDate(listing.createdAt)} · Updated {formatDate(listing.updatedAt)}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                {listing.status !== "sold" && (
                  <Link href={`/dashboard/seller/listings/${listing._id}/edit`} className="btn btn-outline btn-sm">Edit</Link>
                )}
                <button type="button" className="btn btn-ghost btn-sm text-error" onClick={() => removeListing(listing)} disabled={workingId === listing._id}>
                  {workingId === listing._id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page <= 1}>Previous</button>
          <span className="text-sm text-base-content/60">Page {page} of {totalPages}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setPage((value) => Math.min(totalPages, value + 1))} disabled={page >= totalPages}>Next</button>
        </div>
      )}
    </div>
  );
}
