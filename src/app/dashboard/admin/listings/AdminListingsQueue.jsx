"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { formatBDT, formatDate } from "@/lib/format";
import { apiRequest } from "@/lib/api";

const TABS = [
  ["pending", "Pending"],
  ["all", "All listings"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
  ["removed", "Removed"],
];

export default function AdminListingsQueue() {
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [listings, setListings] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "8" });
      if (status === "removed") params.set("removed", "true");
      else {
        params.set("removed", "false");
        params.set("status", status);
      }
      if (search.trim()) params.set("search", search.trim());
      params.set("sort", sort);
      const data = await apiRequest(`/api/listings/admin?${params.toString()}`);
      setListings(data.listings || []);
      setTotalPages(data.totalPages || 0);
    } catch (error) {
      toast.error(error?.message || "Could not load listings.");
    } finally {
      setLoading(false);
    }
  }, [page, search, sort, status]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const moderate = async (listing, action, nextStatus) => {
    const labels = {
      approved: "approve",
      rejected: "reject",
      remove: "remove",
    };
    if (action === "remove" && !window.confirm(`Remove “${listing.title}” from public view?`)) return;
    setWorkingId(listing._id);
    try {
      if (action === "review") {
        await apiRequest(`/api/listings/admin/${encodeURIComponent(listing._id)}/approval`, {
          method: "PATCH",
          body: { status: nextStatus },
        });
      } else if (action === "feature") {
        await apiRequest(`/api/listings/admin/${encodeURIComponent(listing._id)}/featured`, {
          method: "PATCH",
          body: { isFeatured: !listing.isFeatured },
        });
      } else {
        await apiRequest(`/api/listings/admin/${encodeURIComponent(listing._id)}`, { method: "DELETE" });
      }
      toast.success(action === "feature"
        ? listing.isFeatured ? "Listing unfeatured." : "Listing featured."
        : action === "review" ? `Listing ${nextStatus}.` : "Listing removed.");
      await loadListings();
    } catch (error) {
      toast.error(error?.message || `Could not ${labels[nextStatus] || action} this listing.`);
    } finally {
      setWorkingId("");
    }
  };

  return (
    <div className="mt-8">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.key === "Enter" && setPage(1)} className="input input-bordered w-full sm:max-w-sm" placeholder="Search listings" aria-label="Search listings" />
        <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className="select select-bordered" aria-label="Sort listings">
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="views">Most viewed</option>
        </select>
      </div>
      <div role="tablist" aria-label="Listing moderation filters" className="tabs tabs-boxed mb-6 w-fit flex-wrap bg-base-200">
        {TABS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={status === value}
            className={`tab ${status === value ? "tab-active" : ""}`}
            onClick={() => { setStatus(value); setPage(1); }}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3" aria-busy="true">{[1, 2, 3].map((item) => <div key={item} className="skeleton h-36 rounded-2xl" />)}</div>
      ) : listings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-base-300 bg-base-100 px-6 py-14 text-center">
          <h2 className="font-heading text-2xl font-semibold">No listings in this view.</h2>
          <p className="mt-2 text-sm text-base-content/60">New seller submissions will appear in the pending queue.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {listings.map((listing) => (
            <article key={listing._id} className="rounded-3xl border border-base-300 bg-base-100 p-5 sm:p-6">
              <div className="flex flex-col gap-5 lg:flex-row">
                <div className="h-48 shrink-0 overflow-hidden rounded-2xl bg-base-200 lg:w-56">
                  {listing.images?.[0] && <img src={listing.images[0]} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-xl font-semibold">{listing.title}</h2>
                    <span className="badge badge-outline capitalize">{listing.status}</span>
                    {listing.isRemoved && <span className="badge badge-error">Removed</span>}
                  </div>
                  <p className="mt-1 text-sm font-semibold text-primary">{formatBDT(listing.price)}</p>
                  <p className="mt-2 text-xs text-base-content/55">{listing.sellerName} · {listing.sellerEmail}</p>
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-base-content/70">{listing.description}</p>
                  <p className="mt-3 text-xs text-base-content/50">{listing.categorySlug.replaceAll("-", " ")} · {listing.location} · Submitted {formatDate(listing.createdAt)}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {listing.status === "pending" && !listing.isRemoved && (
                      <>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => moderate(listing, "review", "approved")} disabled={workingId === listing._id}>Approve</button>
                        <button type="button" className="btn btn-outline btn-error btn-sm" onClick={() => moderate(listing, "review", "rejected")} disabled={workingId === listing._id}>Reject</button>
                      </>
                    )}
                    {["approved", "active"].includes(listing.status) && !listing.isRemoved && (
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => moderate(listing, "feature")} disabled={workingId === listing._id}>
                        {listing.isFeatured ? "Unfeature" : "Feature"}
                      </button>
                    )}
                    {!listing.isRemoved && (
                      <button type="button" className="btn btn-ghost btn-sm text-error" onClick={() => moderate(listing, "remove")} disabled={workingId === listing._id}>
                        {workingId === listing._id ? "Saving..." : "Remove"}
                      </button>
                    )}
                  </div>
                </div>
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
