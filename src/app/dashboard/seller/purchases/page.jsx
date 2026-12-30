import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth-server";
import OrdersPanel from "@/app/dashboard/OrdersPanel";

export const dynamic = "force-dynamic";

export default async function SellerPurchasesPage() {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  if (user.role !== "seller" || user.sellerStatus !== "approved") redirect("/dashboard");
  return <section className="space-y-6"><header><p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Seller workspace</p><h1 className="mt-3 font-heading text-4xl font-semibold">Buyer purchases</h1><p className="mt-2 text-sm text-base-content/60">Orders placed for your listings. Update shipment status from sales management.</p></header><OrdersPanel kind="seller" /></section>;
}
