import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth-server";
import { fetchListing } from "@/lib/marketplace-server";
import { formatBDT } from "@/lib/format";
import CheckoutForm from "./CheckoutForm";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({ params }) {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  if (!["user", "seller"].includes(user.role)) redirect("/dashboard");

  const { id } = await params;
  let data;
  try {
    data = await fetchListing(id);
  } catch (error) {
    if (error.status === 404) notFound();
    throw error;
  }
  const { listing } = data;

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <Link href={`/listings/${listing._id}`} className="text-sm font-semibold text-primary hover:underline">← Back to listing</Link>
      <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-secondary">Secure checkout</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold">Shipping details</h1>
      <p className="mt-2 text-sm text-base-content/60">Review the find and tell the seller where to send it.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <article className="rounded-3xl border border-base-300 bg-base-100 p-5">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-base-200">
            {listing.images?.[0] && <img src={listing.images[0]} alt={listing.title} className="h-full w-full object-cover" />}
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-widest text-secondary">{listing.categorySlug.replaceAll("-", " ")}</p>
          <h2 className="mt-2 font-heading text-xl font-semibold">{listing.title}</h2>
          <p className="mt-3 text-2xl font-bold text-primary">{formatBDT(listing.price)}</p>
          <p className="mt-1 text-xs text-base-content/55">Price shown in BDT. Stripe charges the converted USD amount.</p>
        </article>
        <div className="rounded-3xl border border-base-300 bg-base-100 p-5 sm:p-7">
          <h2 className="mb-5 font-heading text-xl font-semibold">Delivery address</h2>
          <CheckoutForm listingId={listing._id} buyer={{ name: user.name, phone: user.phone, address: user.address }} />
        </div>
      </div>
    </section>
  );
}
