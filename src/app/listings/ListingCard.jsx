import Link from "next/link";
import { FiMapPin } from "react-icons/fi";
import { formatBDT } from "@/lib/format";

export default function ListingCard({ listing, categoryName }) {
  const image = listing.images?.[0];
  return (
    <article className="group overflow-hidden rounded-3xl border border-base-300 bg-base-100 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5">
      <Link href={`/listings/${listing._id}`} prefetch={false} className="block">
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
        <div className="p-5">
          <p className="text-xs font-bold uppercase tracking-widest text-secondary">{categoryName || listing.categorySlug}</p>
          <h2 className="mt-2 line-clamp-2 min-h-12 font-heading text-lg font-semibold leading-6">{listing.title}</h2>
          <p className="mt-3 font-heading text-xl font-bold text-primary">{formatBDT(listing.price)}</p>
          <div className="mt-4 flex items-center justify-between gap-3 text-xs text-base-content/55">
            <span className="inline-flex min-w-0 items-center gap-1.5 truncate"><FiMapPin aria-hidden="true" />{listing.location}</span>
            <span className="shrink-0 capitalize">{listing.condition?.replace("-", " ")}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
