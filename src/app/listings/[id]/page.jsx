import Link from "next/link";
import { notFound } from "next/navigation";
import { FiMapPin, FiEye } from "react-icons/fi";
import { fetchListing } from "@/lib/marketplace-server";
import { formatBDT, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ListingDetailPage({ params }) {
  const { id } = await params;
  let data;
  try {
    data = await fetchListing(id);
  } catch (error) {
    if (error.status === 404) notFound();
    throw error;
  }
  const { listing, seller } = data;
  const images = listing.images || [];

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
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
