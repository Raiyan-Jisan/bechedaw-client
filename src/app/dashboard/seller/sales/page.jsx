import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth-server";
import OrdersPanel from "@/app/dashboard/OrdersPanel";

export const dynamic = "force-dynamic";

export default async function SellerSalesPage() {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  if (user.role !== "seller") redirect("/unauthorized");
  if (user.sellerStatus !== "approved") redirect("/dashboard/seller");

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Seller workspace</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold">Sales and shipping</h1>
      <p className="mt-2 text-sm text-base-content/60">Mark paid orders as shipped. Buyers confirm delivery from their account.</p>
      <OrdersPanel kind="seller" />
    </section>
  );
}
