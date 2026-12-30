export default function ListingsLoading() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16" aria-busy="true">
      <div className="skeleton h-12 w-72" />
      <div className="skeleton mt-8 h-48 rounded-3xl" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => <div key={index} className="skeleton aspect-[4/5] rounded-3xl" />)}
      </div>
    </section>
  );
}
