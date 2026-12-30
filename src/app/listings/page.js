import Link from "next/link";
import { FiSearch } from "react-icons/fi";
import { fetchCategories, fetchListings } from "@/lib/marketplace-server";
import ListingCard from "./ListingCard";

export const dynamic = "force-dynamic";

const CONDITIONS = [
  ["", "Any condition"],
  ["new", "New"],
  ["like-new", "Like new"],
  ["used", "Used"],
  ["refurbished", "Refurbished"],
];
const SORTS = [
  ["newest", "Newest"],
  ["popular", "Most popular"],
  ["price_asc", "Price: low to high"],
  ["price_desc", "Price: high to low"],
];

function valueOf(searchParams, key) {
  const value = searchParams?.[key];
  return Array.isArray(value) ? value[0] || "" : typeof value === "string" ? value : "";
}

function pageHref(searchParams, page) {
  const params = new URLSearchParams();
  for (const key of ["search", "category", "minPrice", "maxPrice", "condition", "location", "sort"]) {
    const value = valueOf(searchParams, key);
    if (value) params.set(key, value);
  }
  params.set("page", String(page));
  return `/listings?${params.toString()}`;
}

export default async function ListingsPage({ searchParams }) {
  const filters = await searchParams;
  const page = valueOf(filters, "page") || "1";
  const [results, categories] = await Promise.all([
    fetchListings({
      search: valueOf(filters, "search"),
      category: valueOf(filters, "category"),
      minPrice: valueOf(filters, "minPrice"),
      maxPrice: valueOf(filters, "maxPrice"),
      condition: valueOf(filters, "condition"),
      location: valueOf(filters, "location"),
      sort: valueOf(filters, "sort") || "newest",
      page,
    }),
    fetchCategories(),
  ]);
  const categoryNames = new Map(categories.map((category) => [category.slug, category.name]));
  const currentPage = Number(results.page) || 1;
  const totalPages = Number(results.totalPages) || 0;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Browse the marketplace</p>
      <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-heading text-4xl font-semibold sm:text-5xl">Find a good thing.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-base-content/65">Thoughtful local finds, ready for a new home.</p>
        </div>
        <p className="text-sm text-base-content/55">{results.total} {results.total === 1 ? "listing" : "listings"}</p>
      </div>

      <form action="/listings" method="GET" className="mt-8 rounded-3xl border border-base-300 bg-base-100 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="form-control sm:col-span-2">
            <span className="label-text mb-1.5 text-xs font-semibold">Search listings</span>
            <span className="input input-bordered flex items-center gap-2">
              <FiSearch className="shrink-0 text-base-content/45" aria-hidden="true" />
              <input name="search" type="search" defaultValue={valueOf(filters, "search")} placeholder="Title or description" className="grow" />
            </span>
          </label>
          <label className="form-control">
            <span className="label-text mb-1.5 text-xs font-semibold">Category</span>
            <select name="category" defaultValue={valueOf(filters, "category")} className="select select-bordered w-full">
              <option value="">All categories</option>
              {categories.map((category) => <option key={category._id} value={category.slug}>{category.name}</option>)}
            </select>
          </label>
          <label className="form-control">
            <span className="label-text mb-1.5 text-xs font-semibold">Condition</span>
            <select name="condition" defaultValue={valueOf(filters, "condition")} className="select select-bordered w-full">
              {CONDITIONS.map(([value, label]) => <option key={value || "any"} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="form-control">
            <span className="label-text mb-1.5 text-xs font-semibold">Minimum price (BDT)</span>
            <input name="minPrice" type="number" min="0" step="1" defaultValue={valueOf(filters, "minPrice")} className="input input-bordered w-full" />
          </label>
          <label className="form-control">
            <span className="label-text mb-1.5 text-xs font-semibold">Maximum price (BDT)</span>
            <input name="maxPrice" type="number" min="0" step="1" defaultValue={valueOf(filters, "maxPrice")} className="input input-bordered w-full" />
          </label>
          <label className="form-control">
            <span className="label-text mb-1.5 text-xs font-semibold">Location</span>
            <input name="location" type="search" defaultValue={valueOf(filters, "location")} placeholder="City or neighborhood" className="input input-bordered w-full" />
          </label>
          <label className="form-control">
            <span className="label-text mb-1.5 text-xs font-semibold">Sort by</span>
            <select name="sort" defaultValue={valueOf(filters, "sort") || "newest"} className="select select-bordered w-full">
              {SORTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="submit" className="btn btn-primary rounded-full px-6">Apply filters</button>
          <Link href="/listings" className="btn btn-ghost rounded-full">Clear all</Link>
        </div>
      </form>

      {results.listings.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-base-300 bg-base-100 px-6 py-16 text-center">
          <h2 className="font-heading text-2xl font-semibold">No listings match those filters.</h2>
          <p className="mt-2 text-sm text-base-content/60">Try a different search or clear some filters to see more finds.</p>
          <Link href="/listings" className="btn btn-primary mt-6 rounded-full px-6">Show all listings</Link>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {results.listings.map((listing) => (
              <ListingCard key={listing._id} listing={listing} categoryName={categoryNames.get(listing.categorySlug)} />
            ))}
          </div>
          {totalPages > 1 && (
            <nav aria-label="Listings pages" className="mt-10 flex items-center justify-center gap-3">
              <Link
                href={pageHref(filters, Math.max(1, currentPage - 1))}
                aria-disabled={currentPage <= 1}
                className={`btn btn-outline btn-sm rounded-full ${currentPage <= 1 ? "pointer-events-none opacity-40" : ""}`}
              >
                Previous
              </Link>
              <span className="px-2 text-sm text-base-content/60">Page {currentPage} of {totalPages}</span>
              <Link
                href={pageHref(filters, Math.min(totalPages, currentPage + 1))}
                aria-disabled={currentPage >= totalPages}
                className={`btn btn-outline btn-sm rounded-full ${currentPage >= totalPages ? "pointer-events-none opacity-40" : ""}`}
              >
                Next
              </Link>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
