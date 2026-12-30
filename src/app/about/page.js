export default function AboutPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">About Bechedaw</p>
      <h1 className="mt-3 max-w-3xl font-heading text-4xl font-semibold leading-tight sm:text-5xl">
        Good things deserve another go.
      </h1>
      <p className="mt-6 max-w-2xl text-base leading-7 text-base-content/70">
        Bechedaw.com is being built as a welcoming marketplace for people across Bangladesh to buy and sell useful, pre-loved things. We believe a good find can make someone's day — and passing something along can feel just as good.
      </p>
      <div className="mt-10 rounded-3xl bg-primary p-8 text-primary-content sm:p-10">
        <h2 className="font-heading text-2xl font-semibold">A more thoughtful way to pass it on.</h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
          We're laying the groundwork for a local marketplace centered on useful finds, clear listings, and real community connections.
        </p>
      </div>
    </section>
  );
}
