import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchCategory, fetchListings } from "@/lib/marketplace-server";
import ListingCard from "@/app/listings/ListingCard";

export const dynamic = "force-dynamic";

export default async function CategoryDetailPage({ params }) {
  const { id } = await params;
  let category;
  try {
    category = await fetchCategory(id);
  } catch (error) {
    if (error.status === 404) notFound();
    throw error;
  }
  const results = await fetchListings({ category: category.slug });

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <Link href="/categories" className="text-sm font-semibold text-primary hover:underline">← All categories</Link>
      <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-secondary">Category</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold sm:text-5xl">{category.name}</h1>
      {category.description && <p className="mt-3 max-w-2xl text-sm leading-6 text-base-content/65">{category.description}</p>}
      {results.listings.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-base-300 bg-base-100 px-6 py-14 text-center">
          <h2 className="font-heading text-2xl font-semibold">No listings in this category yet.</h2>
          <p className="mt-2 text-sm text-base-content/60">Browse everything else while sellers add new finds.</p>
          <Link href="/listings" className="btn btn-primary mt-6 rounded-full px-6">Browse all listings</Link>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {results.listings.map((listing) => (
              <ListingCard key={listing._id} listing={listing} categoryName={category.name} />
            ))}
          </div>
          {results.totalPages > 1 && (
            <Link href={`/listings?category=${encodeURIComponent(category.slug)}`} className="btn btn-outline mt-8 rounded-full">
              See all {results.total} listings
            </Link>
          )}
        </>
      )}
    </section>
  );
}
