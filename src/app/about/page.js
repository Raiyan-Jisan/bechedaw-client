export default function AboutPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">About Bechedaw</p>
      <h1 className="mt-3 max-w-3xl font-heading text-4xl font-semibold leading-tight sm:text-5xl">
        Good things deserve another go.
      </h1>
      <p className="mt-6 max-w-2xl text-base leading-7 text-base-content/70">
        Bechedaw.com is a community marketplace for people across Bangladesh to buy and sell useful, pre-loved things. A good find can make someone’s day, and passing something along can feel just as good.
      </p>
      <div className="mt-10 rounded-3xl bg-primary p-8 text-primary-content sm:p-10">
        <h2 className="font-heading text-2xl font-semibold">Buy thoughtfully. Sell simply. Pass it on.</h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
          Browse listings with clear photos, condition, location, and BDT prices. Sellers can share items with buyers, and buyers can follow an order through delivery and leave a review.
        </p>
      </div>
    </section>
  );
}
