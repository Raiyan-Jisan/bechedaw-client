import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth-server";
import SellerListingsTable from "./SellerListingsTable";

export const dynamic = "force-dynamic";

export default async function SellerListingsPage() {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  if (user.role !== "seller") redirect("/unauthorized");
  if (user.sellerStatus !== "approved") redirect("/dashboard/seller");

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Seller workspace</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-4xl font-semibold">Your listings</h1>
          <p className="mt-2 text-sm text-base-content/60">Manage drafts, submissions, and approved finds.</p>
        </div>
        <Link href="/dashboard/seller/listings/create" className="btn btn-primary rounded-full px-6">Create listing</Link>
      </div>
      <SellerListingsTable />
    </section>
  );
}
