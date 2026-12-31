import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth-server";
import AdminListingsQueue from "./AdminListingsQueue";

export const dynamic = "force-dynamic";

export default async function AdminListingsPage() {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  if (user.role !== "admin") redirect("/unauthorized");

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Admin workspace</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-4xl font-semibold">Listing moderation</h1>
          <p className="mt-2 text-sm text-base-content/60">Review seller submissions and manage approved marketplace listings.</p>
        </div>
        <Link href="/dashboard/admin/categories" className="btn btn-outline rounded-full">Manage categories</Link>
      </div>
      <AdminListingsQueue />
    </section>
  );
}
