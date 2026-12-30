import Link from "next/link";

export const metadata = {
  title: "Terms of use | Bechedaw.com",
  description: "Marketplace use, listings, orders, and account responsibilities on Bechedaw.com.",
};

const terms = [
  ["Using Bechedaw", "Keep your account details accurate, protect your sign-in credentials, and use the marketplace lawfully. You are responsible for activity completed through your account."],
  ["Listings and sellers", "Sellers must describe items honestly, use accurate photos and condition details, set prices in Bangladeshi taka (BDT), and only list items they are permitted to sell. Bechedaw may review, decline, feature, or remove listings."],
  ["Orders and payments", "An order is created from the listing price stored by Bechedaw. Stripe Checkout processes payment in USD using the server’s BDT_PER_USD conversion setting. Do not retry or share payment links if an order status is unclear; contact support with the order reference."],
  ["Delivery, reviews, and refunds", "Sellers update shipment status and buyers confirm delivery through their account. Reviews should reflect a genuine delivered order and must not contain threats, personal information, or abusive content. Refund requests are reviewed by Bechedaw support and handled through the original payment method when available."],
  ["Safety and prohibited conduct", "Do not post unlawful, counterfeit, dangerous, misleading, or abusive content. Do not attempt to bypass access controls, interfere with the service, or misuse another person’s account or personal information."],
  ["Service availability and changes", "Marketplace listings and services may change or become unavailable. These terms are a general product notice, not legal advice; have them reviewed by qualified Bangladesh counsel before operating a public marketplace."],
];

export default function TermsPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">The details</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold sm:text-5xl">Terms of use.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-base-content/65">These plain-language terms describe the expected use of the Bechedaw marketplace. Contact us if anything is unclear.</p>
      <div className="mt-10 space-y-8">
        {terms.map(([title, copy], index) => <article key={title} className="border-t border-base-300 pt-5"><h2 className="font-heading text-xl font-semibold">{index + 1}. {title}</h2><p className="mt-2 text-sm leading-6 text-base-content/70">{copy}</p></article>)}
      </div>
      <p className="mt-10 text-sm text-base-content/65">Questions? <Link href="/contact" className="font-semibold text-primary underline">Contact Bechedaw.</Link></p>
    </section>
  );
}
