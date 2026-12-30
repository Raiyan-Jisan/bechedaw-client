import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth-server";
import SellerApplicationsQueue from "./SellerApplicationsQueue";

export const dynamic = "force-dynamic";

export default async function AdminSellersPage() {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  if (user.role !== "admin") redirect("/dashboard");

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Admin</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold">Seller applications</h1>
      <p className="mt-3 text-sm text-base-content/65">Review applications, inspect identity documents, and approve or reject seller access.</p>
      <SellerApplicationsQueue />
    </section>
  );
}
