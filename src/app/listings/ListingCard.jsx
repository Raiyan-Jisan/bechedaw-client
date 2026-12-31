import Link from "next/link";
import { FiMapPin } from "react-icons/fi";
import { formatBDT } from "@/lib/format";

export default function ListingCard({ listing, categoryName }) {
  const image = listing.images?.[0];
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-base-300 bg-base-100 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5">
      <Link href={`/listings/${listing._id}`} prefetch={false} className="flex h-full flex-col">
        <div className="relative aspect-[4/3] overflow-hidden bg-base-200">
          {image ? (
            <img src={image} alt={listing.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          ) : (
            <div className="skeleton h-full w-full rounded-none" />
          )}
          {listing.isFeatured && (
            <span className="absolute left-3 top-3 rounded-full bg-accent px-3 py-1 text-[11px] font-bold text-accent-content">Featured</span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-secondary">{categoryName || listing.categorySlug}</p>
          <h2 className="mt-2 line-clamp-2 min-h-12 font-heading text-lg font-semibold leading-6">{listing.title}</h2>
          <p className="mt-3 font-heading text-xl font-bold text-primary">{formatBDT(listing.price)}</p>
          {listing.description && <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-base-content/65">{listing.description}</p>}
          <span className="mt-4 mb-2 inline-flex w-fit rounded-full bg-base-200 px-3 py-1 text-xs font-semibold capitalize">{listing.condition?.replace("-", " ")}</span>
          <div className="mt-4 flex items-center justify-between gap-3 text-xs text-base-content/55">
            <span className="inline-flex min-w-0 items-center gap-1.5 truncate"><FiMapPin aria-hidden="true" />{listing.location}</span>
          </div>
          <span className="btn btn-outline btn-sm mt-5 w-full rounded-full">View details</span>
        </div>
      </Link>
    </article>
  );
}
