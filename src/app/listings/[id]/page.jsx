import Link from "next/link";
import { notFound } from "next/navigation";
import { FiMapPin, FiEye } from "react-icons/fi";
import { fetchListing, fetchListingReviews } from "@/lib/marketplace-server";
import { formatBDT, formatDate } from "@/lib/format";
import { getServerUser } from "@/lib/auth-server";
import WishlistButton from "./WishlistButton";

export const dynamic = "force-dynamic";

export default async function ListingDetailPage({ params }) {
  const { id } = await params;
  const user = await getServerUser();
  let data;
  try {
    data = await fetchListing(id);
  } catch (error) {
    if (error.status === 404) notFound();
    throw error;
  }
  const { listing, seller, sellerRating } = data;
  const images = listing.images || [];
  const reviewData = await fetchListingReviews(listing._id);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Link href="/listings" className="text-sm font-semibold text-primary hover:underline">← Back to listings</Link>
      <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(300px,0.7fr)]">
        <div>
          <div className="grid gap-3 sm:grid-cols-2">
            {images.map((image, index) => (
              <div key={`${image}-${index}`} className={`overflow-hidden rounded-3xl bg-base-200 ${index === 0 ? "sm:col-span-2" : ""}`}>
                <img
                  src={image}
                  alt={`${listing.title} photo ${index + 1}`}
                  className={`w-full object-cover ${index === 0 ? "aspect-[16/10]" : "aspect-[4/3]"}`}
                />
              </div>
            ))}
            {images.length === 0 && <div className="skeleton aspect-[16/10] rounded-3xl" />}
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">{listing.categorySlug.replaceAll("-", " ")}</p>
          <h1 className="mt-3 font-heading text-3xl font-semibold sm:text-4xl">{listing.title}</h1>
          <p className="mt-5 font-heading text-3xl font-bold text-primary">{formatBDT(listing.price)}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="badge badge-outline capitalize">{listing.condition?.replace("-", " ")}</span>
            {listing.isFeatured && <span className="badge badge-warning">Featured</span>}
          </div>
          <div className="mt-5 flex flex-wrap gap-4 text-sm text-base-content/60">
            <span className="inline-flex items-center gap-2"><FiMapPin aria-hidden="true" />{listing.location}</span>
            <span className="inline-flex items-center gap-2"><FiEye aria-hidden="true" />{listing.views} views</span>
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            {user?.role !== "admin" && (
              <>
                <Link href={`/checkout/${listing._id}`} className="btn btn-primary rounded-full px-7">Buy now</Link>
                <WishlistButton listingId={listing._id} />
              </>
            )}
          </div>
          <div className="my-7 h-px bg-base-300" />
          <h2 className="font-heading text-xl font-semibold">About this find</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-base-content/70">{listing.description}</p>
          <p className="mt-4 text-xs text-base-content/50">Listed {formatDate(listing.createdAt)}</p>

          <div className="mt-8 rounded-3xl border border-base-300 bg-base-100 p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-secondary">Seller</p>
            <div className="mt-4 flex items-center gap-3">
              {seller.profileImage ? (
                <img src={seller.profileImage} alt="" className="h-12 w-12 rounded-full object-cover" />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 font-heading font-bold text-primary">
                  {(seller.name || "S").slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate font-semibold">{seller.businessName || seller.name}</p>
                {seller.businessName && <p className="mt-0.5 text-xs text-base-content/55">{seller.name}</p>}
                <p className="mt-1 text-xs font-semibold text-accent">
                  {sellerRating?.count ? `${sellerRating.average.toFixed(1)} / 5 · ${sellerRating.count} ${sellerRating.count === 1 ? "review" : "reviews"}` : "No seller reviews yet"}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
      <section className="mt-14 border-t border-base-300 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">From real buyers</p>
            <h2 className="mt-2 font-heading text-2xl font-semibold">Reviews</h2>
          </div>
          {reviewData.total > 0 && (
            <p className="text-sm text-base-content/60">
              {reviewData.total} {reviewData.total === 1 ? "review" : "reviews"}
            </p>
          )}
        </div>
        {reviewData.reviews.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-dashed border-base-300 p-6 text-sm text-base-content/60">No buyer reviews yet.</p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {reviewData.reviews.map((review) => (
              <article key={review._id} className="rounded-2xl border border-base-300 bg-base-100 p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">{review.buyerName}</h3>
                  <span className="badge badge-warning">{review.rating} / 5</span>
                </div>
                {review.comment && <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-base-content/70">{review.comment}</p>}
                <p className="mt-3 text-xs text-base-content/50">{formatDate(review.createdAt)}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
