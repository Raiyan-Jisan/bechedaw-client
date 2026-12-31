import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth-server";
import OrdersPanel from "@/app/dashboard/OrdersPanel";

export const dynamic = "force-dynamic";

export default async function BuyerOrdersPage() {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  if (!["user", "seller"].includes(user.role)) redirect("/unauthorized");

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Buyer account</p>
      <h1 className="mt-3 font-heading text-4xl font-semibold">Your orders</h1>
      <p className="mt-2 text-sm text-base-content/60">Track delivery, retry pending checkout, and review delivered finds.</p>
      <OrdersPanel kind="buyer" />
    </section>
  );
}
