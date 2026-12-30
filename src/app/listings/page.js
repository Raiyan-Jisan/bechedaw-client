import Link from "next/link";
import { FiSearch } from "react-icons/fi";

export default async function ListingsPage({ searchParams }) {
  const { search } = await searchParams;

  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Browse the marketplace</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold sm:text-5xl">Find a good thing.</h1>
      <p className="mt-4 max-w-xl text-sm leading-6 text-base-content/65">
        The Bechedaw marketplace is getting ready. Check back soon to discover thoughtful local finds.
      </p>
      <form action="/listings" className="mt-8 flex max-w-xl items-center gap-3 rounded-2xl border border-base-300 bg-base-100 p-2">
        <FiSearch className="ml-3 h-5 w-5 shrink-0 text-base-content/45" aria-hidden="true" />
        <input
          name="search"
          type="search"
          defaultValue={typeof search === "string" ? search : ""}
          placeholder="Search listings"
          aria-label="Search listings"
          className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none"
        />
        <button type="submit" className="btn btn-primary btn-sm rounded-xl px-5">Search</button>
      </form>
      <div className="mt-10 rounded-3xl bg-[#e6ede7] p-8 sm:p-10">
        <p className="font-heading text-xl font-semibold">Good finds are on their way.</p>
        <p className="mt-2 text-sm text-base-content/65">In the meantime, get to know the categories that will soon be filled with local treasures.</p>
        <Link href="/categories" className="mt-5 inline-flex font-semibold text-primary hover:underline">Explore categories</Link>
      </div>
    </section>
  );
}
