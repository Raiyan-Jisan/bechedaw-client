import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";

const categories = [
  ["electronics", "Electronics", "Phones, computers, cameras, and everyday tech."],
  ["home-living", "Home & Living", "Furniture and useful pieces for your home."],
  ["fashion", "Fashion", "Clothing, bags, shoes, and accessories."],
  ["books-stationery", "Books & Stationery", "Books, study supplies, and creative tools."],
  ["vehicles", "Vehicles", "Cars, motorcycles, bicycles, and parts."],
  ["sports-outdoors", "Sports & Outdoors", "Gear for exercise, play, and adventure."],
  ["beauty-personal-care", "Beauty & Personal Care", "Trusted personal care and beauty essentials."],
  ["baby-kids", "Baby & Kids", "Clothing, toys, and essentials for little ones."],
];

export default function CategoriesPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">A little bit of everything</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold sm:text-5xl">Explore categories.</h1>
      <p className="mt-4 max-w-xl text-sm leading-6 text-base-content/65">
        Find the things you need, the things you love, and the things you didn't know you were looking for.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map(([slug, name, description]) => (
          <Link
            key={slug}
            href={`/listings?category=${slug}`}
            className="group rounded-3xl border border-base-300 bg-base-100 p-5 transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
          >
            <p className="text-xs font-bold uppercase tracking-widest text-accent">{slug.replaceAll("-", " ")}</p>
            <h2 className="mt-5 font-heading text-xl font-semibold">{name}</h2>
            <p className="mt-2 min-h-12 text-sm leading-6 text-base-content/60">{description}</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">
              Browse category <FiArrowUpRight className="transition group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
