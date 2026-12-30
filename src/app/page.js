import Link from "next/link";
import { FiArrowUpRight, FiBookOpen, FiCamera, FiHome, FiMonitor, FiPackage, FiShoppingBag, FiWatch } from "react-icons/fi";

const categories = [
  { slug: "electronics", name: "Electronics", note: "Tech with more life", icon: FiMonitor, tint: "bg-[#e6eee8] text-[#174b3e]" },
  { slug: "home-living", name: "Home & Living", note: "Make room for good", icon: FiHome, tint: "bg-[#f6ead7] text-[#9b641a]" },
  { slug: "fashion", name: "Fashion", note: "Find your next favorite", icon: FiShoppingBag, tint: "bg-[#f1e7e4] text-[#8b5548]" },
  { slug: "books-stationery", name: "Books & Stationery", note: "Stories worth sharing", icon: FiBookOpen, tint: "bg-[#e6ebf0] text-[#496179]" },
  { slug: "vehicles", name: "Vehicles", note: "Ready for the road", icon: FiCamera, tint: "bg-[#e7ece5] text-[#536c49]" },
  { slug: "sports-outdoors", name: "Sports & Outdoors", note: "Get out there", icon: FiWatch, tint: "bg-[#f4e7d9] text-[#9b5b2b]" },
  { slug: "beauty-personal-care", name: "Beauty & Personal Care", note: "Everyday essentials", icon: FiPackage, tint: "bg-[#eee6ed] text-[#765b77]" },
  { slug: "baby-kids", name: "Baby & Kids", note: "Little things, big joy", icon: FiShoppingBag, tint: "bg-[#e9ede0] text-[#637142]" },
];

const assurances = [
  { number: "01", title: "A thoughtful second life", text: "Discover useful, well-loved things from people nearby." },
  { number: "02", title: "People, not just listings", text: "Meet local buyers and sellers and make a better deal together." },
  { number: "03", title: "A little less waste", text: "Keep good things in use and make room for what comes next." },
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden bg-primary text-primary-content">
        <div className="absolute -right-32 -top-40 h-[34rem] w-[34rem] rounded-full border border-white/10" aria-hidden="true" />
        <div className="absolute -right-8 -top-16 h-[24rem] w-[24rem] rounded-full border border-white/10" aria-hidden="true" />
        <div className="mx-auto grid min-h-[570px] max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <div className="relative z-10 max-w-2xl">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/85">
              <span className="h-2 w-2 rounded-full bg-accent" />
              Bangladesh's community marketplace
            </p>
            <h1 className="max-w-xl font-heading text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Good things, finding <span className="text-[#f4c778]">new homes.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-white/75 sm:text-lg">
              Find a pre-loved favorite. Pass along something you love. Make a little more room for good.
            </p>
            <form action="/listings" className="mt-9 flex max-w-xl rounded-2xl bg-base-100 p-2 shadow-xl shadow-black/10">
              <label className="sr-only" htmlFor="home-search">Search listings</label>
              <input
                id="home-search"
                name="search"
                type="search"
                placeholder="What are you looking for?"
                className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3 text-sm text-base-content outline-none placeholder:text-base-content/45"
              />
              <button type="submit" className="btn btn-accent rounded-xl px-5">
                Search
                <FiArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-white/65">
              <span>Thoughtful local finds</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-accent" />
              <span>Simple, human connections</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[500px]">
            <div className="absolute -left-7 top-8 z-10 rounded-2xl bg-base-100 p-4 text-base-content shadow-xl sm:-left-10">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-base-content/50">The good-find feeling</p>
              <p className="mt-1 font-heading text-lg font-semibold">Still feels like new.</p>
            </div>
            <div className="overflow-hidden rounded-[2rem] border border-white/15 bg-[#d6c7ad] p-3 shadow-2xl shadow-black/20">
              <div
                className="relative flex aspect-[4/4.5] items-end overflow-hidden rounded-[1.5rem] bg-cover bg-center"
                style={{ backgroundImage: "linear-gradient(180deg, transparent 48%, rgba(12, 31, 25, .75)), url('https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1200&q=85')" }}
                role="img"
                aria-label="Warm, sunlit living room with a wooden table and house plants"
              >
                <div className="p-6 text-white sm:p-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">A better kind of find</p>
                  <p className="mt-2 max-w-xs font-heading text-3xl font-semibold leading-tight">Your next favorite might be right around the corner.</p>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -right-4 rounded-full bg-accent px-5 py-3 text-sm font-bold text-[#30200b] shadow-lg sm:-right-8">
              Buy well. Pass it on.
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Start somewhere good</p>
            <h2 className="mt-3 font-heading text-3xl font-semibold sm:text-4xl">Find your kind of thing.</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-base-content/65">
              From a useful everyday upgrade to an unexpected little treasure, browse by what you love.
            </p>
          </div>
          <Link href="/categories" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
            All categories <FiArrowUpRight aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map(({ slug, name, note, icon: Icon, tint }) => (
            <Link
              key={name}
              href={`/listings?category=${slug}`}
              className="group flex items-center gap-4 rounded-2xl border border-base-300/80 bg-base-100 p-4 transition duration-200 hover:-translate-y-1 hover:border-primary/25 hover:shadow-lg hover:shadow-primary/5"
            >
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tint}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-heading text-sm font-semibold">{name}</span>
                <span className="mt-1 block text-xs text-base-content/55">{note}</span>
              </span>
              <FiArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-base-content/35 transition group-hover:text-primary" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-base-300 bg-[#f0eee4]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Why Bechedaw</p>
            <h2 className="mt-3 font-heading text-3xl font-semibold sm:text-4xl">A marketplace with a little more meaning.</h2>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {assurances.map(({ number, title, text }) => (
              <article key={number} className="border-t border-primary/20 pt-5">
                <p className="font-heading text-sm font-bold text-accent">{number}</p>
                <h3 className="mt-4 font-heading text-xl font-semibold">{title}</h3>
                <p className="mt-2 max-w-xs text-sm leading-6 text-base-content/65">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-col items-start justify-between gap-8 rounded-[2rem] bg-[#e6ede7] p-7 sm:p-10 md:flex-row md:items-center lg:p-14">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Have something good?</p>
            <h2 className="mt-3 font-heading text-3xl font-semibold sm:text-4xl">Someone else might be looking for it.</h2>
            <p className="mt-3 text-sm leading-6 text-base-content/65">
              Give your well-loved things a new home and make somebody's day.
            </p>
          </div>
          <Link href="/sign-up" className="btn btn-primary rounded-full px-6">
            Join the community <FiArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
