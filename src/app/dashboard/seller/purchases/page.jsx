import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth-server";
import OrdersPanel from "@/app/dashboard/OrdersPanel";

export const dynamic = "force-dynamic";

export default async function SellerPurchasesPage() {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  if (user.role !== "seller" || user.sellerStatus !== "approved") redirect("/unauthorized");
  return <section className="space-y-6"><header><p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Seller workspace</p><h1 className="mt-3 font-heading text-4xl font-semibold">My purchases</h1><p className="mt-2 text-sm text-base-content/60">Marketplace orders placed by you as a buyer.</p></header><OrdersPanel kind="purchases" /></section>;
}
