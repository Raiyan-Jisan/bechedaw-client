import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth-server";
import OrderDetails from "./OrderDetails";

export const dynamic = "force-dynamic";

export default async function BuyerOrderDetailsPage({ params }) {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  if (!["user", "seller", "admin"].includes(user.role)) redirect("/unauthorized");
  const { id } = await params;
  return <section className="space-y-6"><header><p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">{user.role === "admin" ? "Admin" : user.role === "seller" ? "Seller account" : "Buyer account"}</p><h1 className="mt-3 font-heading text-4xl font-semibold">Order details</h1></header><OrderDetails id={id} viewerRole={user.role} viewerId={user._id} /></section>;
}
