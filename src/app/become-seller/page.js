import Link from "next/link";
import { redirect } from "next/navigation";
import { FiArrowUpRight, FiPackage, FiShield, FiTag } from "react-icons/fi";
import { getServerUser } from "@/lib/auth-server";

export const metadata = {
  title: "Become a seller | Bechedaw.com",
  description: "Share useful, pre-loved finds with buyers across Bangladesh.",
};
export const dynamic = "force-dynamic";

export default async function BecomeSellerPage() {
  const user = await getServerUser();
  if (user?.role === "admin") redirect("/dashboard");
  if (user?.role === "seller") redirect("/dashboard/seller");
  if (user?.role === "user") redirect("/dashboard/user/become-seller");

  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">For thoughtful sellers</p>
      <h1 className="mt-3 max-w-3xl font-heading text-4xl font-semibold leading-tight sm:text-5xl">Give good things a new home.</h1>
      <p className="mt-5 max-w-2xl text-base leading-7 text-base-content/65">Create a seller account, submit your business details for review, then list items with clear photos, honest condition, and a price in BDT.</p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {[[FiTag, "Create clear listings", "Share helpful item details and photos."], [FiShield, "Get reviewed", "Seller access is enabled after account review."], [FiPackage, "Manage orders", "Track paid orders and update shipment status."]].map(([Icon, title, copy]) => <article key={title} className="rounded-2xl border border-base-300 bg-base-100 p-5"><Icon className="h-5 w-5 text-primary" aria-hidden="true" /><h2 className="mt-4 font-heading text-lg font-semibold">{title}</h2><p className="mt-2 text-sm leading-6 text-base-content/65">{copy}</p></article>)}
      </div>
      <Link href="/sign-up" className="btn btn-primary mt-9 rounded-full px-6">Create a seller account <FiArrowUpRight aria-hidden="true" /></Link>
    </section>
  );
}
