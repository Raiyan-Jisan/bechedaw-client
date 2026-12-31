import { redirect } from "next/navigation";
import Link from "next/link";
import { getServerUser } from "@/lib/auth-server";
import SellerApplicationsQueue from "./SellerApplicationsQueue";
import AdminManagementTable from "@/app/dashboard/admin/AdminManagementTable";

export const dynamic = "force-dynamic";

export default async function AdminSellersPage() {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  if (user.role !== "admin") redirect("/unauthorized");

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Admin</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold">Seller applications</h1>
      <p className="mt-3 text-sm text-base-content/65">Review applications, inspect identity documents, and approve or reject seller access.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/dashboard/admin/listings" className="btn btn-outline btn-sm rounded-full">Manage listings</Link>
        <Link href="/dashboard/admin/categories" className="btn btn-outline btn-sm rounded-full">Manage categories</Link>
        <Link href="/dashboard/admin/orders" className="btn btn-outline btn-sm rounded-full">Orders and refunds</Link>
      </div>
      <SellerApplicationsQueue />
      <div className="mt-10">
        <h2 className="font-heading text-2xl font-semibold">All sellers</h2>
        <div className="mt-4"><AdminManagementTable type="sellers" /></div>
      </div>
    </section>
  );
}
