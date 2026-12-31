import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import { fetchCategories } from "@/lib/marketplace-server";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await fetchCategories();

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">A little bit of everything</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold sm:text-5xl">Explore categories.</h1>
      <p className="mt-4 max-w-xl text-sm leading-6 text-base-content/65">
        Find the things you need, the things you love, and the things you didn't know you were looking for.
      </p>
      {categories.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-base-300 p-10 text-center">
          <h2 className="font-heading text-xl font-semibold">Categories are being organized.</h2>
          <p className="mt-2 text-sm text-base-content/60">Please check back soon.</p>
        </div>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category._id}
              href={`/categories/${encodeURIComponent(category.slug)}`}
              className="group rounded-3xl border border-base-300 bg-base-100 p-5 transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
            >
              {category.image && (
                <div className="mb-4 aspect-[16/9] overflow-hidden rounded-2xl bg-base-200">
                  <img src={category.image} alt="" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                </div>
              )}
              <p className="text-xs font-bold uppercase tracking-widest text-accent">{category.slug.replaceAll("-", " ")}</p>
              <h2 className="mt-5 font-heading text-xl font-semibold">{category.name}</h2>
              <p className="mt-2 min-h-12 text-sm leading-6 text-base-content/60">{category.description}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                Browse category <FiArrowUpRight className="transition group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
