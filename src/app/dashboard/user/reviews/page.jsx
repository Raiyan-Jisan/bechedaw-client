import { redirect } from "next/navigation";
import { getServerUser } from "@/lib/auth-server";
import ReviewsList from "./ReviewsList";

export const dynamic = "force-dynamic";

export default async function BuyerReviewsPage() {
  const user = await getServerUser();
  if (!user) redirect("/sign-in");
  if (!["user", "seller"].includes(user.role)) redirect("/unauthorized");
  return <section className="space-y-6"><header><p className="text-xs font-bold uppercase tracking-[0.18em] text-secondary">Buyer account</p><h1 className="mt-3 font-heading text-4xl font-semibold">Your reviews</h1></header><ReviewsList /></section>;
}
